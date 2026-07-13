/**
 * Garage — Voltera
 * Route: /garage
 * Stitch source: "My Garage — Voltera" (bc94b7fe17934fe8a4f8a391f41e8109)
 *
 * Merges premium Voltera Kinetic UI with real TanStack Query backend integrations.
 */

import * as React from 'react';
import {
  CarFront, Battery, Zap, Gauge, Thermometer,
  Settings, Plus, ChevronRight, Activity, Trash2, Edit, X, Loader2
} from 'lucide-react';
import {
  useVehicles,
  useCreateVehicle,
  useUpdateVehicle,
  useDeleteVehicle
} from '@/hooks/useVehicles';
import type { VehicleResponse, ConnectorType } from '@/types';

// Hardcoded colors to cycle through for aesthetics
const VEHICLE_COLORS = ['#00f0ff', '#c3f400', '#a855f7', '#3b82f6'];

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

function StatusPill({ status }: { status: 'idle' | 'charging' | 'driving' }) {
  const map = {
    charging: { label: 'Charging', color: 'var(--ev-primary)', bg: 'rgba(0,240,255,0.12)' },
    idle:     { label: 'Idle',     color: 'var(--ev-text-muted)', bg: 'rgba(255,255,255,0.06)' },
    driving:  { label: 'Driving',  color: 'var(--ev-lime)',  bg: 'rgba(195,244,0,0.12)' },
  };
  const s = map[status] ?? map.idle;
  return (
    <span
      className="ev-label-caps px-2.5 py-1 rounded-full text-[10px]"
      style={{ color: s.color, background: s.bg }}
    >
      {s.label}
    </span>
  );
}

