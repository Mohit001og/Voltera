/**
 * ChargingHistory — Voltera
 * Route: /charging-history
 * Stitch source: "Charging History — Voltera" (af48c28123b7410eaf76e938b5c544b3)
 */

import * as React from 'react';
import { BatteryCharging, Zap, Clock, MapPin, IndianRupee, Filter, TrendingUp } from 'lucide-react';

interface Session {
  id: string;
  station: string;
  location: string;
  date: string;
  durationMin: number;
  kwhAdded: number;
  startPct: number;
  endPct: number;
  cost: number;
  connectorType: string;
  powerKw: number;
}

const SESSIONS: Session[] = [
  { id: 's1', station: 'Tata Power EZ',     location: 'Mantri Square, Bengaluru',     date: 'Today, 2:15 PM',     durationMin: 38,  kwhAdded: 31.7, startPct: 47,  endPct: 94,  cost: 396.3,  connectorType: 'CCS2', powerKw: 50 },
  { id: 's2', station: 'Ather Grid',        location: 'Koramangala 5th Block',        date: 'Yesterday, 4:30 PM', durationMin: 25,  kwhAdded: 14.8, startPct: 28,  endPct: 50,  cost: 185.0,  connectorType: 'Ather', powerKw: 25 },
  { id: 's3', station: 'ChargeZone DCFC',   location: 'Whitefield, Bengaluru',        date: 'Jul 10, 2026',       durationMin: 55,  kwhAdded: 45.8, startPct: 12,  endPct: 80,  cost: 572.5,  connectorType: 'CCS2', powerKw: 60 },
  { id: 's4', station: 'BPCL EV Hub',       location: 'Tumkur Highway, Stop 14',     date: 'Jul 10, 2026',       durationMin: 22,  kwhAdded: 19.3, startPct: 24,  endPct: 52,  cost: 241.3,  connectorType: 'CHAdeMO', powerKw: 50 },
  { id: 's5', station: 'Reliance BP Charge',location: 'Mysuru Road, Bidadi',         date: 'Jul 7, 2026',        durationMin: 40,  kwhAdded: 33.3, startPct: 18,  endPct: 67,  cost: 416.3,  connectorType: 'CCS2', powerKw: 50 },
  { id: 's6', station: 'Prestige Grid',     location: 'Prestige Shantiniketan',      date: 'Jul 5, 2026',        durationMin: 480, kwhAdded: 28.0, startPct: 35,  endPct: 76,  cost: 168.0,  connectorType: 'Type-2', powerKw: 7 },
];

function BatteryRangeBar({ start, end }: { start: number; end: number }) {
  return (
    <div className="flex items-center gap-2 mt-2">
      <span className="ev-data-mono text-xs" style={{ color: 'var(--ev-text-muted)', minWidth: 28 }}>{start}%</span>
      <div className="flex-1 rounded-full" style={{ height: 6, background: 'rgba(255,255,255,0.06)' }}>
        <div
          className="h-full rounded-full"
          style={{
            marginLeft: `${start}%`,
            width: `${end - start}%`,
            background: 'linear-gradient(90deg, var(--ev-primary), var(--ev-lime))',
          }}
        />
      </div>
      <span className="ev-data-mono text-xs" style={{ color: 'var(--ev-lime)', minWidth: 28, textAlign: 'right' }}>{end}%</span>
    </div>
  );
}

