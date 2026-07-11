/**
 * ChargingDashboard — State-Driven Progressive UX
 *
 * Dashboard states (derived from real backend data only):
 *   LOADING        → skeleton loaders across all widgets
 *   GUEST          → unauthenticated, call-to-sign-in
 *   FIRST_TIME     → no vehicle, no location
 *   ACTIVE         → has vehicle and/or location → map + sidebar
 *
 * Zero fake data. Every value comes from the backend or is a proper empty state.
 *
 * NOTE: This component does NOT use react-router-dom because the app uses
 * tab-based navigation managed by App.tsx (no <BrowserRouter> is mounted).
 * Navigation is handled via the `onNavigate` callback prop.
 */

import { useState, useMemo, useCallback } from 'react';
import {
  AlertTriangle,
  BatteryCharging,
  Car,
  CheckCircle2,
  ChevronRight,
  Clock,
  Compass,
  Gauge,
  LogIn,
  MapPin,
  Navigation,
  Plus,
  Route,
  Search,
  Shield,
  Sparkles,
  Star,
  TrendingUp,
  Zap,
  ZapOff,
} from 'lucide-react';
import MapComponent from '@/components/Map';
import { Station } from '@/types/station';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { useVehicles } from '@/hooks/useVehicles';
import { useStationSearch } from '@/hooks/useStations';
import { usePricingPolicies } from '@/hooks/usePricing';

/** Tab destinations the dashboard can request the shell to switch to. */
export type DashboardNavTarget = 'garage' | 'explore' | 'trips' | 'community' | 'auth';

interface ChargingDashboardProps {
  /** Optional callback from AppShell / App.tsx to switch tabs or navigate. */
  onNavigate?: (target: DashboardNavTarget) => void;
}

// ─── Skeleton loader ──────────────────────────────────────────────────────

function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`animate-pulse rounded-xl bg-dark-800/60 ${className}`} aria-hidden />;
}

function WidgetSkeleton() {
  return (
    <div className="rounded-[24px] border border-dark-800 bg-dark-900/80 p-5 space-y-4">
      <Skeleton className="h-3 w-24" />
      <Skeleton className="h-7 w-40" />
      <Skeleton className="h-2 w-full" />
      <div className="flex gap-3">
        <Skeleton className="h-8 flex-1" />
        <Skeleton className="h-8 flex-1" />
      </div>
    </div>
  );
}

// ─── Onboarding step card ─────────────────────────────────────────────────

interface OnboardingStepProps {
  icon: React.ReactNode;
  label: string;
  title: string;
  description: string;
  cta: string;
  onClick: () => void;
  done?: boolean;
  accent?: 'brand' | 'electric' | 'amber' | 'emerald';
}

