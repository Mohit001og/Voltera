/**
 * TripHistory — Voltera
 * Route: /trips
 * Stitch source: "Trip History — Voltera" (4d3f300929634086a71b5243d4a0d277)
 */

import * as React from 'react';
import { Route, MapPin, Clock, Zap, TrendingDown, ChevronRight, Filter } from 'lucide-react';

interface Trip {
  id: string;
  from: string;
  to: string;
  date: string;
  durationMin: number;
  distanceKm: number;
  energyKwh: number;
  efficiencyKwh: number; // per 100km
  cost: number;
  stops: number;
}

const TRIPS: Trip[] = [
  { id: 'tr1', from: 'Bengaluru', to: 'Mysuru',       date: 'Today',          durationMin: 142, distanceKm: 148, energyKwh: 21.0, efficiencyKwh: 14.2, cost: 262.5, stops: 0 },
  { id: 'tr2', from: 'Bengaluru', to: 'Coimbatore',   date: 'Jul 10, 2026',   durationMin: 295, distanceKm: 362, energyKwh: 54.3, efficiencyKwh: 15.0, cost: 678.8, stops: 2 },
  { id: 'tr3', from: 'Bengaluru', to: 'Chennai',      date: 'Jul 7, 2026',    durationMin: 375, distanceKm: 345, energyKwh: 51.8, efficiencyKwh: 15.0, cost: 647.5, stops: 1 },
  { id: 'tr4', from: 'Bengaluru', to: 'Hosur',        date: 'Jul 5, 2026',    durationMin: 78,  distanceKm: 46,  energyKwh: 6.4,  efficiencyKwh: 13.9, cost: 80.0,  stops: 0 },
  { id: 'tr5', from: 'Bengaluru', to: 'Ooty',         date: 'Jun 28, 2026',   durationMin: 220, distanceKm: 267, energyKwh: 42.7, efficiencyKwh: 16.0, cost: 533.8, stops: 1 },
  { id: 'tr6', from: 'Bengaluru', to: 'Hampi',        date: 'Jun 22, 2026',   durationMin: 320, distanceKm: 343, energyKwh: 51.5, efficiencyKwh: 15.0, cost: 643.8, stops: 2 },
];