export default function ChargingHistory() {
  const [view, setView] = React.useState<'list' | 'stats'>('list');

  const totalKwh  = SESSIONS.reduce((s, x) => s + x.kwhAdded, 0);
  const totalCost = SESSIONS.reduce((s, x) => s + x.cost, 0);
  const avgPower  = (SESSIONS.reduce((s, x) => s + x.powerKw, 0) / SESSIONS.length).toFixed(0);

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <p className="ev-label-caps text-[11px] mb-1" style={{ color: 'var(--ev-primary)' }}>Charge Log</p>
          <h1 className="font-inter font-bold text-3xl" style={{ letterSpacing: '-0.02em', color: 'var(--ev-text)' }}>
            Charging History
          </h1>
        </div>
        <button className="ev-btn-ghost flex items-center gap-2 px-4 py-2 text-sm">
          <Filter className="h-4 w-4" /> Filter
        </button>
      </div>

      {/* View toggle */}
      <div
        className="inline-flex rounded-xl p-1 gap-1"
        style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
      >
        {(['list', 'stats'] as const).map(v => (
          <button
            key={v}
            onClick={() => setView(v)}
            className="px-4 py-1.5 rounded-lg text-sm font-semibold transition-all ev-label-caps text-[11px] capitalize"
            style={
              view === v
                ? { background: 'rgba(0,240,255,0.12)', color: 'var(--ev-primary)', border: '1px solid rgba(0,240,255,0.20)' }
                : { color: 'var(--ev-text-muted)', border: '1px solid transparent' }
            }
          >
            {v}
          </button>
        ))}
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Sessions',    value: SESSIONS.length.toString(),          color: 'var(--ev-primary)' },
          { label: 'Total Energy',value: `${totalKwh.toFixed(1)} kWh`,        color: 'var(--ev-lime)' },
          { label: 'Total Cost',  value: `₹${totalCost.toFixed(0)}`,          color: 'var(--ev-text)' },
          { label: 'Avg Power',   value: `${avgPower} kW`,                    color: 'var(--ev-primary)' },
        ].map(({ label, value, color }) => (
          <div key={label} className="ev-glass p-4 text-center">
            <p className="ev-data-mono text-xl font-bold" style={{ color }}>{value}</p>
            <p className="ev-label-caps text-[10px] mt-1" style={{ color: 'var(--ev-text-muted)' }}>{label}</p>
          </div>
        ))}
      </div>

      {/* Session list */}
      {view === 'list' && (
        <div className="space-y-3">
          {SESSIONS.map(s => (
            <div key={s.id} className="ev-glass p-5 space-y-3">
              {/* Top row */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div
                    className="flex h-10 w-10 items-center justify-center rounded-xl flex-shrink-0"
                    style={{ background: 'rgba(0,240,255,0.08)', border: '1px solid rgba(0,240,255,0.15)' }}
                  >
                    <BatteryCharging className="h-5 w-5" style={{ color: 'var(--ev-primary)' }} />
                  </div>
                  <div>
                    <p className="font-semibold text-sm" style={{ color: 'var(--ev-text)' }}>{s.station}</p>
                    <div className="flex items-center gap-1 mt-0.5">
                      <MapPin className="h-3 w-3" style={{ color: 'var(--ev-text-muted)' }} />
                      <p className="text-xs" style={{ color: 'var(--ev-text-muted)' }}>{s.location}</p>
                    </div>
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="ev-data-mono text-sm font-bold" style={{ color: 'var(--ev-text)' }}>₹{s.cost.toFixed(0)}</p>
                  <p className="ev-label-caps text-[9px]" style={{ color: 'var(--ev-outline)' }}>{s.date}</p>
                </div>
              </div>

              {/* Battery bar */}
              <BatteryRangeBar start={s.startPct} end={s.endPct} />

              {/* Metrics */}
              <div className="grid grid-cols-3 gap-2 pt-1">
                {[
                  { icon: Zap,   label: 'Added',    value: `${s.kwhAdded} kWh` },
                  { icon: Clock, label: 'Duration', value: `${s.durationMin < 60 ? `${s.durationMin}m` : `${Math.floor(s.durationMin/60)}h ${s.durationMin%60}m`}` },
                  { icon: TrendingUp, label: 'Power', value: `${s.powerKw} kW` },
                ].map(({ icon: Icon, label, value }) => (
                  <div
                    key={label}
                    className="rounded-lg p-2.5 flex items-center gap-2"
                    style={{ background: 'rgba(255,255,255,0.03)' }}
                  >
                    <Icon className="h-3.5 w-3.5 flex-shrink-0" style={{ color: 'var(--ev-text-muted)' }} />
                    <div>
                      <p className="ev-data-mono text-xs font-medium" style={{ color: 'var(--ev-text)' }}>{value}</p>
                      <p className="ev-label-caps text-[9px]" style={{ color: 'var(--ev-outline)' }}>{label}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Connector tag */}
              <span
                className="ev-label-caps text-[10px] px-2.5 py-1 rounded-full"
                style={{ background: 'rgba(255,255,255,0.05)', color: 'var(--ev-text-muted)', border: '1px solid rgba(255,255,255,0.08)' }}
              >
                {s.connectorType}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Stats view */}
      {view === 'stats' && (
        <div className="space-y-4">
          <div className="ev-glass p-6">
            <p className="ev-label-caps text-[11px] mb-4" style={{ color: 'var(--ev-text-muted)' }}>Energy Added Per Session (kWh)</p>
            <div className="space-y-3">
              {SESSIONS.map(s => (
                <div key={s.id} className="flex items-center gap-3">
                  <p className="text-xs w-32 truncate" style={{ color: 'var(--ev-text-muted)' }}>{s.station}</p>
                  <div className="flex-1 rounded-full" style={{ height: 8, background: 'rgba(255,255,255,0.05)' }}>
                    <div
                      className="h-full rounded-full ev-battery-active"
                      style={{ width: `${(s.kwhAdded / 55) * 100}%` }}
                    />
                  </div>
                  <p className="ev-data-mono text-xs w-16 text-right" style={{ color: 'var(--ev-primary)' }}>{s.kwhAdded} kWh</p>
                </div>
              ))}
            </div>
          </div>

          <div className="ev-glass p-6">
            <p className="ev-label-caps text-[11px] mb-4" style={{ color: 'var(--ev-text-muted)' }}>Cost Per Session (₹)</p>
            <div className="space-y-3">
              {SESSIONS.map(s => (
                <div key={s.id} className="flex items-center gap-3">
                  <p className="text-xs w-32 truncate" style={{ color: 'var(--ev-text-muted)' }}>{s.station}</p>
                  <div className="flex-1 rounded-full" style={{ height: 8, background: 'rgba(255,255,255,0.05)' }}>
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${(s.cost / 600) * 100}%`,
                        background: 'linear-gradient(90deg, var(--ev-lime), rgba(195,244,0,0.6))',
                      }}
                    />
                  </div>
                  <p className="ev-data-mono text-xs w-16 text-right" style={{ color: 'var(--ev-lime)' }}>₹{s.cost.toFixed(0)}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
