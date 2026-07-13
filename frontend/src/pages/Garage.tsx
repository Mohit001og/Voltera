/**
 * Garage — Voltera
 * Route: /garage
 * Stitch source: "My Garage — Voltera" (bc94b7fe17934fe8a4f8a391f41e8109)
 */

import * as React from 'react';
import {
  CarFront, Battery, Zap, Gauge, Thermometer,
  Settings, Plus, ChevronRight, Activity,
} from 'lucide-react';

interface Vehicle {
  id: string;
  name: string;
  model: string;
  batteryPct: number;
  rangeKm: number;
  status: 'idle' | 'charging' | 'driving';
  tempC: number;
  odometer: number;
  lastCharge: string;
  color: string;
}

const MOCK_VEHICLES: Vehicle[] = [
  {
    id: 'v1', name: 'Tata Nexon EV', model: 'Max Long Range',
    batteryPct: 78, rangeKm: 312, status: 'charging', tempC: 28,
    odometer: 14820, lastCharge: '2h ago', color: '#00f0ff',
  },
  {
    id: 'v2', name: 'Ather 450X', model: 'Gen 3',
    batteryPct: 45, rangeKm: 92, status: 'idle', tempC: 31,
    odometer: 6340, lastCharge: '5h ago', color: '#c3f400',
  },
];

function BatteryBar({ pct }: { pct: number }) {
  const segments = 10;
  const active = Math.round((pct / 100) * segments);
  return (
    <div className="flex items-center gap-0.5" aria-label={`Battery ${pct}%`}>
      {Array.from({ length: segments }).map((_, i) => (
        <div
          key={i}
          className={i < active ? 'ev-battery-active' : 'ev-battery-inactive'}
          style={{ width: 20, height: 8, borderRadius: 2 }}
        />
      ))}
      <span className="ml-2 ev-data-mono text-sm" style={{ color: 'var(--ev-primary)' }}>{pct}%</span>
    </div>
  );
}

function StatusPill({ status }: { status: Vehicle['status'] }) {
  const map = {
    charging: { label: 'Charging', color: 'var(--ev-primary)', bg: 'rgba(0,240,255,0.12)' },
    idle:     { label: 'Idle',     color: 'var(--ev-text-muted)', bg: 'rgba(255,255,255,0.06)' },
    driving:  { label: 'Driving',  color: 'var(--ev-lime)',  bg: 'rgba(195,244,0,0.12)' },
  };
  const s = map[status];
  return (
    <span
      className="ev-label-caps px-2.5 py-1 rounded-full text-[10px]"
      style={{ color: s.color, background: s.bg }}
    >
      {s.label}
    </span>
  );
}

