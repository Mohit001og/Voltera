/**
 * Dashboard / Homepage — Voltera
 * Route: /dashboard
 * Stitch source: "Homepage — Voltera" & "Intelligent Dashboard"
 *
 * Merges premium Voltera Kinetic Dashboard UI with live useVehicles hooks.
 */

import * as React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CarFront,
  Route,
  Wallet,
  Building2,
  Bell,
  ArrowRight,
  Zap,
  Loader2
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useVehicles } from '@/hooks/useVehicles';
import { usePricingPolicies } from '@/hooks/usePricing';
import { EmptyState } from '@/components/ui/empty-state';

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data: dbVehicles = [], isLoading } = useVehicles();
  const { data: pricingPolicies = [], isError: isPricingError } = usePricingPolicies();

  const displayName = user
    ? [user.first_name, user.last_name].filter(Boolean).join(' ') || user.email.split('@')[0]
    : 'Voltera Driver';

  // Process vehicles to add mock UI characteristics for display
  const vehicles = React.useMemo(() => {
    return dbVehicles.map((dbV, index) => {
      const batteryPct = Math.min(88, Math.max(52, Math.round(Number(dbV.battery_capacity_kwh ?? 0) * 1.8) + index * 3));
      const status: 'charging' | 'idle' | 'driving' =
        index === 0 ? 'charging' : index === 1 ? 'driving' : 'idle';
      const rangeKm = Math.round(dbV.battery_capacity_kwh * 7.5 * (batteryPct / 100));
      return {
        ...dbV,
        batteryPct,
        status,
        rangeKm,
      };
    });
  }, [dbVehicles]);

  // Aggregate stats
  const stats = [
    {
      label: 'Fleet Status',
      value: vehicles.length > 0 ? `${vehicles.length} EVs Sync'd` : 'No EVs Sync\'d',
      sub: vehicles.length > 0 ? vehicles.map(v => v.model).join(' & ') : 'Register in My Garage',
      color: 'var(--ev-primary)'
    },
    { label: 'Wallet Balance', value: '₹1,240.50', sub: 'Auto-debit enabled', color: 'var(--ev-lime)' },
    { label: 'CO₂ Saved Today', value: '18.4 kg', sub: 'Equivalent to 3 trees', color: 'var(--ev-lime)' },
    { label: 'Next Booked Slot', value: '6:00 PM', sub: 'Prestige Bay A-1', color: 'var(--ev-primary)' },
  ];

  // Quick navigation items
  const quickNavs = [
    { label: 'Explore Map', desc: 'Find live charging points', path: '/explore', icon: Zap, color: 'var(--voltera-accent-electric)' },
    { label: 'My Garage', desc: 'Manage your EV fleet spec', path: '/garage', icon: CarFront, color: 'var(--voltera-accent-amber-soft)' },
    { label: 'Trip Planner', desc: 'Compute physics corridor routes', path: '/trips', icon: Route, color: '#ffffff' },
    { label: 'Wallet & Payments', desc: 'Top up & transaction invoices', path: '/wallet', icon: Wallet, color: 'var(--voltera-accent-amber-soft)' },
    { label: 'Community slots', desc: 'Society charger reservations', path: '/community', icon: Building2, color: 'var(--voltera-accent-electric)' },
  ];

  const firstChargingVehicle = vehicles.find(v => v.status === 'charging');
  const firstPolicy = pricingPolicies[0] ?? null;

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="ev-label-caps text-[11px] mb-1" style={{ color: 'var(--ev-primary)' }}>Welcome Back</p>
          <h1 className="font-inter font-bold text-3xl md:text-4xl" style={{ letterSpacing: '-0.03em', color: 'var(--ev-text)' }}>
            Hello, {displayName}
          </h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--ev-text-muted)' }}>
            Your EV ecosystem is fully synchronized. All charging nodes are online.
          </p>
        </div>

        {/* Mini active status */}
        {firstChargingVehicle && (
          <button
            onClick={() => navigate('/charging-session')}
            className="ev-glass px-5 py-3 text-left flex items-center gap-4 transition-all hover:border-ev-primary/30 animate-fadeIn"
            style={{ borderColor: 'rgba(0,240,255,0.20)', background: 'rgba(0,240,255,0.03)' }}
          >
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-ev-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-ev-primary"></span>
            </span>
            <div>
              <p className="text-xs font-bold font-inter leading-none text-white">Active Session Detected</p>
              <p className="text-[10px] ev-label-caps mt-1" style={{ color: 'var(--ev-primary)' }}>
                {firstChargingVehicle.make} {firstChargingVehicle.model} · {firstChargingVehicle.batteryPct}% SoC
              </p>
            </div>
            <ArrowRight className="h-4 w-4 ml-2" style={{ color: 'var(--ev-primary)' }} />
          </button>
        )}
      </div>

      {/* Hero Analytics Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((st) => (
          <div key={st.label} className="ev-glass p-5 flex flex-col justify-between min-h-[120px]">
            <div>
              <p className="ev-label-caps text-[10px]" style={{ color: 'var(--ev-text-muted)' }}>{st.label}</p>
              <p className="ev-data-mono text-2xl font-bold mt-2" style={{ color: st.color }}>{st.value}</p>
            </div>
            <p className="text-xs mt-2 truncate" style={{ color: 'var(--ev-text-muted)' }}>{st.sub}</p>
          </div>
        ))}
      </div>

      <div className="ev-glass p-5 flex flex-col gap-2">
        <p className="ev-label-caps text-[10px]" style={{ color: 'var(--ev-text-muted)' }}>Pricing Intelligence</p>
        <p className="ev-data-mono text-2xl font-bold" style={{ color: 'var(--ev-lime)' }}>
          {firstPolicy ? `₹${Number(firstPolicy.price_per_kwh).toFixed(2)}/kWh` : 'No tariff data available'}
        </p>
        <p className="text-xs" style={{ color: 'var(--ev-text-muted)' }}>
          {isPricingError ? 'Pricing API is unavailable right now.' : 'Comparison appears when a tariff is available.'}
        </p>
      </div>

      {/* Middle Grid: Main features */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Live Battery Telemetry Status Widget */}
        <div className="ev-glass p-6 space-y-4 lg:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <p className="ev-label-caps text-[10px]" style={{ color: 'var(--ev-primary)' }}>Battery Intelligence</p>
              <h2 className="font-inter font-semibold text-lg mt-0.5" style={{ color: 'var(--ev-text)' }}>
                Active Fleet Telemetry
              </h2>
            </div>
            <span className="text-xs font-semibold" style={{ color: 'var(--ev-text-muted)' }}>Real-time Link</span>
          </div>

          {isLoading && (
            <div className="flex justify-center items-center py-10">
              <Loader2 className="h-6 w-6 animate-spin" style={{ color: 'var(--ev-primary)' }} />
            </div>
          )}

          {!isLoading && vehicles.length === 0 && (
            <EmptyState
              title="No vehicles sync'd yet"
              description="Add your first EV in Garage to unlock charging insights, range estimates, and trip planning."
              action={(
                <button
                  onClick={() => navigate('/garage')}
                  className="ev-btn-primary px-4 py-2 text-xs font-semibold"
                >
                  Add a vehicle
                </button>
              )}
            />
          )}

          {!isLoading && vehicles.length > 0 && (
            <div className="space-y-4">
              {vehicles.map((v) => (
                <div key={v.id} className="p-4 rounded-xl space-y-3" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-lg bg-ev-primary/10 flex items-center justify-center border border-ev-primary/20">
                        <CarFront className="h-4.5 w-4.5" style={{ color: 'var(--ev-primary)' }} />
                      </div>
                      <div>
                        <p className="text-sm font-semibold" style={{ color: 'var(--ev-text)' }}>{v.make} {v.model}</p>
                        <p className="text-[10px]" style={{ color: 'var(--ev-text-muted)' }}>{v.connector_type} · VIN: {v.vin || 'N/A'}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="ev-data-mono text-sm font-bold text-white">{v.batteryPct}%</p>
                      <p className="text-[9px] uppercase tracking-wider font-bold" style={{ color: v.status === 'charging' ? 'var(--ev-primary)' : 'rgba(255,255,255,0.4)' }}>
                        {v.status}
                      </p>
                    </div>
                  </div>

                  {/* Progress bar */}
                  <div className="h-2 rounded-full w-full bg-white/5 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${v.status === 'charging' ? 'ev-battery-active' : ''}`}
                      style={{
                        width: `${v.batteryPct}%`,
                        background: v.status !== 'charging' ? 'rgba(255,255,255,0.25)' : undefined
                      }}
                    />
                  </div>

                  <div className="flex justify-between items-center text-xs" style={{ color: 'var(--ev-text-muted)' }}>
                    <span>{v.rangeKm} km range est.</span>
                    <span>Max speed: {v.max_charge_power_kw} kW</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Smart Trip Planner Quick Widget */}
        <div className="ev-glass p-6 space-y-4 flex flex-col justify-between">
          <div>
            <p className="ev-label-caps text-[10px]" style={{ color: 'var(--ev-lime)' }}>AI Navigation</p>
            <h2 className="font-inter font-semibold text-lg mt-0.5" style={{ color: 'var(--ev-text)' }}>
              Smart Trip Planner
            </h2>
            <p className="text-xs mt-2 leading-relaxed" style={{ color: 'var(--ev-text-muted)' }}>
              Optimize your long-distance voyage with physics-informed routing, altitude maps, and live charger reservations.
            </p>
          </div>

          <div className="space-y-3">
            <div className="rounded-lg p-3 space-y-2" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-white">Bengaluru → Mysuru Corridor</span>
                <span className="text-[10px] ev-label-caps" style={{ color: 'var(--ev-lime)' }}>Recommended</span>
              </div>
              <p className="text-[11px]" style={{ color: 'var(--ev-text-muted)' }}>
                148 km · 1 Stop · 98% Probability of Slot Availability
              </p>
            </div>

            <button
              onClick={() => navigate('/trips')}
              className="ev-btn-primary w-full py-2.5 text-xs flex items-center justify-center gap-1.5 font-semibold"
            >
              Configure AI Route Planner <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Quick Navigation Panels */}
      <div className="space-y-4">
        <h2 className="font-inter font-semibold text-lg" style={{ color: 'var(--ev-text)' }}>
          Quick Services
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {quickNavs.map((nav) => {
            const IconComponent = nav.icon;
            return (
              <button
                key={nav.label}
                onClick={() => navigate(nav.path)}
                className="ev-glass p-5 text-left flex flex-col justify-between transition-all hover:bg-white/4 min-h-[140px]"
              >
                <div
                  className="flex h-9 w-9 items-center justify-center rounded-xl mb-4"
                  style={{ background: `${nav.color}12`, border: `1px solid ${nav.color}25` }}
                >
                  <IconComponent className="h-4.5 w-4.5" style={{ color: nav.color }} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">{nav.label}</p>
                  <p className="text-[10px] mt-1" style={{ color: 'var(--ev-text-muted)' }}>{nav.desc}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