function formatDuration(min: number) {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

export default function TripHistory() {
  const [selected, setSelected] = React.useState<string | null>(null);

  const totalKm = TRIPS.reduce((s, t) => s + t.distanceKm, 0);
  const totalKwh = TRIPS.reduce((s, t) => s + t.energyKwh, 0);
  const avgEff   = +(totalKwh / totalKm * 100).toFixed(1);
  const totalCost = TRIPS.reduce((s, t) => s + t.cost, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <p className="ev-label-caps text-[11px] mb-1" style={{ color: 'var(--ev-primary)' }}>Journey Log</p>
          <h1 className="font-inter font-bold text-3xl" style={{ letterSpacing: '-0.02em', color: 'var(--ev-text)' }}>
            Trip History
          </h1>
        </div>
        <button className="ev-btn-ghost flex items-center gap-2 px-4 py-2 text-sm">
          <Filter className="h-4 w-4" /> Filter
        </button>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Trips',     value: TRIPS.length.toString(),       color: 'var(--ev-primary)' },
          { label: 'Total Distance',  value: `${totalKm.toLocaleString()} km`, color: 'var(--ev-text)' },
          { label: 'Energy Used',     value: `${totalKwh.toFixed(0)} kWh`,  color: 'var(--ev-lime)' },
          { label: 'Avg Efficiency',  value: `${avgEff} kWh/100`,           color: 'var(--ev-lime)' },
        ].map(({ label, value, color }) => (
          <div key={label} className="ev-glass p-4 text-center">
            <p className="ev-data-mono text-xl font-bold" style={{ color }}>{value}</p>
            <p className="ev-label-caps text-[10px] mt-1" style={{ color: 'var(--ev-text-muted)' }}>{label}</p>
          </div>
        ))}
      </div>

      {/* Trip list */}
      <div className="space-y-3">
        {TRIPS.map(trip => {
          const isOpen = selected === trip.id;
          return (
            <div
              key={trip.id}
              className="ev-glass overflow-hidden transition-all"
              style={isOpen ? { borderColor: 'rgba(0,240,255,0.22)' } : undefined}
            >
              {/* Summary row */}
              <button
                className="w-full flex items-center gap-4 px-5 py-4 text-left transition-colors hover:bg-white/4"
                onClick={() => setSelected(isOpen ? null : trip.id)}
              >
                {/* Route icon */}
                <div
                  className="flex h-10 w-10 items-center justify-center rounded-xl flex-shrink-0"
                  style={{ background: 'rgba(0,240,255,0.08)', border: '1px solid rgba(0,240,255,0.15)' }}
                >
                  <Route className="h-5 w-5" style={{ color: 'var(--ev-primary)' }} />
                </div>

                {/* Route */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold" style={{ color: 'var(--ev-text)' }}>{trip.from}</span>
                    <span style={{ color: 'var(--ev-outline)' }}>→</span>
                    <span className="text-sm font-semibold" style={{ color: 'var(--ev-text)' }}>{trip.to}</span>
                  </div>
                  <p className="ev-label-caps text-[10px] mt-0.5" style={{ color: 'var(--ev-text-muted)' }}>
                    {trip.date} · {trip.distanceKm} km · {formatDuration(trip.durationMin)}
                  </p>
                </div>

                {/* Cost */}
                <div className="text-right flex-shrink-0">
                  <p className="ev-data-mono text-sm font-bold" style={{ color: 'var(--ev-text)' }}>
                    ₹{trip.cost.toFixed(0)}
                  </p>
                  <p className="ev-label-caps text-[9px]" style={{ color: 'var(--ev-text-muted)' }}>
                    {trip.energyKwh} kWh
                  </p>
                </div>

                <ChevronRight
                  className="h-4 w-4 flex-shrink-0 transition-transform"
                  style={{
                    color: 'var(--ev-text-muted)',
                    transform: isOpen ? 'rotate(90deg)' : undefined,
                  }}
                />
              </button>

              {/* Expanded detail */}
              {isOpen && (
                <div
                  className="px-5 pb-5 grid grid-cols-2 sm:grid-cols-4 gap-3"
                  style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}
                >
                  {[
                    { icon: Clock,        label: 'Duration',    value: formatDuration(trip.durationMin) },
                    { icon: MapPin,       label: 'Charge Stops', value: `${trip.stops} stop${trip.stops !== 1 ? 's' : ''}` },
                    { icon: TrendingDown, label: 'Efficiency',  value: `${trip.efficiencyKwh} kWh/100km` },
                    { icon: Zap,          label: 'Energy',      value: `${trip.energyKwh} kWh` },
                  ].map(({ icon: Icon, label, value }) => (
                    <div
                      key={label}
                      className="rounded-xl p-3 mt-3"
                      style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}
                    >
                      <Icon className="h-3.5 w-3.5 mb-1" style={{ color: 'var(--ev-text-muted)' }} />
                      <p className="ev-data-mono text-sm" style={{ color: 'var(--ev-primary)' }}>{value}</p>
                      <p className="ev-label-caps text-[9px] mt-0.5" style={{ color: 'var(--ev-text-muted)' }}>{label}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Monthly spend summary */}
      <div className="ev-glass p-5 flex items-center justify-between">
        <div>
          <p className="ev-label-caps text-[11px]" style={{ color: 'var(--ev-text-muted)' }}>Total Spent (July)</p>
          <p className="font-inter font-bold text-2xl mt-1" style={{ color: 'var(--ev-text)' }}>
            ₹{totalCost.toLocaleString('en-IN', { minimumFractionDigits: 0 })}
          </p>
        </div>
        <div className="text-right">
          <p className="ev-label-caps text-[11px]" style={{ color: 'var(--ev-text-muted)' }}>CO₂ Saved</p>
          <p className="font-inter font-bold text-2xl mt-1" style={{ color: 'var(--ev-lime)' }}>
            {(totalKm * 0.12).toFixed(0)} kg
          </p>
        </div>
      </div>
    </div>
  );
}