function OnboardingStep({ icon, label, title, description, cta, onClick, done, accent = 'brand' }: OnboardingStepProps) {
  const accentClass = {
    brand:    'border-brand-500/20 bg-brand-500/8 text-brand-300',
    electric: 'border-electric-500/20 bg-electric-500/8 text-electric-300',
    amber:    'border-amber-500/20 bg-amber-500/8 text-amber-300',
    emerald:  'border-emerald-500/20 bg-emerald-500/8 text-emerald-300',
  }[accent];

  return (
    <div className={`relative overflow-hidden rounded-[24px] border p-5 transition-all duration-300 ${
      done ? 'border-emerald-500/30 bg-emerald-500/5' : 'border-dark-700 bg-dark-900/80 hover:border-dark-600'
    }`}>
      {done && <div className="absolute right-4 top-4"><CheckCircle2 className="h-5 w-5 text-emerald-400" /></div>}
      <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-dark-400">{label}</p>
      <div className={`mt-3 inline-flex items-center justify-center rounded-2xl border p-3 ${accentClass}`}>
        {icon}
      </div>
      <h3 className="mt-3 text-sm font-bold text-white">{title}</h3>
      <p className="mt-1.5 text-xs leading-relaxed text-dark-400">{description}</p>
      {!done && (
        <button onClick={onClick} className="mt-4 flex items-center gap-1.5 text-[11px] font-bold text-brand-300 hover:text-brand-200 transition">
          {cta}<ChevronRight className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}

// ─── Vehicle widget ───────────────────────────────────────────────────────

function VehicleWidget({ vehicle }: { vehicle: any }) {
  return (
    <div className="rounded-[24px] border border-dark-700 bg-dark-900/80 p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-dark-400">Primary Vehicle</p>
          <h3 className="mt-2 text-base font-semibold text-white">{vehicle.make} {vehicle.model}</h3>
          <p className="mt-0.5 text-xs text-dark-400">{vehicle.year} · {vehicle.connector_type}</p>
        </div>
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-500/12 border border-brand-500/20 text-brand-300">
          <Car className="h-5 w-5" />
        </div>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-dark-800 bg-dark-950/60 p-3 text-center">
          <p className="text-[9px] font-bold uppercase tracking-wider text-dark-500">Capacity</p>
          <p className="mt-1 text-lg font-bold text-white font-mono">{vehicle.battery_capacity_kwh}</p>
          <p className="text-[10px] text-dark-400">kWh</p>
        </div>
        <div className="rounded-xl border border-dark-800 bg-dark-950/60 p-3 text-center">
          <p className="text-[9px] font-bold uppercase tracking-wider text-dark-500">Max Charge</p>
          <p className="mt-1 text-lg font-bold text-electric-300 font-mono">{vehicle.max_charge_power_kw}</p>
          <p className="text-[10px] text-dark-400">kW</p>
        </div>
      </div>
      <div className="mt-4 flex items-center gap-2 rounded-xl border border-dark-800 bg-dark-950/50 px-3 py-2.5">
        <Gauge className="h-3.5 w-3.5 text-brand-400" />
        <span className="text-xs text-dark-300">Est. range ~{Math.round(vehicle.battery_capacity_kwh * 7.2)} km</span>
      </div>
    </div>
  );
}

// ─── Nearby station card ──────────────────────────────────────────────────

function NearbyStationCard({ station, onSelect }: { station: any; onSelect: (s: any) => void }) {
  const dotColor = station.status === 'AVAILABLE' ? 'bg-emerald-500' : station.status === 'IN_USE' ? 'bg-amber-500' : 'bg-dark-600';
  const textColor = station.status === 'AVAILABLE' ? 'text-emerald-400' : station.status === 'IN_USE' ? 'text-amber-400' : 'text-dark-500';

  return (
    <button onClick={() => onSelect(station)} className="w-full text-left rounded-[20px] border border-dark-700 bg-dark-900/70 p-4 hover:border-brand-500/30 hover:bg-dark-900 transition-all duration-200">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-white truncate">{station.name}</p>
          <p className="mt-0.5 text-[11px] text-dark-400 truncate">{station.address}</p>
        </div>
        <div className="flex items-center gap-1.5 shrink-0 mt-0.5">
          <span className={`h-1.5 w-1.5 rounded-full ${dotColor}`} />
          <span className={`text-[10px] font-bold uppercase ${textColor}`}>{station.status}</span>
        </div>
      </div>
      {station.distance_meters != null && (
        <div className="mt-2.5 flex items-center gap-1.5 text-[11px] text-dark-400">
          <Navigation className="h-3 w-3 text-brand-400" />
          <span>{(station.distance_meters / 1000).toFixed(1)} km away</span>
        </div>
      )}
    </button>
  );
}

// ─── Pricing widget ───────────────────────────────────────────────────────

function PricingWidget({ policies }: { policies: any[] }) {
  if (policies.length === 0) {
    return (
      <div className="rounded-[24px] border border-dark-800 bg-dark-900/80 p-5">
        <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-dark-400">Charging Tariffs</p>
        <div className="mt-4 flex flex-col items-center justify-center py-4 text-center">
          <ZapOff className="h-8 w-8 text-dark-600 mb-3" />
          <p className="text-xs text-dark-500">No tariff data available</p>
          <p className="text-[11px] text-dark-600 mt-1">Pricing loads when stations are nearby</p>
        </div>
      </div>
    );
  }

  const policy = policies[0];
  return (
    <div className="rounded-[24px] border border-dark-700 bg-dark-900/80 p-5">
      <div className="flex items-center justify-between">
        <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-dark-400">Live Tariff</p>
        <span className="flex items-center gap-1.5 rounded-full border border-brand-500/20 bg-brand-500/10 px-2 py-0.5 text-[10px] font-bold text-brand-300">
          <span className="h-1.5 w-1.5 rounded-full bg-brand-500 animate-pulse" />Live
        </span>
      </div>
      <div className="mt-4 space-y-2.5">
        {policy.price_per_kwh != null && (
          <div className="flex items-center justify-between rounded-xl border border-dark-800 bg-dark-950/50 px-3 py-2.5">
            <span className="text-xs text-dark-300">Per kWh</span>
            <span className="text-sm font-bold text-brand-300 font-mono">₹{Number(policy.price_per_kwh).toFixed(2)}</span>
          </div>
        )}
        {policy.price_per_minute != null && Number(policy.price_per_minute) > 0 && (
          <div className="flex items-center justify-between rounded-xl border border-dark-800 bg-dark-950/50 px-3 py-2.5">
            <span className="text-xs text-dark-300">Per minute</span>
            <span className="text-sm font-bold text-white font-mono">₹{Number(policy.price_per_minute).toFixed(2)}</span>
          </div>
        )}
        {policy.flat_fee != null && Number(policy.flat_fee) > 0 && (
          <div className="flex items-center justify-between rounded-xl border border-dark-800 bg-dark-950/50 px-3 py-2.5">
            <span className="text-xs text-dark-300">Session fee</span>
            <span className="text-sm font-bold text-white font-mono">₹{Number(policy.flat_fee).toFixed(2)}</span>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Guest hero ───────────────────────────────────────────────────────────

function GuestHero({ onSignIn }: { onSignIn: () => void }) {
  return (
    <div className="flex h-full flex-col items-center justify-center text-center px-6 py-16">
      <div className="relative mb-8">
        <div className="absolute inset-0 rounded-full bg-brand-500/20 blur-3xl scale-150" />
        <div className="relative flex h-24 w-24 items-center justify-center rounded-[28px] bg-gradient-to-br from-brand-500/30 to-electric-500/20 border border-brand-500/30 shadow-2xl shadow-brand-500/20">
          <Zap className="h-12 w-12 text-brand-300" />
        </div>
      </div>
      <span className="text-[11px] font-bold uppercase tracking-[0.3em] text-brand-400">Voltera</span>
      <h1 className="mt-2 text-3xl font-black tracking-tight text-white">
        India's EV Intelligence<br /><span className="text-brand-300">Platform</span>
      </h1>
      <p className="mt-4 max-w-sm text-sm leading-relaxed text-dark-400">
        Real-time charging infrastructure, community intelligence, and smart trip planning — built for Indian EV owners.
      </p>
      <div className="mt-8 flex flex-col gap-3 w-full max-w-xs">
        <Button
          id="dashboard-signin-btn"
          onClick={onSignIn}
          className="h-11 gap-2 rounded-2xl bg-brand-500 font-bold text-dark-950 hover:bg-brand-400 shadow-lg shadow-brand-500/20"
        >
          <LogIn className="h-4 w-4" />Sign in to Voltera
        </Button>
        <p className="text-[11px] text-dark-500">
          New here?{' '}
          <a href="/auth" className="text-brand-300 font-semibold hover:text-brand-200 transition">Create a free account →</a>
        </p>
      </div>
      <div className="mt-10 grid grid-cols-3 gap-4 w-full max-w-sm">
        {[
          { icon: <MapPin className="h-4 w-4" />, label: 'Live Map', desc: 'Real-time station availability' },
          { icon: <Shield className="h-4 w-4" />, label: 'Trusted Data', desc: 'Community-verified reports' },
          { icon: <TrendingUp className="h-4 w-4" />, label: 'Smart Savings', desc: 'Charging cost analytics' },
        ].map((f) => (
          <div key={f.label} className="rounded-[18px] border border-dark-800 bg-dark-900/60 p-3 text-center">
            <div className="inline-flex items-center justify-center rounded-xl bg-brand-500/10 p-2 text-brand-300 mb-2">{f.icon}</div>
            <p className="text-[10px] font-bold text-white">{f.label}</p>
            <p className="text-[9px] text-dark-500 mt-0.5 leading-tight">{f.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Main Dashboard ────────────────────────────────────────────────────────

export default function ChargingDashboard({ onNavigate }: ChargingDashboardProps = {}) {
  const { user, isAuthenticated, isLoading: isAuthLoading, logout } = useAuth();

  const [selectedStation, setSelectedStation] = useState<Station | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
  const [locationRequested, setLocationRequested] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);

  // Guard queries: only fire when authenticated to prevent 401 errors crashing the app
  const { data: vehicles = [], isLoading: vehiclesLoading } = useVehicles();
  const { data: pricingPolicies = [], isLoading: pricingLoading } = usePricingPolicies();

  const searchParams = useMemo(
    () => ({ lat: userLocation?.[0], lon: userLocation?.[1], radius: 50_000 }),
    [userLocation],
  );
  const { data: stations = [], isLoading: stationsLoading } = useStationSearch(
    searchParams,
    { enabled: isAuthenticated && userLocation != null },
  );

  const hasVehicle = vehicles.length > 0;
  const hasLocation = userLocation != null;
  const hasNearbyStations = stations.length > 0;
  const primaryVehicle = vehicles[0] ?? null;

  const requestLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by your browser.');
      return;
    }
    setLocationRequested(true);
    setLocationError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => setUserLocation([pos.coords.latitude, pos.coords.longitude]),
      () => {
        setLocationError('Location access was denied. Enable it in browser settings.');
        setLocationRequested(false);
      },
      { timeout: 10_000 },
    );
  }, []);

  const displayedStations = useMemo(
    () => stations.filter((s) =>
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.city.toLowerCase().includes(searchQuery.toLowerCase())
    ),
    [stations, searchQuery],
  );

  // ── Auth loading ──────────────────────────────────────────────────────────
  if (isAuthLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-dark-950">
        <div className="flex flex-col items-center gap-4">
          <div className="flex items-center justify-center rounded-2xl bg-brand-500/15 border border-brand-500/20 p-4">
            <BatteryCharging className="h-8 w-8 text-brand-300 animate-pulse" />
          </div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-dark-400">Loading Voltera…</p>
        </div>
      </div>
    );
  }

  // ── Sidebar content (state-aware) ─────────────────────────────────────────
  function SidebarContent() {
    const isAnyLoading = vehiclesLoading || pricingLoading;
    if (isAnyLoading) {
      return <div className="space-y-4"><WidgetSkeleton /><WidgetSkeleton /><WidgetSkeleton /></div>;
    }

    return (
      <div className="space-y-4">
        {/* Vehicle or add-vehicle prompt */}
        {hasVehicle ? (
          <VehicleWidget vehicle={primaryVehicle} />
        ) : (
          <div className="rounded-[24px] border border-dashed border-dark-700 bg-dark-900/50 p-5">
            <div className="flex flex-col items-center text-center py-2">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-dark-800 border border-dark-700 text-dark-400 mb-3">
                <Car className="h-5 w-5" />
              </div>
              <p className="text-sm font-semibold text-white">No vehicle registered</p>
              <p className="text-xs text-dark-500 mt-1 leading-relaxed">Add your EV for personalized charging recommendations.</p>
              <button
                onClick={() => onNavigate?.('garage')}
                className="mt-4 flex items-center gap-1.5 rounded-xl bg-brand-500/12 border border-brand-500/20 px-4 py-2 text-xs font-bold text-brand-300 hover:bg-brand-500/20 transition"
              >
                <Plus className="h-3.5 w-3.5" />Add Vehicle
              </button>
            </div>
          </div>
        )}

        {/* Location or enable-location prompt */}
        {hasLocation ? (
          <div className="rounded-[24px] border border-dark-700 bg-dark-900/80 p-5">
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-dark-400">Your Location</p>
            <div className="mt-3 flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                <MapPin className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs font-semibold text-white">Location active</p>
                <p className="text-[11px] text-dark-400 font-mono mt-0.5">
                  {userLocation[0].toFixed(4)}°N, {userLocation[1].toFixed(4)}°E
                </p>
              </div>
            </div>
            {stationsLoading ? (
              <div className="mt-4 space-y-2"><Skeleton className="h-14" /><Skeleton className="h-14" /></div>
            ) : hasNearbyStations ? (
              <div className="mt-4 space-y-2">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-dark-500">{stations.length} Nearby Chargers</p>
                {stations.slice(0, 3).map((s) => <NearbyStationCard key={s.id} station={s} onSelect={setSelectedStation} />)}
              </div>
            ) : (
              <div className="mt-4 rounded-xl border border-dark-800 bg-dark-950/40 p-4 text-center">
                <ZapOff className="h-6 w-6 text-dark-600 mx-auto mb-2" />
                <p className="text-xs text-dark-500">No stations found within 50 km</p>
                <p className="text-[11px] text-dark-600 mt-0.5">Try expanding your search on the map</p>
              </div>
            )}
          </div>
        ) : (
          <div className="rounded-[24px] border border-dashed border-dark-700 bg-dark-900/50 p-5">
            <div className="flex flex-col items-center text-center py-1">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-dark-800 border border-dark-700 text-dark-400 mb-3">
                <Compass className="h-5 w-5" />
              </div>
              <p className="text-sm font-semibold text-white">Enable Location</p>
              <p className="text-xs text-dark-500 mt-1 leading-relaxed">Find chargers near you with real-time availability.</p>
              {locationError && (
                <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-500/20 bg-amber-500/5 p-2.5 text-left w-full">
                  <AlertTriangle className="h-3.5 w-3.5 text-amber-400 shrink-0 mt-0.5" />
                  <p className="text-[11px] text-amber-300 leading-relaxed">{locationError}</p>
                </div>
              )}
              <button
                onClick={requestLocation}
                disabled={locationRequested && !locationError}
                className="mt-4 flex items-center gap-1.5 rounded-xl bg-brand-500/12 border border-brand-500/20 px-4 py-2 text-xs font-bold text-brand-300 hover:bg-brand-500/20 disabled:opacity-50 disabled:cursor-wait transition"
              >
                {locationRequested && !locationError ? (
                  <><span className="h-3 w-3 animate-spin rounded-full border-2 border-brand-300 border-t-transparent" />Locating…</>
                ) : (
                  <><Navigation className="h-3.5 w-3.5" />Share Location</>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Pricing */}
        <PricingWidget policies={pricingPolicies} />

        {/* Explore CTA */}
        <div className="rounded-[24px] border border-brand-500/15 bg-gradient-to-br from-brand-500/8 to-electric-500/5 p-5">
          <div className="flex items-center gap-2.5 mb-3">
            <Sparkles className="h-4 w-4 text-brand-300" />
            <p className="text-xs font-bold text-brand-300">Explore Bharat Network</p>
          </div>
          <p className="text-xs text-dark-400 leading-relaxed">
            Plan highway trips with multi-stop charging waypoints across India.
          </p>
          <button
            onClick={() => onNavigate?.('explore')}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-brand-500/25 bg-brand-500/12 py-2.5 text-xs font-bold text-brand-300 hover:bg-brand-500/20 transition"
          >
            <Route className="h-3.5 w-3.5" />Plan a Trip
          </button>
        </div>
      </div>
    );
  }

  // ── Onboarding panel ──────────────────────────────────────────────────────
  function OnboardingPanel() {
    const steps: OnboardingStepProps[] = [
      {
        icon: <Car className="h-5 w-5" />,
        label: 'Step 1',
        title: 'Register your EV',
        description: 'Add your vehicle to get connector compatibility, range estimates, and personalized charger recommendations.',
        cta: 'Add to My Garage',
        onClick: () => onNavigate?.('garage'),
        done: hasVehicle,
        accent: 'brand',
      },
      {
        icon: <Navigation className="h-5 w-5" />,
        label: 'Step 2',
        title: 'Enable location',
        description: 'See real-time chargers near you with live availability and community-verified status updates.',
        cta: 'Share Location',
        onClick: requestLocation,
        done: hasLocation,
        accent: 'electric',
      },
      {
        icon: <Route className="h-5 w-5" />,
        label: 'Step 3',
        title: 'Plan your first trip',
        description: 'Map your route with charging waypoints, estimated costs, and ETA at every stop across India.',
        cta: 'Open Trip Planner',
        onClick: () => onNavigate?.('explore'),
        done: false,
        accent: 'amber',
      },
      {
        icon: <Star className="h-5 w-5" />,
        label: 'Step 4',
        title: 'Join the community',
        description: 'Report charger status, rate stations, and help thousands of Indian EV owners make better decisions.',
        cta: 'Explore Network',
        onClick: () => onNavigate?.('explore'),
        done: false,
        accent: 'emerald',
      },
    ];

    const completedCount = steps.filter((s) => s.done).length;

    return (
      <div className="flex h-full flex-col overflow-y-auto pb-6">
        <div className="rounded-[28px] border border-brand-500/15 bg-gradient-to-br from-brand-500/10 via-dark-900/90 to-electric-500/5 p-6 mb-5 relative overflow-hidden">
          <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-brand-500/10 blur-2xl" />
          <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-brand-300">Welcome to Voltera</span>
          <h2 className="mt-2 text-2xl font-black tracking-tight text-white">
            Hello, {user?.first_name || user?.email?.split('@')[0] || 'Driver'} 👋
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-dark-400 max-w-md">
            Let's get your dashboard set up. Complete these steps to unlock the full Voltera experience.
          </p>
          <div className="mt-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-bold text-dark-400 uppercase tracking-wider">Setup Progress</span>
              <span className="text-[10px] font-bold text-brand-300 font-mono">{completedCount}/{steps.length}</span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-dark-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-brand-500 to-electric-400 transition-all duration-700"
                style={{ width: `${(completedCount / steps.length) * 100}%` }}
              />
            </div>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {steps.map((step) => <OnboardingStep key={step.label} {...step} />)}
        </div>
      </div>
    );
  }

  // ─── Render ───────────────────────────────────────────────────────────────

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-dark-950 text-dark-100">
      {/* Header */}
      <header className="sticky top-0 z-[1010] shrink-0 border-b border-dark-800/80 bg-dark-950/80 backdrop-blur-xl">
        <div className="container mx-auto flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 text-dark-950 shadow-lg shadow-brand-500/20">
              <BatteryCharging className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-black leading-none tracking-tight text-white">VOLTERA</h1>
              <span className="text-[9px] font-bold uppercase tracking-[0.22em] text-brand-400">EV Intelligence Platform</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {hasLocation && (
              <div className="hidden items-center gap-1.5 rounded-full border border-dark-800 bg-dark-900/80 px-3 py-1.5 text-[10px] sm:flex">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand-500" />
                <span className="font-mono text-dark-400">Live feed active</span>
              </div>
            )}
            {isAuthenticated && user ? (
              <div className="flex items-center gap-2.5 rounded-full border border-dark-800 bg-dark-900/80 px-2.5 py-1.5">
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-500/15 border border-brand-500/20 text-xs font-bold text-brand-300">
                  {(user.first_name?.[0] || user.email[0]).toUpperCase()}
                </div>
                <div className="hidden flex-col sm:flex">
                  <span className="text-[11px] font-semibold text-white leading-none">
                    {user.first_name ? `${user.first_name} ${user.last_name || ''}`.trim() : user.email}
                  </span>
                  <span className="text-[9px] font-bold uppercase tracking-wider text-brand-400">{user.role}</span>
                </div>
                <button
                  onClick={logout}
                  className="rounded-full border border-dark-700 px-2.5 py-1 text-[10px] font-semibold text-dark-400 hover:border-red-500/40 hover:text-red-400 transition"
                >
                  Sign out
                </button>
              </div>
            ) : (
              <a href="/auth" className="flex items-center gap-1.5 rounded-full bg-brand-500 px-4 py-2 text-xs font-bold text-dark-950 shadow-lg shadow-brand-500/15 hover:bg-brand-400 transition">
                <LogIn className="h-3.5 w-3.5" />Sign in
              </a>
            )}
          </div>
        </div>
      </header>

      {/* Body */}
      <div className="flex-1 overflow-hidden p-3 sm:p-4 lg:p-5">
        {!isAuthenticated ? (
          <div className="h-full overflow-y-auto">
            <GuestHero onSignIn={() => onNavigate?.('auth')} />
          </div>
        ) : !hasVehicle && !hasLocation ? (
          <div className="h-full overflow-y-auto">
            <OnboardingPanel />
          </div>
        ) : (
          <div className="grid h-full gap-4 xl:grid-cols-[1.5fr_0.75fr]">
            {/* Map section */}
            <section className="relative overflow-hidden rounded-[28px] border border-dark-800 bg-dark-900">
              {/* Search overlay */}
              <div className="absolute left-4 right-4 top-4 z-[1000] flex items-center gap-3">
                <div className="flex flex-1 items-center gap-2 rounded-2xl border border-dark-800 bg-dark-950/90 px-3 py-2.5 shadow-lg backdrop-blur">
                  <Search className="h-4 w-4 shrink-0 text-dark-400" />
                  <input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search stations, cities…"
                    className="w-full bg-transparent text-sm text-white outline-none placeholder:text-dark-500"
                  />
                </div>
                {!hasLocation && (
                  <button
                    onClick={requestLocation}
                    className="flex items-center gap-1.5 rounded-2xl border border-brand-500/30 bg-dark-950/90 px-3 py-2.5 text-xs font-bold text-brand-300 shadow-lg backdrop-blur hover:bg-brand-500/10 transition"
                  >
                    <Navigation className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Near me</span>
                  </button>
                )}
              </div>

              <MapComponent
                stations={displayedStations}
                selectedStation={selectedStation}
                onSelectStation={setSelectedStation}
                userLocation={userLocation}
                setUserLocation={setUserLocation}
              />

              {/* Station info overlay */}
              {selectedStation ? (
                <div className="absolute bottom-4 left-4 right-4 z-[1000] rounded-[24px] border border-white/10 bg-dark-950/90 p-4 shadow-2xl backdrop-blur-xl">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-dark-400">Selected Station</p>
                      <h2 className="mt-1 text-base font-semibold text-white truncate">{selectedStation.name}</h2>
                      <p className="mt-0.5 text-xs text-dark-400 truncate">{selectedStation.address} · {selectedStation.city}</p>
                    </div>
                    <div className="flex flex-col items-end gap-2 shrink-0">
                      <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold border ${
                        selectedStation.status === 'AVAILABLE' ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300' :
                        selectedStation.status === 'IN_USE'    ? 'border-amber-500/30 bg-amber-500/10 text-amber-300' :
                                                                 'border-dark-700 bg-dark-900/60 text-dark-400'
                      }`}>{selectedStation.status}</span>
                      {selectedStation.distance_meters != null && (
                        <span className="text-[11px] text-dark-400 flex items-center gap-1">
                          <Navigation className="h-3 w-3 text-brand-400" />
                          {(selectedStation.distance_meters / 1000).toFixed(1)} km
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="mt-3 flex gap-2">
                    <button
                      onClick={() => onNavigate?.('explore')}
                      className="flex-1 rounded-xl bg-brand-500 py-2 text-xs font-bold text-dark-950 hover:bg-brand-400 transition"
                    >
                      View on Map
                    </button>
                    <button
                      onClick={() => setSelectedStation(null)}
                      className="rounded-xl border border-dark-700 px-3 py-2 text-xs font-semibold text-dark-400 hover:border-dark-600 transition"
                    >
                      Dismiss
                    </button>
                  </div>
                </div>
              ) : !hasLocation ? (
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-[1000]">
                  <div className="flex items-center gap-2.5 rounded-2xl border border-dark-700/80 bg-dark-950/90 px-4 py-3 shadow-xl backdrop-blur-xl">
                    <Clock className="h-4 w-4 text-dark-500" />
                    <span className="text-xs text-dark-400">Share location to see nearby chargers</span>
                  </div>
                </div>
              ) : null}
            </section>

            {/* Sidebar */}
            <aside className="overflow-y-auto pr-1 pb-2">
              <SidebarContent />
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
