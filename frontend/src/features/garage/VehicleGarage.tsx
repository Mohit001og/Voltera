import * as React from 'react';
import {
  BatteryCharging,
  BatteryFull,
  Gauge,
  Plus,
  Pencil,
  Route,
  ShieldCheck,
  Trash2,
  Wrench,
  Zap,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

type Vehicle = {
  id: number;
  name: string;
  model: string;
  battery: number;
  range: number;
  efficiency: number;
  status: string;
  lastCharge: string;
  chargingCurve: number[];
  chargingHistory: Array<{ label: string; value: string; detail: string }>;
  serviceHistory: Array<{ label: string; value: string; detail: string }>;
};

type DraftVehicle = Omit<Vehicle, 'id' | 'chargingCurve' | 'chargingHistory' | 'serviceHistory'> & {
  chargingCurve: number[];
  chargingHistory: Array<{ label: string; value: string; detail: string }>;
  serviceHistory: Array<{ label: string; value: string; detail: string }>;
};

const initialVehicles: Vehicle[] = [
  {
    id: 1,
    name: 'Aurora',
    model: 'Tesla Model 3',
    battery: 86,
    range: 412,
    efficiency: 4.2,
    status: 'Ready to charge',
    lastCharge: '2 hr ago',
    chargingCurve: [15, 24, 38, 54, 71, 84, 94],
    chargingHistory: [
      { label: 'Highway leg', value: '18.4 kWh', detail: 'San Jose → Monterey' },
      { label: 'Fast charge', value: '40 min', detail: '86% to 96%' },
    ],
    serviceHistory: [
      { label: 'Tire rotation', value: '3 weeks ago', detail: 'Completed at VoltWorks' },
      { label: 'Software update', value: '1 month ago', detail: 'Battery management refreshed' },
    ],
  },
  {
    id: 2,
    name: 'Velvet',
    model: 'Porsche Taycan',
    battery: 72,
    range: 301,
    efficiency: 3.8,
    status: 'Optimized',
    lastCharge: '4 hr ago',
    chargingCurve: [12, 20, 33, 49, 67, 78, 92],
    chargingHistory: [
      { label: 'City loop', value: '11.6 kWh', detail: 'Mixed urban driving' },
      { label: 'Performance boost', value: '25 min', detail: 'Peak charging profile' },
    ],
    serviceHistory: [
      { label: 'Brake inspection', value: '2 months ago', detail: 'Rotors resurfaced' },
      { label: 'Cabin filter', value: '3 months ago', detail: 'Replaced with HEPA filter' },
    ],
  },
];

function buildPath(values: number[]) {
  const width = 280;
  const height = 140;
  const max = Math.max(...values, 100);
  const min = Math.min(...values, 0);
  const step = width / (values.length - 1);

  return values
    .map((value, index) => {
      const x = index * step;
      const y = height - ((value - min) / (max - min || 1)) * (height - 20) - 10;
      return `${index === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');
}

export default function VehicleGarage() {
  const [vehicles, setVehicles] = React.useState<Vehicle[]>(initialVehicles);
  const [selectedVehicleId, setSelectedVehicleId] = React.useState<number>(initialVehicles[0].id);
  const [isEditorOpen, setIsEditorOpen] = React.useState(false);
  const [mode, setMode] = React.useState<'add' | 'edit'>('add');
  const [draft, setDraft] = React.useState<DraftVehicle>({
    name: '',
    model: '',
    battery: 80,
    range: 350,
    efficiency: 4.0,
    status: 'Ready to charge',
    lastCharge: 'Just now',
    chargingCurve: [18, 28, 41, 58, 72, 86, 96],
    chargingHistory: [],
    serviceHistory: [],
  });

  const selectedVehicle = vehicles.find((vehicle) => vehicle.id === selectedVehicleId) ?? vehicles[0];

  const openAdd = () => {
    setMode('add');
    setDraft({
      name: '',
      model: '',
      battery: 80,
      range: 350,
      efficiency: 4.0,
      status: 'Ready to charge',
      lastCharge: 'Just now',
      chargingCurve: [18, 28, 41, 58, 72, 86, 96],
      chargingHistory: [],
      serviceHistory: [],
    });
    setIsEditorOpen(true);
  };

  const openEdit = () => {
    if (!selectedVehicle) return;
    setMode('edit');
    setDraft({ ...selectedVehicle, chargingCurve: [...selectedVehicle.chargingCurve] });
    setIsEditorOpen(true);
  };

  const handleSave = (event: React.FormEvent) => {
    event.preventDefault();
    if (!draft.name || !draft.model) return;

    if (mode === 'add') {
      const newVehicle: Vehicle = {
        id: Date.now(),
        ...draft,
      };
      setVehicles((current) => [newVehicle, ...current]);
      setSelectedVehicleId(newVehicle.id);
    } else if (selectedVehicle) {
      setVehicles((current) => current.map((vehicle) => (vehicle.id === selectedVehicle.id ? { ...vehicle, ...draft } : vehicle)));
    }

    setIsEditorOpen(false);
  };

  const handleDelete = () => {
    if (!selectedVehicle) return;
    const nextVehicles = vehicles.filter((vehicle) => vehicle.id !== selectedVehicle.id);
    setVehicles(nextVehicles);
    setSelectedVehicleId(nextVehicles[0]?.id ?? 0);
  };

  const chargePath = React.useMemo(() => buildPath(selectedVehicle.chargingCurve), [selectedVehicle]);

  return (
    <div className="min-h-screen bg-background px-4 py-6 text-foreground sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-6">
        <section className="rounded-[32px] border border-white/10 bg-background-elevated/70 p-6 shadow-[0_20px_80px_rgba(0,0,0,0.18)] backdrop-blur-xl sm:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold uppercase tracking-[0.28em] text-brand-300">Vehicle garage</p>
              <h1 className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-foreground sm:text-4xl">A premium command center for every vehicle in your fleet.</h1>
              <p className="mt-4 text-base leading-8 text-foreground-muted">
                Monitor battery health, track charging behavior, review service milestones, and keep every trip finely tuned.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button variant="secondary" onClick={openEdit}>
                <Pencil className="h-4 w-4" />
                Edit vehicle
              </Button>
              <Button onClick={openAdd}>
                <Plus className="h-4 w-4" />
                Add vehicle
              </Button>
            </div>
          </div>
        </section>

        <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
          <div className="space-y-4">
            {vehicles.map((vehicle) => {
              const active = vehicle.id === selectedVehicle.id;
              return (
                <button
                  key={vehicle.id}
                  type="button"
                  onClick={() => setSelectedVehicleId(vehicle.id)}
                  className={`w-full rounded-[28px] border p-5 text-left transition ${active ? 'border-brand-500/30 bg-brand-500/10 shadow-[0_16px_50px_rgba(52,168,140,0.12)]' : 'border-white/10 bg-background-elevated/60 hover:border-white/20 hover:bg-white/6'}`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-foreground">{vehicle.name}</p>
                      <p className="mt-1 text-sm text-foreground-muted">{vehicle.model}</p>
                    </div>
                    <span className="rounded-full border border-emerald-400/20 bg-emerald-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-emerald-300">
                      {vehicle.status}
                    </span>
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-background-subtle/80 px-3 py-2">
                      <BatteryFull className="h-4 w-4 text-brand-300" />
                      <span className="text-sm font-medium text-foreground">{vehicle.battery}% battery</span>
                    </div>
                    <div className="text-right">
                      <p className="text-xl font-semibold tracking-[-0.02em] text-foreground">{vehicle.range} mi</p>
                      <p className="text-xs uppercase tracking-[0.24em] text-foreground-soft">Estimated range</p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="space-y-6">
            <Card className="overflow-hidden border-brand-500/20 bg-background-elevated/80">
              <CardHeader className="flex flex-row items-start justify-between">
                <div>
                  <CardTitle>{selectedVehicle.name}</CardTitle>
                  <CardDescription>{selectedVehicle.model}</CardDescription>
                </div>
                <div className="flex gap-2">
                  <Button variant="secondary" size="sm" onClick={openEdit}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button variant="destructive" size="sm" onClick={handleDelete}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
                  <div className="rounded-[24px] border border-white/10 bg-background-subtle/80 p-5">
                    <div className="relative mx-auto flex h-32 w-32 items-center justify-center">
                      <svg viewBox="0 0 120 120" className="h-32 w-32 -rotate-90">
                        <circle cx="60" cy="60" r="46" stroke="rgba(255,255,255,0.12)" strokeWidth="10" fill="none" />
                        <circle cx="60" cy="60" r="46" stroke="url(#batteryGradient)" strokeWidth="10" strokeLinecap="round" fill="none" strokeDasharray={2 * Math.PI * 46} strokeDashoffset={(2 * Math.PI * 46) * (1 - selectedVehicle.battery / 100)} />
                        <defs>
                          <linearGradient id="batteryGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor="#34a88c" />
                            <stop offset="100%" stopColor="#2390ff" />
                          </linearGradient>
                        </defs>
                      </svg>
                      <div className="absolute text-center">
                        <p className="text-3xl font-semibold tracking-[-0.02em] text-foreground">{selectedVehicle.battery}%</p>
                        <p className="text-xs uppercase tracking-[0.24em] text-foreground-soft">state of charge</p>
                      </div>
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-[24px] border border-white/10 bg-background-subtle/80 p-4">
                      <div className="flex items-center gap-2 text-foreground-muted">
                        <Gauge className="h-4 w-4 text-brand-300" />
                        <span className="text-sm">Efficiency</span>
                      </div>
                      <p className="mt-3 text-2xl font-semibold text-foreground">{selectedVehicle.efficiency} mi/kWh</p>
                    </div>
                    <div className="rounded-[24px] border border-white/10 bg-background-subtle/80 p-4">
                      <div className="flex items-center gap-2 text-foreground-muted">
                        <Route className="h-4 w-4 text-electric-300" />
                        <span className="text-sm">Range</span>
                      </div>
                      <p className="mt-3 text-2xl font-semibold text-foreground">{selectedVehicle.range} mi</p>
                    </div>
                    <div className="rounded-[24px] border border-white/10 bg-background-subtle/80 p-4 sm:col-span-2">
                      <div className="flex items-center gap-2 text-foreground-muted">
                        <ShieldCheck className="h-4 w-4 text-emerald-300" />
                        <span className="text-sm">Health snapshot</span>
                      </div>
                      <p className="mt-3 text-sm leading-7 text-foreground-muted">
                        Battery conditioning is strong. The cooling loop and thermal management remain within premium operating thresholds.
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-white/10 bg-background-elevated/80">
              <CardHeader>
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <CardTitle>Charging curve</CardTitle>
                    <CardDescription>Real-time energy intake scaled for premium sessions.</CardDescription>
                  </div>
                  <div className="rounded-full border border-brand-500/20 bg-brand-500/10 px-3 py-1 text-sm font-semibold text-brand-300">
                    {selectedVehicle.lastCharge}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="rounded-[24px] border border-white/10 bg-background-subtle/70 p-4">
                  <svg viewBox="0 0 280 140" className="h-48 w-full">
                    <line x1="0" y1="120" x2="280" y2="120" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
                    <line x1="0" y1="80" x2="280" y2="80" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
                    <line x1="0" y1="40" x2="280" y2="40" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
                    <path d={chargePath} fill="none" stroke="#34a88c" strokeWidth="3" strokeLinecap="round" />
                    {selectedVehicle.chargingCurve.map((value, index) => {
                      const x = (index * 280) / (selectedVehicle.chargingCurve.length - 1);
                      const max = Math.max(...selectedVehicle.chargingCurve, 100);
                      const min = Math.min(...selectedVehicle.chargingCurve, 0);
                      const y = 120 - ((value - min) / (max - min || 1)) * 100;
                      return <circle key={`${value}-${index}`} cx={x} cy={y} r="4" fill="#2390ff" />;
                    })}
                  </svg>
                  <div className="mt-4 flex items-center justify-between text-sm text-foreground-muted">
                    <span>0m</span>
                    <span>15m</span>
                    <span>30m</span>
                    <span>45m</span>
                    <span>60m</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="grid gap-6 lg:grid-cols-2">
              <Card className="border-white/10 bg-background-elevated/80">
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <Zap className="h-4 w-4 text-brand-300" />
                    <CardTitle>Charging history</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  {selectedVehicle.chargingHistory.map((entry) => (
                    <div key={entry.label} className="rounded-[20px] border border-white/10 bg-background-subtle/80 p-4">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="text-sm font-semibold text-foreground">{entry.label}</p>
                          <p className="mt-1 text-sm text-foreground-muted">{entry.detail}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-semibold text-foreground">{entry.value}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card className="border-white/10 bg-background-elevated/80">
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <Wrench className="h-4 w-4 text-electric-300" />
                    <CardTitle>Service history</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  {selectedVehicle.serviceHistory.map((entry) => (
                    <div key={entry.label} className="rounded-[20px] border border-white/10 bg-background-subtle/80 p-4">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="text-sm font-semibold text-foreground">{entry.label}</p>
                          <p className="mt-1 text-sm text-foreground-muted">{entry.detail}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-semibold text-foreground">{entry.value}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>

      {isEditorOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4 py-6">
          <div className="w-full max-w-2xl rounded-[32px] border border-white/10 bg-background-elevated/95 p-6 shadow-[0_24px_100px_rgba(0,0,0,0.3)] backdrop-blur-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.28em] text-brand-300">{mode === 'add' ? 'Add vehicle' : 'Edit vehicle'}</p>
                <h2 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-foreground">{mode === 'add' ? 'Store a new vehicle in your garage.' : 'Refine your vehicle details.'}</h2>
              </div>
              <Button variant="ghost" onClick={() => setIsEditorOpen(false)}>
                Close
              </Button>
            </div>

            <form onSubmit={handleSave} className="mt-6 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-foreground">Vehicle name</label>
                <Input value={draft.name} onChange={(event) => setDraft((current) => ({ ...current, name: event.target.value }))} />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-foreground">Model</label>
                <Input value={draft.model} onChange={(event) => setDraft((current) => ({ ...current, model: event.target.value }))} />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-foreground">Battery (%)</label>
                <Input type="number" value={draft.battery} onChange={(event) => setDraft((current) => ({ ...current, battery: Number(event.target.value) }))} />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-foreground">Estimated range (mi)</label>
                <Input type="number" value={draft.range} onChange={(event) => setDraft((current) => ({ ...current, range: Number(event.target.value) }))} />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-foreground">Efficiency (mi/kWh)</label>
                <Input type="number" value={draft.efficiency} onChange={(event) => setDraft((current) => ({ ...current, efficiency: Number(event.target.value) }))} />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-foreground">Status</label>
                <Input value={draft.status} onChange={(event) => setDraft((current) => ({ ...current, status: event.target.value }))} />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-medium text-foreground">Last charge</label>
                <Input value={draft.lastCharge} onChange={(event) => setDraft((current) => ({ ...current, lastCharge: event.target.value }))} />
              </div>
              <div className="sm:col-span-2 flex flex-wrap justify-end gap-3 pt-2">
                <Button type="button" variant="secondary" onClick={() => setIsEditorOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">
                  <BatteryCharging className="h-4 w-4" />
                  {mode === 'add' ? 'Save vehicle' : 'Update vehicle'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