function VehicleCard({ v }: { v: Vehicle }) {
  return (
    <div
      className="ev-glass p-6 flex flex-col gap-5"
      style={{ borderColor: v.status === 'charging' ? 'rgba(0,240,255,0.25)' : undefined }}
    >
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <StatusPill status={v.status} />
            {v.status === 'charging' && (
              <Zap className="h-3.5 w-3.5 ev-charging-pulse" style={{ color: 'var(--ev-primary)' }} />
            )}
          </div>
          <h3 className="font-inter font-semibold text-lg" style={{ color: 'var(--ev-text)' }}>{v.name}</h3>
          <p className="ev-label-caps text-[10px] mt-0.5" style={{ color: 'var(--ev-text-muted)' }}>{v.model}</p>
        </div>
        <div
          className="flex h-12 w-12 items-center justify-center rounded-xl"
          style={{ background: `${v.color}18`, border: `1px solid ${v.color}30` }}
        >
          <CarFront className="h-6 w-6" style={{ color: v.color }} />
        </div>
      </div>

      {/* Battery */}
      <div>
        <p className="ev-label-caps text-[10px] mb-2" style={{ color: 'var(--ev-text-muted)' }}>Battery Level</p>
        <BatteryBar pct={v.batteryPct} />
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { icon: Gauge,       label: 'Range',     value: `${v.rangeKm} km` },
          { icon: Thermometer, label: 'Temp',      value: `${v.tempC}°C` },
          { icon: Activity,    label: 'Odometer',  value: `${(v.odometer / 1000).toFixed(1)}k km` },
        ].map(({ icon: Icon, label, value }) => (
          <div
            key={label}
            className="rounded-xl p-3 flex flex-col gap-1"
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}
          >
            <Icon className="h-3.5 w-3.5" style={{ color: 'var(--ev-text-muted)' }} />
            <p className="ev-data-mono text-sm font-medium" style={{ color: 'var(--ev-text)' }}>{value}</p>
            <p className="ev-label-caps text-[9px]" style={{ color: 'var(--ev-text-muted)' }}>{label}</p>
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between pt-2" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
        <span className="text-xs" style={{ color: 'var(--ev-text-muted)' }}>
          Last charge: <span style={{ color: 'var(--ev-text)' }}>{v.lastCharge}</span>
        </span>
        <button
          className="flex items-center gap-1 text-xs font-semibold"
          style={{ color: 'var(--ev-primary)' }}
        >
          Details <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

export default function Garage() {
  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <p className="ev-label-caps text-[11px] mb-1" style={{ color: 'var(--ev-primary)' }}>Fleet Management</p>
          <h1 className="font-inter font-bold text-3xl" style={{ letterSpacing: '-0.02em', color: 'var(--ev-text)' }}>
            My Garage
          </h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--ev-text-muted)' }}>
            Monitor battery health, range, and charging status across your vehicles.
          </p>
        </div>
        <button
          className="ev-btn-primary flex items-center gap-2 px-4 py-2.5 text-sm"
        >
          <Plus className="h-4 w-4" /> Add Vehicle
        </button>
      </div>

      {/* Summary bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Vehicles', value: '2', color: 'var(--ev-primary)' },
          { label: 'Charging', value: '1', color: 'var(--ev-primary)' },
          { label: 'Avg Battery', value: '62%', color: 'var(--ev-lime)' },
          { label: 'Total Range', value: '404 km', color: 'var(--ev-lime)' },
        ].map(({ label, value, color }) => (
          <div key={label} className="ev-glass p-4 text-center">
            <p className="ev-data-mono text-2xl font-bold" style={{ color }}>{value}</p>
            <p className="ev-label-caps text-[10px] mt-1" style={{ color: 'var(--ev-text-muted)' }}>{label}</p>
          </div>
        ))}
      </div>

      {/* Vehicle cards */}
      <div className="grid gap-5 lg:grid-cols-2">
        {MOCK_VEHICLES.map(v => <VehicleCard key={v.id} v={v} />)}

        {/* Add vehicle placeholder */}
        <button
          className="ev-glass flex flex-col items-center justify-center gap-3 p-10 opacity-60 hover:opacity-100 transition-opacity"
          style={{ border: '1px dashed rgba(255,255,255,0.14)' }}
        >
          <div
            className="flex h-12 w-12 items-center justify-center rounded-xl"
            style={{ background: 'rgba(255,255,255,0.05)' }}
          >
            <Plus className="h-6 w-6" style={{ color: 'var(--ev-text-muted)' }} />
          </div>
          <div className="text-center">
            <p className="font-semibold text-sm" style={{ color: 'var(--ev-text)' }}>Add a vehicle</p>
            <p className="text-xs mt-0.5" style={{ color: 'var(--ev-text-muted)' }}>Connect your EV to start tracking</p>
          </div>
        </button>
      </div>

      {/* Quick actions */}
      <div className="ev-glass p-5">
        <p className="ev-label-caps text-[11px] mb-4" style={{ color: 'var(--ev-primary)' }}>Quick Actions</p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { icon: Battery,  label: 'Schedule Charge' },
            { icon: Settings, label: 'Vehicle Settings' },
            { icon: Gauge,    label: 'Diagnostics' },
            { icon: Activity, label: 'Analytics' },
          ].map(({ icon: Icon, label }) => (
            <button
              key={label}
              className="ev-btn-ghost flex flex-col items-center gap-2 py-4 text-sm font-semibold"
            >
              <Icon className="h-5 w-5" style={{ color: 'var(--ev-primary)' }} />
              <span style={{ color: 'var(--ev-text)' }}>{label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
