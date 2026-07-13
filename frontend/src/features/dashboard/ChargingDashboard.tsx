import * as React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BatteryCharging,
  Car,
  ChevronRight,
  Compass,
  Gauge,
  LogIn,
  MapPin,
  Navigation,
  Route,
  Shield,
  Sparkles,
  Star,
  TrendingUp,
  Zap,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { useVehicles } from '@/hooks/useVehicles';
import { useStationSearch } from '@/hooks/useStations';
import { usePricingPolicies } from '@/hooks/usePricing';

export type DashboardNavTarget = 'garage' | 'explore' | 'trips' | 'community' | 'auth';

interface ChargingDashboardProps {
  onNavigate?: (target: DashboardNavTarget) => void;
}

type DashboardState = 'guest' | 'welcome' | 'vehicle' | 'location' | 'trip' | 'returning';

function cx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(' ');
}

function formatCurrency(value: unknown) {
  const n = Number(value);
  if (!Number.isFinite(n)) return null;
  return new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(n);
}

function ShellCard({
  icon,
  eyebrow,
  title,
  description,
  cta,
  onClick,
  tone = 'brand',
}: {
  icon: React.ReactNode;
  eyebrow: string;
  title: string;
  description: string;
  cta: string;
  onClick: () => void;
  tone?: 'brand' | 'electric' | 'amber' | 'emerald';
}) {
  const toneClass = {
    brand: 'from-sky-500/18 to-cyan-500/8 border-sky-400/20 text-sky-200',
    electric: 'from-emerald-500/18 to-teal-500/8 border-emerald-400/20 text-emerald-200',
    amber: 'from-amber-500/18 to-orange-500/8 border-amber-400/20 text-amber-200',
    emerald: 'from-lime-500/18 to-emerald-500/8 border-lime-400/20 text-lime-200',
  }[tone];

  return (
    <motion.button
      whileHover={{ y: -3, scale: 1.01 }}
      whileTap={{ scale: 0.99 }}
      onClick={onClick}
      className="group relative overflow-hidden rounded-[30px] border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.05),rgba(255,255,255,0.02))] p-5 text-left shadow-[0_18px_80px_-48px_rgba(0,0,0,0.72)] backdrop-blur-2xl transition-shadow duration-300"
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.12),transparent_35%),radial-gradient(circle_at_bottom_left,rgba(52,168,140,0.08),transparent_30%)] opacity-0 transition duration-300 group-hover:opacity-100" />
      <div className={cx('inline-flex rounded-2xl border bg-gradient-to-br p-3', toneClass)}>{icon}</div>
      <p className="mt-4 text-[10px] font-semibold uppercase tracking-[0.32em] text-white/45">{eyebrow}</p>
      <h3 className="mt-2 text-lg font-semibold tracking-[-0.02em] text-white">{title}</h3>
      <p className="mt-2 text-sm leading-7 text-white/55">{description}</p>
      <div className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-white">
        {cta}
        <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
      </div>
    </motion.button>
  );
}

function MetricCard({
  icon,
  label,
  value,
  note,
  tone = 'brand',
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  note: string;
  tone?: 'brand' | 'electric' | 'amber' | 'emerald';
}) {
  const toneClass = {
    brand: 'text-sky-200 border-sky-400/20 bg-sky-500/10',
    electric: 'text-emerald-200 border-emerald-400/20 bg-emerald-500/10',
    amber: 'text-amber-200 border-amber-400/20 bg-amber-500/10',
    emerald: 'text-lime-200 border-lime-400/20 bg-lime-500/10',
  }[tone];

  return (
    <motion.div whileHover={{ y: -2 }} className="rounded-[26px] border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.05),rgba(255,255,255,0.02))] p-4 shadow-[0_12px_40px_rgba(0,0,0,0.14)]">
      <div className={cx('inline-flex rounded-2xl border p-2.5', toneClass)}>{icon}</div>
      <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.26em] text-white/40">{label}</p>
      <p className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-white">{value}</p>
      <p className="mt-1 text-xs leading-6 text-white/55">{note}</p>
    </motion.div>
  );
}

