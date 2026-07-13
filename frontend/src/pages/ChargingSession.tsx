/**
 * ChargingSession — Voltera
 * Route: /charging-session
 * Stitch source: "Active Charging Session — Voltera" (75b5b9a3dfe84c1e8dd59533bfa1277c)
 *
 * Shows a live active charging session with animated progress ring,
 * real-time metrics, and session controls.
 */

import * as React from 'react';
import { Zap, Clock, DollarSign, BatteryCharging, MapPin, X, Pause, ChevronRight } from 'lucide-react';

function useTimer(startMs: number) {
  const [elapsed, setElapsed] = React.useState(Date.now() - startMs);
  React.useEffect(() => {
    const id = setInterval(() => setElapsed(Date.now() - startMs), 1000);
    return () => clearInterval(id);
  }, [startMs]);
  const s = Math.floor(elapsed / 1000);
  const h = Math.floor(s / 3600).toString().padStart(2, '0');
  const m = Math.floor((s % 3600) / 60).toString().padStart(2, '0');
  const sec = (s % 60).toString().padStart(2, '0');
  return `${h}:${m}:${sec}`;
}

function CircleProgress({ pct, size = 200 }: { pct: number; size?: number }) {
  const r = (size - 20) / 2;
  const circ = 2 * Math.PI * r;
  const dash = circ * (1 - pct / 100);

  return (
    <svg width={size} height={size} className="rotate-[-90deg]">
      {/* Track */}
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={10} stroke="rgba(255,255,255,0.06)" />
      {/* Progress */}
      <circle
        cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={10}
        stroke="url(#chargeGrad)"
        strokeLinecap="round"
        strokeDasharray={circ}
        strokeDashoffset={dash}
        style={{ transition: 'stroke-dashoffset 1s ease' }}
      />
      <defs>
        <linearGradient id="chargeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="var(--ev-primary)" />
          <stop offset="100%" stopColor="var(--ev-lime)" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export default function ChargingSession() {
  const sessionStart = React.useRef(Date.now() - 38 * 60 * 1000); // 38 min ago
  const elapsed = useTimer(sessionStart.current);

  // Simulate slow battery rise
  const [batteryPct, setBatteryPct] = React.useState(52);
  React.useEffect(() => {
    const id = setInterval(() => {
      setBatteryPct(p => Math.min(100, +(p + 0.01).toFixed(2)));
    }, 3000);
    return () => clearInterval(id);
  }, []);

  const costPer = 12.5; // ₹ per kWh
  const kwhAdded = +((batteryPct - 52) * 0.7).toFixed(2);
  const cost = (kwhAdded * costPer + 156).toFixed(2);
  const estimatedComplete = `${Math.ceil((100 - batteryPct) * 3)} min`;
  const powerKw = 50;

  return (
    <div className="space-y-6 max-w-2xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <p className="ev-label-caps text-[11px] mb-1" style={{ color: 'var(--ev-primary)' }}>Live Session</p>
          <h1 className="font-inter font-bold text-3xl" style={{ letterSpacing: '-0.02em', color: 'var(--ev-text)' }}>
            Charging Session
          </h1>
        </div>
        <span
          className="ev-label-caps text-[10px] px-3 py-1.5 rounded-full flex items-center gap-1.5 ev-charging-pulse"
          style={{ background: 'rgba(0,240,255,0.10)', color: 'var(--ev-primary)', border: '1px solid rgba(0,240,255,0.25)' }}
        >
          <span className="h-1.5 w-1.5 rounded-full animate-pulse" style={{ background: 'var(--ev-primary)' }} />
          LIVE
        </span>
      </div>

      {/* Main progress card */}
      <div
        className="ev-glass p-8 flex flex-col items-center gap-6 ev-charging-pulse"
        style={{ borderColor: 'rgba(0,240,255,0.30)' }}
      >
        {/* Circle progress */}
        <div className="relative">
          <CircleProgress pct={batteryPct} size={200} />
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <BatteryCharging className="h-6 w-6 mb-1" style={{ color: 'var(--ev-primary)' }} />
            <p className="ev-data-mono text-3xl font-bold" style={{ color: 'var(--ev-primary)' }}>
              {batteryPct.toFixed(0)}%
            </p>
            <p className="ev-label-caps text-[10px] mt-0.5" style={{ color: 'var(--ev-text-muted)' }}>Battery</p>
          </div>
        </div>

        {/* Station info */}
        <div className="flex items-center gap-2 text-sm" style={{ color: 'var(--ev-text-muted)' }}>
          <MapPin className="h-4 w-4 flex-shrink-0" style={{ color: 'var(--ev-primary)' }} />
          <span>Tata Power DCFC — Mantri Square, Bengaluru</span>
        </div>
      </div>

      {/* Metrics grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { icon: Clock,         label: 'Duration',  value: elapsed,            color: 'var(--ev-text)' },
          { icon: Zap,           label: 'Power',     value: `${powerKw} kW`,   color: 'var(--ev-primary)' },
          { icon: BatteryCharging,label: 'Added',    value: `${kwhAdded} kWh`, color: 'var(--ev-lime)' },
          { icon: DollarSign,    label: 'Cost',      value: `₹${cost}`,        color: 'var(--ev-lime)' },
        ].map(({ icon: Icon, label, value, color }) => (
          <div key={label} className="ev-glass p-4 flex flex-col gap-1.5">
            <Icon className="h-4 w-4" style={{ color: 'var(--ev-text-muted)' }} />
            <p className="ev-data-mono text-lg font-bold" style={{ color }}>{value}</p>
            <p className="ev-label-caps text-[10px]" style={{ color: 'var(--ev-text-muted)' }}>{label}</p>
          </div>
        ))}
      </div>

      {/* Range estimate */}
      <div className="ev-glass p-5 flex items-center justify-between">
        <div>
          <p className="ev-label-caps text-[11px] mb-0.5" style={{ color: 'var(--ev-text-muted)' }}>Estimated Complete</p>
          <p className="font-inter font-semibold text-lg" style={{ color: 'var(--ev-text)' }}>{estimatedComplete}</p>
        </div>
        <div className="h-10 w-px" style={{ background: 'rgba(255,255,255,0.08)' }} />
        <div className="text-right">
          <p className="ev-label-caps text-[11px] mb-0.5" style={{ color: 'var(--ev-text-muted)' }}>Connector Type</p>
          <p className="font-inter font-semibold text-lg" style={{ color: 'var(--ev-text)' }}>CCS2</p>
        </div>
        <div className="h-10 w-px" style={{ background: 'rgba(255,255,255,0.08)' }} />
        <div className="text-right">
          <p className="ev-label-caps text-[11px] mb-0.5" style={{ color: 'var(--ev-text-muted)' }}>Rate</p>
          <p className="font-inter font-semibold text-lg" style={{ color: 'var(--ev-text)' }}>₹{costPer}/kWh</p>
        </div>
      </div>

      {/* Actions */}
      <div className="grid grid-cols-2 gap-4">
        <button
          className="ev-btn-ghost flex items-center justify-center gap-2 py-3 text-sm"
        >
          <Pause className="h-4 w-4" /> Pause Session
        </button>
        <button
          className="flex items-center justify-center gap-2 py-3 rounded-lg text-sm font-semibold transition-colors"
          style={{ background: 'rgba(255,180,171,0.12)', color: 'var(--ev-error)', border: '1px solid rgba(255,180,171,0.20)' }}
        >
          <X className="h-4 w-4" /> Stop Charging
        </button>
      </div>

      {/* History link */}
      <div className="ev-glass p-4 flex items-center justify-between">
        <p className="text-sm" style={{ color: 'var(--ev-text-muted)' }}>View past sessions</p>
        <button className="flex items-center gap-1.5 text-sm font-semibold" style={{ color: 'var(--ev-primary)' }}>
          Charging History <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
