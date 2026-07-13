/**
 * Dashboard / Homepage — Voltera
 * Route: /dashboard
 * Stitch source: "Homepage — Voltera" & "Intelligent Dashboard"
 *
 * Renders the flagship Voltera home experience, linking to all sub-pages
 * and aggregating real-time telemetry, charging status, and fleet metrics.
 */

import * as React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Zap,
  CarFront,
  Route,
  Wallet,
  Building2,
  Bell,
  ArrowRight,
  TrendingUp,
  BatteryCharging,
  History,
  ShieldCheck,
  MapPin,
  Clock,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const displayName = user
    ? [user.first_name, user.last_name].filter(Boolean).join(' ') || user.email.split('@')[0]
    : 'Voltera Driver';

  // Sample fleet/trip stats
  const stats = [
    { label: 'Fleet Status', value: '2 EVs Active', sub: 'Nexon EV & Ather 450X', color: 'var(--ev-primary)' },
    { label: 'Wallet Balance', value: '₹1,240.50', sub: 'Auto-debit enabled', color: 'var(--ev-lime)' },
    { label: 'CO₂ Saved Today', value: '18.4 kg', sub: 'Equivalent to 3 trees', color: 'var(--ev-lime)' },
    { label: 'Next Booked Slot', value: '6:00 PM', sub: 'Prestige Bay A-1', color: 'var(--ev-primary)' },
  ];

  // Quick navigation items
  const quickNavs = [
    { label: 'My Garage', desc: 'Manage your EV fleet & telemetry', path: '/garage', icon: CarFront, color: '#00f0ff' },
    { label: 'Trip History', desc: 'Review routes & efficiency logs', path: '/trips', icon: Route, color: '#c3f400' },
    { label: 'Charging History', desc: 'Analyze past session invoices', path: '/charging-history', icon: History, color: '#ffffff' },
    { label: 'Wallet & Payments', desc: 'Top up & set payment modes', path: '/wallet', icon: Wallet, color: '#c3f400' },
    { label: 'Community Slots', desc: 'Book society chargers & slots', path: '/community', icon: Building2, color: '#00f0ff' },
  ];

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
        <button
          onClick={() => navigate('/charging-session')}
          className="ev-glass px-5 py-3 text-left flex items-center gap-4 transition-all hover:border-ev-primary/30"
          style={{ borderColor: 'rgba(0,240,255,0.20)', background: 'rgba(0,240,255,0.03)' }}
        >
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-ev-primary opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-ev-primary"></span>
          </span>
          <div>
            <p className="text-xs font-bold font-inter leading-none text-white">Active Session Detected</p>
            <p className="text-[10px] ev-label-caps mt-1" style={{ color: 'var(--ev-primary)' }}>
              Nexon EV Charging · 78% SoC
            </p>
          </div>
          <ArrowRight className="h-4 w-4 ml-2" style={{ color: 'var(--ev-primary)' }} />
        </button>
      </div>

      {/* Hero Analytics Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((st) => (
          <div key={st.label} className="ev-glass p-5 flex flex-col justify-between min-h-[120px]">
            <div>
              <p className="ev-label-caps text-[10px]" style={{ color: 'var(--ev-text-muted)' }}>{st.label}</p>
              <p className="ev-data-mono text-2xl font-bold mt-2" style={{ color: st.color }}>{st.value}</p>
            </div>
            <p className="text-xs mt-2" style={{ color: 'var(--ev-text-muted)' }}>{st.sub}</p>
          </div>
        ))}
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
            <span className="text-xs font-semibold" style={{ color: 'var(--ev-text-muted)' }}>Updated 2m ago</span>
          </div>

          <div className="space-y-4">
            {/* Nexon EV Row */}
            <div className="p-4 rounded-xl space-y-3" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-lg bg-ev-primary/10 flex items-center justify-center border border-ev-primary/20">
                    <CarFront className="h-4.5 w-4.5" style={{ color: 'var(--ev-primary)' }} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold" style={{ color: 'var(--ev-text)' }}>Tata Nexon EV</p>
                    <p className="text-[10px]" style={{ color: 'var(--ev-text-muted)' }}>Max Long Range · MH-12-EV-9821</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="ev-data-mono text-sm font-bold text-white">78%</p>
                  <p className="text-[9px] uppercase tracking-wider text-emerald-400 font-bold">Charging</p>
                </div>
              </div>

              {/* Progress bar */}
              <div className="h-2 rounded-full w-full bg-white/5 overflow-hidden">
                <div className="h-full rounded-full ev-battery-active" style={{ width: '78%' }} />
              </div>

              <div className="flex justify-between items-center text-xs" style={{ color: 'var(--ev-text-muted)' }}>
                <span>312 km range est.</span>
                <span>CCS2 Fast Charger · 50 kW</span>
              </div>
            </div>

            {/* Ather 450X Row */}
            <div className="p-4 rounded-xl space-y-3" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-lg bg-ev-lime/10 flex items-center justify-center border border-ev-lime/20">
                    <CarFront className="h-4.5 w-4.5" style={{ color: 'var(--ev-lime)' }} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold" style={{ color: 'var(--ev-text)' }}>Ather 450X</p>
                    <p className="text-[10px]" style={{ color: 'var(--ev-text-muted)' }}>Gen 3 · MH-12-EV-1102</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="ev-data-mono text-sm font-bold text-white">45%</p>
                  <p className="text-[9px] uppercase tracking-wider text-white/40 font-bold">Idle</p>
                </div>
              </div>

              {/* Progress bar */}
              <div className="h-2 rounded-full w-full bg-white/5 overflow-hidden">
                <div className="h-full rounded-full" style={{ width: '45%', background: 'rgba(255,255,255,0.3)' }} />
              </div>

              <div className="flex justify-between items-center text-xs" style={{ color: 'var(--ev-text-muted)' }}>
                <span>92 km range est.</span>
                <span>Last charged 5h ago</span>
              </div>
            </div>
          </div>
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
              className="ev-btn-primary w-full py-2.5 text-xs flex items-center justify-center gap-1.5"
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