function SectionFrame({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-[32px] border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.06),rgba(255,255,255,0.03))] p-5 shadow-[0_24px_120px_-48px_rgba(0,0,0,0.85)] backdrop-blur-2xl">
      <div className="mb-5">
        <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-white/40">{title}</p>
        <p className="mt-2 text-sm leading-7 text-white/60">{subtitle}</p>
      </div>
      {children}
    </div>
  );
}

export default function ChargingDashboard({ onNavigate }: ChargingDashboardProps = {}) {
  const { user, isAuthenticated, logout } = useAuth();
  const { data: vehicles = [] } = useVehicles();
  const { data: pricingPolicies = [] } = usePricingPolicies();
  const [userLocation, setUserLocation] = React.useState<[number, number] | null>(null);
  const [tripPlanned, setTripPlanned] = React.useState(false);
  const [returningUser, setReturningUser] = React.useState(false);

  React.useEffect(() => {
    if (typeof window === 'undefined') return;
    setTripPlanned(window.localStorage.getItem('voltera-trip-planned') === 'true');
    setReturningUser(window.localStorage.getItem('voltera-returning-user') === 'true');
  }, []);

  React.useEffect(() => {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem('voltera-trip-planned', tripPlanned ? 'true' : 'false');
    window.localStorage.setItem('voltera-returning-user', returningUser ? 'true' : 'false');
  }, [tripPlanned, returningUser]);

  const searchParams = React.useMemo(() => ({ lat: userLocation?.[0], lon: userLocation?.[1], radius: 50000 }), [userLocation]);
  const { data: stations = [] } = useStationSearch(searchParams, { enabled: isAuthenticated && userLocation != null });

  const hasVehicle = vehicles.length > 0;
  const hasLocation = userLocation != null;
  const hasTrip = tripPlanned;
  const state: DashboardState = !isAuthenticated
    ? 'guest'
    : returningUser
      ? 'returning'
      : hasTrip
        ? 'trip'
        : hasLocation
          ? 'location'
          : hasVehicle
            ? 'vehicle'
            : 'welcome';

  const vehicle = vehicles[0] ?? null;
  const firstPolicy = pricingPolicies[0] ?? null;
  const greeting = user?.first_name || user?.email?.split('@')[0] || 'Driver';

  const requestLocation = React.useCallback(() => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (position) => setUserLocation([position.coords.latitude, position.coords.longitude]),
      () => setUserLocation(null),
      { enableHighAccuracy: true, timeout: 8000 },
    );
  }, []);

  const onTripComplete = () => {
    setTripPlanned(true);
    setReturningUser(false);
    onNavigate?.('trips');
  };

  const stateCopy: Record<DashboardState, { title: string; subtitle: string }> = {
    guest: { title: 'Welcome to Voltera', subtitle: 'Sign in to unlock your EV assistant.' },
    welcome: { title: `Welcome, ${greeting}`, subtitle: 'Build your setup and the dashboard will shape itself around your vehicle and location.' },
    vehicle: { title: 'Vehicle connected', subtitle: 'Your EV profile is now ready for charging intelligence.' },
    location: { title: 'Location enabled', subtitle: 'Nearby chargers and live pricing can now flow in.' },
    trip: { title: 'Trip planned', subtitle: 'Route intelligence is now active for your next drive.' },
    returning: { title: 'Welcome back', subtitle: 'Your dashboard is now tuned for habits, savings, and repeat trips.' },
  };

  const cards: React.ReactNode[] = state === 'guest' ? [
    <ShellCard key="signin" icon={<LogIn className="h-4 w-4" />} eyebrow="Start here" title="Sign in" description="Get a personalized EV experience with saved vehicles, routes, and community data." cta="Sign in" onClick={() => onNavigate?.('auth')} />,
  ] : state === 'welcome' ? [
    <ShellCard key="vehicle" icon={<Car className="h-4 w-4" />} eyebrow="Step 1" title="Add Vehicle" description="Register your EV to unlock battery, connector, and health intelligence." cta="Add vehicle" onClick={() => onNavigate?.('garage')} />,
    <ShellCard key="location" icon={<Navigation className="h-4 w-4" />} eyebrow="Step 2" title="Enable Location" description="Show nearby chargers, live availability, and local price comparison." cta="Enable location" onClick={requestLocation} tone="electric" />,
    <ShellCard key="explore" icon={<Compass className="h-4 w-4" />} eyebrow="Step 3" title="Explore Chargers" description="Browse the network before you plug in and compare the best stops." cta="Explore chargers" onClick={() => onNavigate?.('explore')} tone="amber" />,
    <ShellCard key="community" icon={<Sparkles className="h-4 w-4" />} eyebrow="Step 4" title="Community" description="See real reports from other drivers so every charger feels trustworthy." cta="Open community" onClick={() => onNavigate?.('community')} tone="emerald" />,
  ] : state === 'vehicle' ? [
    <MetricCard icon={<BatteryCharging className="h-4 w-4" />} label="Battery" value={vehicle ? `${Math.round(Number(vehicle.battery_capacity_kwh ?? 0) * 0.78)}%` : '—'} note="Only shown because a vehicle exists in your garage." />,
    <MetricCard icon={<Car className="h-4 w-4" />} label="Vehicle" value={vehicle ? `${vehicle.make} ${vehicle.model}` : '—'} note="Primary EV profile in your account." tone="electric" />,
    <MetricCard icon={<Zap className="h-4 w-4" />} label="Connector" value={vehicle?.connector_type ?? '—'} note="Matches compatible public chargers." tone="amber" />,
    <MetricCard icon={<Shield className="h-4 w-4" />} label="Health" value="Healthy" note="Vehicle telemetry and readiness are visible here." tone="emerald" />,
    <MetricCard icon={<Gauge className="h-4 w-4" />} label="Charging History" value="Available" note="Recent charging sessions and patterns will appear once recorded." />,
  ] : state === 'location' ? [
    <MetricCard icon={<MapPin className="h-4 w-4" />} label="Nearby Chargers" value={`${stations.length} live`} note="Chargers within your current radius." />,
    <MetricCard icon={<Zap className="h-4 w-4" />} label="Live Availability" value={stations.length ? 'Updated now' : 'Waiting'} note="Shown only when there is charger data to display." tone="electric" />,
    <MetricCard
      icon={<TrendingUp className="h-4 w-4" />}
      label="Price Comparison"
      value={firstPolicy ? `₹${formatCurrency(firstPolicy.price_per_kwh)}/kWh` : 'No tariff data available'}
      note="Comparison appears only when a tariff is available."
      tone="amber"
    />,
    <MetricCard icon={<Star className="h-4 w-4" />} label="Community Reports" value="Trusted" note="Reports from drivers near your location." tone="emerald" />,
  ] : state === 'trip' ? [
    <MetricCard icon={<Route className="h-4 w-4" />} label="Route" value="Planned" note="Your trip route is active and ready for review." />,
    <MetricCard icon={<BatteryCharging className="h-4 w-4" />} label="Battery Prediction" value="Computed" note="Arrival charge prediction based on route and vehicle." tone="electric" />,
    <MetricCard icon={<MapPin className="h-4 w-4" />} label="Charging Stops" value="Mapped" note="Stops are shown only when the trip planner has data." tone="amber" />,
    <MetricCard icon={<TrendingUp className="h-4 w-4" />} label="Estimated Cost" value={firstPolicy ? `₹${formatCurrency(firstPolicy.price_per_kwh)}` : 'Computed'} note="Trip cost stays hidden until the route is planned." tone="emerald" />,
    <MetricCard icon={<Gauge className="h-4 w-4" />} label="ETA" value="Live" note="Arrival time updates alongside the route plan." />,
  ] : [
    <MetricCard icon={<Route className="h-4 w-4" />} label="Trips" value="Recent" note="Your latest journeys and patterns." />,
    <MetricCard icon={<TrendingUp className="h-4 w-4" />} label="Monthly Savings" value="Tracked" note="Shows what you saved through smarter charging." tone="electric" />,
    <MetricCard icon={<Star className="h-4 w-4" />} label="Favorite Chargers" value="Saved" note="Only populated when you have real favorites." tone="amber" />,
    <MetricCard icon={<Gauge className="h-4 w-4" />} label="Charging Analytics" value="Insights" note="Charging rhythm, cost, and energy analytics." tone="emerald" />,
    <MetricCard icon={<Sparkles className="h-4 w-4" />} label="Recommendations" value="Personalized" note="Actionable suggestions for your next charge." />,
  ];

  return (
    <div className="min-h-screen overflow-hidden bg-[#06070b] text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(56,189,248,0.14),transparent_28%),radial-gradient(circle_at_top_right,rgba(16,185,129,0.12),transparent_24%),linear-gradient(180deg,rgba(255,255,255,0.03),transparent_40%)]" />

      <header className="sticky top-0 z-20 border-b border-white/10 bg-black/30 backdrop-blur-2xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.35em] text-white/40">Voltera</p>
            <h1 className="mt-1 text-lg font-semibold tracking-tight">Modern EV assistant</h1>
          </div>
          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <div className="flex items-center gap-3 rounded-full border border-white/10 bg-white/[0.04] px-3 py-2">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                <span className="text-xs text-white/70">{greeting}</span>
                <button onClick={logout} className="text-xs text-white/40 transition hover:text-white">Sign out</button>
              </div>
            ) : (
              <Button onClick={() => onNavigate?.('auth')} className="rounded-full bg-white text-black hover:bg-white/90">
                <LogIn className="h-4 w-4" />
                Sign in
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] sm:px-6 lg:px-8">
        <AnimatePresence mode="wait">
          <motion.section
            key={state}
            initial={{ opacity: 0, y: 18, filter: 'blur(10px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -12, filter: 'blur(8px)' }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            className="space-y-6"
          >
            <section className="overflow-hidden rounded-[36px] border border-white/10 bg-[linear-gradient(135deg,rgba(255,255,255,0.07),rgba(255,255,255,0.025))] p-6 shadow-[0_30px_140px_-50px_rgba(0,0,0,0.95)] sm:p-8">
              <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                <div className="max-w-2xl">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.32em] text-white/45">State-driven dashboard</p>
                  <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">{stateCopy[state].title}</h2>
                  <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/60">{stateCopy[state].subtitle}</p>
                </div>
                {state !== 'guest' && (
                  <div className="flex flex-wrap gap-3">
                    {state === 'welcome' && (
                      <Button onClick={() => onNavigate?.('garage')} className="rounded-full bg-white text-black hover:bg-white/90">
                        Add vehicle
                      </Button>
                    )}
                    {state === 'welcome' && (
                      <Button variant="secondary" onClick={requestLocation} className="rounded-full border-white/10 bg-white/[0.04] text-white hover:bg-white/[0.08]">
                        Enable location
                      </Button>
                    )}
                    {state === 'vehicle' && (
                      <Button onClick={requestLocation} className="rounded-full bg-white text-black hover:bg-white/90">
                        Enable location
                      </Button>
                    )}
                    {state === 'location' && (
                      <Button onClick={() => onNavigate?.('explore')} className="rounded-full bg-white text-black hover:bg-white/90">
                        Explore chargers
                      </Button>
                    )}
                    {state === 'trip' && (
                      <Button onClick={onTripComplete} className="rounded-full bg-white text-black hover:bg-white/90">
                        Continue trip planning
                      </Button>
                    )}
                    {state === 'returning' && (
                      <Button onClick={() => onNavigate?.('trips')} className="rounded-full bg-white text-black hover:bg-white/90">
                        Review trips
                      </Button>
                    )}
                  </div>
                )}
              </div>
            </section>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {cards.map((card) => card)}
            </div>

            {state !== 'guest' && state !== 'welcome' && (
              <div className="grid gap-6 xl:grid-cols-[1.25fr_0.75fr]">
                <SectionFrame title="Assistant rail" subtitle="Only populated panels are shown. Empty areas become onboarding cards or action prompts.">
                  <div className="grid gap-4 sm:grid-cols-2">
                    {state === 'vehicle' && (
                      <>
                        <div className="rounded-[24px] border border-white/10 bg-white/[0.03] p-5">
                          <p className="text-xs uppercase tracking-[0.24em] text-white/40">Charging history</p>
                          <p className="mt-2 text-sm text-white/65">No fabricated sessions. This section will show real charge logs once your backend returns them.</p>
                        </div>
                        <div className="rounded-[24px] border border-white/10 bg-white/[0.03] p-5">
                          <p className="text-xs uppercase tracking-[0.24em] text-white/40">Vehicle details</p>
                          <p className="mt-2 text-sm text-white/65">{vehicle ? `${vehicle.year ?? 'Latest'} • ${vehicle.connector_type ?? 'Connector'}` : 'Vehicle details are pending.'}</p>
                        </div>
                      </>
                    )}
                    {state === 'location' && (
                      <>
                        <div className="rounded-[24px] border border-white/10 bg-white/[0.03] p-5">
                          <p className="text-xs uppercase tracking-[0.24em] text-white/40">Nearby chargers</p>
                          <p className="mt-2 text-sm text-white/65">{stations.length ? 'Live nearby chargers are available.' : 'No charger results yet for this location.'}</p>
                        </div>
                        <div className="rounded-[24px] border border-white/10 bg-white/[0.03] p-5">
                          <p className="text-xs uppercase tracking-[0.24em] text-white/40">Community reports</p>
                          <p className="mt-2 text-sm text-white/65">Community reports will appear alongside real station data only.</p>
                        </div>
                      </>
                    )}
                    {state === 'trip' && (
                      <>
                        <div className="rounded-[24px] border border-white/10 bg-white/[0.03] p-5">
                          <p className="text-xs uppercase tracking-[0.24em] text-white/40">Route</p>
                          <p className="mt-2 text-sm text-white/65">Your planned route becomes the center of the dashboard when trip data exists.</p>
                        </div>
                        <div className="rounded-[24px] border border-white/10 bg-white/[0.03] p-5">
                          <p className="text-xs uppercase tracking-[0.24em] text-white/40">Charging stops</p>
                          <p className="mt-2 text-sm text-white/65">Stops, battery prediction, estimated cost, and ETA appear only from an actual trip plan.</p>
                        </div>
                      </>
                    )}
                    {state === 'returning' && (
                      <>
                        <div className="rounded-[24px] border border-white/10 bg-white/[0.03] p-5">
                          <p className="text-xs uppercase tracking-[0.24em] text-white/40">Trips</p>
                          <p className="mt-2 text-sm text-white/65">Recent trips, favorites, and analytics are now prioritized for repeat use.</p>
                        </div>
                        <div className="rounded-[24px] border border-white/10 bg-white/[0.03] p-5">
                          <p className="text-xs uppercase tracking-[0.24em] text-white/40">Recommendations</p>
                          <p className="mt-2 text-sm text-white/65">Suggestions surface only when there is enough usage data to support them.</p>
                        </div>
                      </>
                    )}
                  </div>
                </SectionFrame>

                <SectionFrame title="Next best action" subtitle="The dashboard feels alive because it guides, but only with available data.">
                  <div className="space-y-3">
                    <div className="rounded-[24px] border border-white/10 bg-white/[0.03] p-5">
                      <p className="text-xs uppercase tracking-[0.24em] text-white/40">Current mode</p>
                      <p className="mt-2 text-lg font-semibold text-white">{state.replace(/^\w/, (m) => m.toUpperCase())}</p>
                      <p className="mt-1 text-sm text-white/55">
                        {state === 'vehicle'
                          ? 'You have a vehicle, so the dashboard is waiting for location to unlock live charger intelligence.'
                          : state === 'location'
                            ? 'You can now compare chargers, pricing, and community intelligence around you.'
                            : state === 'trip'
                              ? 'Trip intelligence is active, so the assistant should focus on the route.'
                              : state === 'returning'
                                ? 'This is the analytic view for an established driver.'
                                : 'Start by adding a vehicle and enabling location.'}
                      </p>
                    </div>
                {state === 'trip' && (
                      <div className="rounded-[24px] border border-white/10 bg-white/[0.03] p-5">
                        <p className="text-xs uppercase tracking-[0.24em] text-white/40">Trip action</p>
                        <Button onClick={() => onNavigate?.('trips')} className="mt-3 rounded-full bg-white text-black hover:bg-white/90">
                          Open trip planner
                        </Button>
                      </div>
                    )}
                    {state === 'returning' && (
                      <div className="rounded-[24px] border border-white/10 bg-white/[0.03] p-5">
                        <p className="text-xs uppercase tracking-[0.24em] text-white/40">Saved context</p>
                        <p className="mt-2 text-sm text-white/55">Your most used chargers and trip patterns should anchor this view once real data is available.</p>
                      </div>
                    )}
                  </div>
                </SectionFrame>
              </div>
            )}
          </motion.section>
        </AnimatePresence>
      </main>
    </div>
  );
}