export default function Garage() {
  const { data: dbVehicles = [], isLoading } = useVehicles();
  const createMutation = useCreateVehicle();
  const deleteMutation = useDeleteVehicle();

  // Dialog and form state
  const [isEditorOpen, setIsEditorOpen] = React.useState(false);
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const updateMutation = useUpdateVehicle(editingId || '');

  const [form, setForm] = React.useState({
    make: '',
    model: '',
    year: 2026,
    batteryKwh: 40.5,
    maxPowerKw: 50,
    connector: 'CCS2' as ConnectorType,
    vin: '',
    licensePlate: '',
  });

  const vehicles = React.useMemo(() => {
    return dbVehicles.map((dbV, index) => {
      // Deterministic dynamic properties based on UUID
      const batteryPct = (parseInt(dbV.id.slice(0, 2), 16) % 40) + 50; // mock SoC
      const status: 'charging' | 'idle' | 'driving' =
        index === 0 ? 'charging' : index === 1 ? 'driving' : 'idle';
      const rangeKm = Math.round(dbV.battery_capacity_kwh * 7.5 * (batteryPct / 100));

      return {
        ...dbV,
        batteryPct,
        status,
        rangeKm,
        tempC: (parseInt(dbV.id.slice(2, 4), 16) % 8) + 25,
        odometer: (parseInt(dbV.id.slice(4, 8), 16) % 12000) + 4000,
        color: VEHICLE_COLORS[index % VEHICLE_COLORS.length],
        lastCharge: index === 0 ? 'Charging now' : `${index * 3}h ago`,
      };
    });
  }, [dbVehicles]);

  const openAdd = () => {
    setEditingId(null);
    setForm({
      make: '',
      model: '',
      year: 2026,
      batteryKwh: 40.5,
      maxPowerKw: 50,
      connector: 'CCS2',
      vin: '',
      licensePlate: '',
    });
    setIsEditorOpen(true);
  };

  const openEdit = (v: typeof vehicles[number]) => {
    setEditingId(v.id);
    setForm({
      make: v.make,
      model: v.model,
      year: v.year,
      batteryKwh: v.battery_capacity_kwh,
      maxPowerKw: v.max_charge_power_kw,
      connector: v.connector_type,
      vin: v.vin || '',
      licensePlate: v.license_plate || '',
    });
    setIsEditorOpen(true);
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteMutation.mutateAsync(id);
    } catch (err) {
      console.error('Failed to delete vehicle', err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.make || !form.model) return;

    try {
      if (editingId) {
        await updateMutation.mutateAsync({
          make: form.make,
          model: form.model,
          year: form.year,
          battery_capacity_kwh: form.batteryKwh,
          max_charge_power_kw: form.maxPowerKw,
          connector_type: form.connector,
          vin: form.vin || undefined,
          license_plate: form.licensePlate || undefined,
        });
      } else {
        await createMutation.mutateAsync({
          make: form.make,
          model: form.model,
          year: form.year,
          battery_capacity_kwh: form.batteryKwh,
          max_charge_power_kw: form.maxPowerKw,
          connector_type: form.connector,
          vin: form.vin || 'VOLTERA' + Math.random().toString(36).substring(2, 12).toUpperCase(),
          license_plate: form.licensePlate || 'KA-51-EV-' + Math.floor(1000 + Math.random() * 9000),
        });
      }
      setIsEditorOpen(false);
    } catch (err) {
      console.error('Failed to save vehicle', err);
    }
  };

  const avgBattery = vehicles.length
    ? Math.round(vehicles.reduce((s, v) => s + v.batteryPct, 0) / vehicles.length)
    : 0;

  const totalRange = vehicles.reduce((s, v) => s + v.rangeKm, 0);

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <p className="ev-label-caps text-[11px] mb-1" style={{ color: 'var(--ev-primary)' }}>Fleet Management</p>
          <h1 className="font-inter font-bold text-3xl" style={{ letterSpacing: '-0.02em', color: 'var(--ev-text)' }}>
            Fleet Garage
          </h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--ev-text-muted)' }}>
            Monitor battery health, range, and charging status across your vehicles.
          </p>
        </div>
        <button
          onClick={openAdd}
          className="ev-btn-primary flex items-center gap-2 px-4 py-2.5 text-sm font-semibold"
        >
          <Plus className="h-4 w-4" /> Add EV
        </button>
      </div>

      {/* Summary bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Vehicles', value: vehicles.length.toString(), color: 'var(--ev-primary)' },
          { label: 'Charging', value: vehicles.filter(v => v.status === 'charging').length.toString(), color: 'var(--ev-primary)' },
          { label: 'Avg Battery', value: vehicles.length ? `${avgBattery}%` : '--', color: 'var(--ev-lime)' },
          { label: 'Total Range', value: `${totalRange} km`, color: 'var(--ev-lime)' },
        ].map(({ label, value, color }) => (
          <div key={label} className="ev-glass p-4 text-center">
            <p className="ev-data-mono text-2xl font-bold" style={{ color }}>{value}</p>
            <p className="ev-label-caps text-[10px] mt-1" style={{ color: 'var(--ev-text-muted)' }}>{label}</p>
          </div>
        ))}
      </div>

      {/* Loading state */}
      {isLoading && (
        <div className="flex justify-center items-center py-20">
          <Loader2 className="h-8 w-8 animate-spin" style={{ color: 'var(--ev-primary)' }} />
        </div>
      )}

      {/* Vehicle cards */}
      {!isLoading && (
        <div className="grid gap-5 lg:grid-cols-2">
          {vehicles.map(v => (
            <div
              key={v.id}
              className="ev-glass p-6 flex flex-col gap-5 relative group"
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
                  <h3 className="font-inter font-semibold text-lg" style={{ color: 'var(--ev-text)' }}>
                    {v.make} {v.model}
                  </h3>
                  <p className="ev-label-caps text-[10px] mt-0.5" style={{ color: 'var(--ev-text-muted)' }}>
                    {v.year} · {v.connector_type}
                  </p>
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
                <p className="mt-2 text-xs font-semibold" style={{ color: 'var(--ev-text-muted)' }}>
                  Pack size: <span style={{ color: 'var(--ev-text)' }}>{v.battery_capacity_kwh} kWh</span>
                </p>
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

              {/* Footer / Actions */}
              <div className="flex items-center justify-between pt-2" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                <span className="text-xs" style={{ color: 'var(--ev-text-muted)' }}>
                  Plate: <span style={{ color: 'var(--ev-text)' }}>{v.license_plate || 'N/A'}</span>
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => openEdit(v)}
                    className="p-1.5 rounded-lg hover:bg-white/5 transition-colors text-xs font-semibold text-ev-primary flex items-center gap-1"
                    style={{ color: 'var(--ev-primary)' }}
                  >
                    <Edit className="h-3.5 w-3.5" /> Edit Profile
                  </button>
                  <button
                    onClick={() => handleDelete(v.id)}
                    className="p-1.5 rounded-lg hover:bg-red-500/10 transition-colors text-xs font-semibold text-red-400 flex items-center gap-1"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))}

          {/* Add vehicle placeholder */}
          <button
            onClick={openAdd}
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
      )}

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

      {/* Editor / Add Modal Dialog */}
      {isEditorOpen && (
        <div className="fixed inset-0 z-[2000] flex items-center justify-center bg-black/60 px-4 py-6 backdrop-blur-sm">
          <div
            className="w-full max-w-xl rounded-2xl p-6 shadow-2xl space-y-4"
            style={{
              background: 'rgba(26,28,30,0.92)',
              border: '1px solid rgba(255,255,255,0.12)',
              backdropFilter: 'blur(24px)',
            }}
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h2 className="font-inter font-bold text-lg text-white">
                {editingId ? 'Edit Profile' : 'New EV Registration'}
              </h2>
              <button
                onClick={() => setIsEditorOpen(false)}
                className="p-1 rounded-lg hover:bg-white/5 transition-colors text-white/50 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-white/70 mb-1.5">Vehicle Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. My Nexon"
                    value={form.make}
                    onChange={e => setForm(f => ({ ...f, make: e.target.value }))}
                    className="w-full rounded-lg px-3 py-2 text-xs bg-white/5 border border-white/10 outline-none text-white focus:border-ev-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-white/70 mb-1.5">Model</label>
                  <input
                    type="text"
                    required
                    placeholder="Nexon EV / 450X"
                    value={form.model}
                    onChange={e => setForm(f => ({ ...f, model: e.target.value }))}
                    className="w-full rounded-lg px-3 py-2 text-xs bg-white/5 border border-white/10 outline-none text-white focus:border-ev-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-white/70 mb-1.5">Year</label>
                  <input
                    type="number"
                    required
                    value={form.year}
                    onChange={e => setForm(f => ({ ...f, year: parseInt(e.target.value) || 2026 }))}
                    className="w-full rounded-lg px-3 py-2 text-xs bg-white/5 border border-white/10 outline-none text-white focus:border-ev-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-white/70 mb-1.5">Battery Size (kWh)</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={form.batteryKwh}
                    onChange={e => setForm(f => ({ ...f, batteryKwh: parseFloat(e.target.value) || 40.5 }))}
                    className="w-full rounded-lg px-3 py-2 text-xs bg-white/5 border border-white/10 outline-none text-white focus:border-ev-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-white/70 mb-1.5">Peak Charging Speed (kW)</label>
                  <input
                    type="number"
                    required
                    value={form.maxPowerKw}
                    onChange={e => setForm(f => ({ ...f, maxPowerKw: parseInt(e.target.value) || 50 }))}
                    className="w-full rounded-lg px-3 py-2 text-xs bg-white/5 border border-white/10 outline-none text-white focus:border-ev-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-white/70 mb-1.5">Estimated range (km)</label>
                  <input
                    type="number"
                    placeholder="453"
                    className="w-full rounded-lg px-3 py-2 text-xs bg-white/5 border border-white/10 outline-none text-white focus:border-ev-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-white/70 mb-1.5">Efficiency (km/kWh)</label>
                  <input
                    type="number"
                    step="0.1"
                    placeholder="7.4"
                    className="w-full rounded-lg px-3 py-2 text-xs bg-white/5 border border-white/10 outline-none text-white focus:border-ev-primary"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-white/70 mb-1.5">Connector Standard</label>
                <input
                  type="text"
                  required
                  placeholder="CCS2"
                  value={form.connector}
                  onChange={e => setForm(f => ({ ...f, connector: e.target.value }))}
                  className="w-full rounded-lg px-3 py-2 text-xs bg-white/5 border border-white/10 outline-none text-white focus:border-ev-primary"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-white/70 mb-1.5">VIN (Optional)</label>
                  <input
                    type="text"
                    placeholder="17-character VIN"
                    value={form.vin}
                    onChange={e => setForm(f => ({ ...f, vin: e.target.value }))}
                    className="w-full rounded-lg px-3 py-2 text-xs bg-white/5 border border-white/10 outline-none text-white focus:border-ev-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-white/70 mb-1.5">Plate No (Optional)</label>
                  <input
                    type="text"
                    placeholder="KA-03-EV-1234"
                    value={form.licensePlate}
                    onChange={e => setForm(f => ({ ...f, licensePlate: e.target.value }))}
                    className="w-full rounded-lg px-3 py-2 text-xs bg-white/5 border border-white/10 outline-none text-white focus:border-ev-primary"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setIsEditorOpen(false)}
                  className="px-4 py-2 rounded-lg text-xs font-semibold bg-white/5 hover:bg-white/10 text-white transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createMutation.isPending || updateMutation.isPending}
                  className="ev-btn-primary px-4 py-2 text-xs font-semibold flex items-center gap-1.5"
                >
                  {(createMutation.isPending || updateMutation.isPending) ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Zap className="h-3.5 w-3.5" />
                  )}
                  {editingId ? 'Update Telemetry' : 'Register EV'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
