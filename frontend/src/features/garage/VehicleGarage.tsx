import * as React from 'react';
import {
  BatteryCharging,
  BatteryFull,
  Gauge,
  Plus,
  Pencil,
  Route,
  Trash2,
  Wrench,
  Zap,
  Search,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useVehiclesList, useCreateVehicleMutation, useDeleteVehicleMutation, useUpdateVehicle } from '@/hooks/useVehicles';

type VehicleCategory = 'CARS' | 'TWO_WHEELERS' | 'COMMERCIAL' | 'THREE_WHEELERS';

type Vehicle = {
  id: number;
  name: string;
  model: string;
  category: VehicleCategory;
  batteryKwh: number;
  rangeKm: number;
  efficiency: number; // km/kWh
  connector: string;
  chargingSpeedKw: number;
  status: string;
  lastCharge: string;
  battery: number; // Current SoC percentage (e.g. 85)
  chargingCurve: number[];
  chargingHistory: Array<{ label: string; value: string; detail: string }>;
  serviceHistory: Array<{ label: string; value: string; detail: string }>;
};

type DraftVehicle = Omit<Vehicle, 'id' | 'chargingCurve' | 'chargingHistory' | 'serviceHistory'> & {
  chargingCurve: number[];
  chargingHistory: Array<{ label: string; value: string; detail: string }>;
  serviceHistory: Array<{ label: string; value: string; detail: string }>;
};

function buildPath(values: number[]) {
  const width = 280;
  const height = 140;
  const max = Math.max(...values, 10);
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

// Inline premium vector illustrations representing different Indian EV chassis profiles
function VehicleIllustration({ category }: { category: VehicleCategory }) {
  if (category === 'TWO_WHEELERS') {
    // 2-wheeler vector scooter outline
    return (
      <svg viewBox="0 0 240 120" className="w-full h-28 text-brand-400 fill-none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <defs>
          <linearGradient id="scooterGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1085eb" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#34a88c" stopOpacity="0.1" />
          </linearGradient>
        </defs>
        {/* Wheels */}
        <circle cx="45" cy="90" r="20" className="stroke-dark-500 fill-dark-900/50" />
        <circle cx="45" cy="90" r="8" className="stroke-dark-700 fill-none" />
        <circle cx="195" cy="90" r="20" className="stroke-dark-500 fill-dark-900/50" />
        <circle cx="195" cy="90" r="8" className="stroke-dark-700 fill-none" />
        
        {/* Scooter Body & Chassis */}
        <path d="M 45 90 L 85 90 L 105 60 L 145 60 L 165 90 L 195 90" className="stroke-dark-400" />
        <path d="M 70 90 L 85 45 L 140 40 L 155 90 Z" fill="url(#scooterGrad)" className="stroke-brand-500" />
        
        {/* Handlebars */}
        <path d="M 85 45 L 90 20 L 75 15 M 90 20 L 100 22" className="stroke-brand-400" />
        
        {/* Seat / Battery highlighted region */}
        <rect x="100" y="45" width="35" height="15" rx="4" className="stroke-electric-400 fill-electric-500/20" />
        {/* Battery energy flow path indicator */}
        <path d="M 110 52 L 125 52" className="stroke-brand-300 animate-pulse" strokeWidth="2" />
        
        {/* Connective chassis detailing */}
        <path d="M 165 90 L 180 50 L 195 90" className="stroke-dark-500" strokeWidth="1.5" />
      </svg>
    );
  } else if (category === 'COMMERCIAL' || category === 'THREE_WHEELERS') {
    // Commercial cargo truck chassis outline
    return (
      <svg viewBox="0 0 240 120" className="w-full h-28 text-brand-400 fill-none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <defs>
          <linearGradient id="truckGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#34a88c" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#1085eb" stopOpacity="0.1" />
          </linearGradient>
        </defs>
        {/* Wheels */}
        <circle cx="55" cy="95" r="18" className="stroke-dark-500 fill-dark-900/50" />
        <circle cx="185" cy="95" r="18" className="stroke-dark-500 fill-dark-900/50" />
        
        {/* Truck Cabin */}
        <path d="M 20 95 L 35 95 L 35 60 L 60 60 L 75 80 L 75 95 L 90 95" className="stroke-brand-400" />
        <path d="M 35 60 L 65 60 L 72 75 L 35 75 Z" fill="url(#truckGrad)" className="stroke-brand-500" />
        
        {/* Cargo Container Box */}
        <rect x="85" y="35" width="135" height="60" rx="6" className="stroke-dark-400 fill-dark-950/40" />
        {/* Large Battery Pack below chassis */}
        <rect x="100" y="85" width="65" height="12" rx="3" className="stroke-electric-400 fill-electric-500/20" />
        <path d="M 115 91 L 150 91" className="stroke-brand-300 animate-pulse" strokeWidth="2" />
        
        {/* Connecting Lines */}
        <line x1="75" y1="95" x2="85" y2="95" className="stroke-dark-500" />
      </svg>
    );
  } else {
    // Passenger Car chassis silhouette
    return (
      <svg viewBox="0 0 240 120" className="w-full h-28 text-brand-400 fill-none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <defs>
          <linearGradient id="carGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#34a88c" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#1085eb" stopOpacity="0.1" />
          </linearGradient>
        </defs>
        {/* Wheels */}
        <circle cx="55" cy="90" r="18" className="stroke-dark-500 fill-dark-900/50" />
        <circle cx="55" cy="90" r="6" className="stroke-dark-700" />
        <circle cx="185" cy="90" r="18" className="stroke-dark-500 fill-dark-900/50" />
        <circle cx="185" cy="90" r="6" className="stroke-dark-700" />
        
        {/* Car Aerodynamic Body */}
        <path d="M 20 90 L 35 90 C 35 75, 45 72, 55 72 C 65 72, 75 75, 75 90 L 165 90 C 165 75, 175 72, 185 72 C 195 72, 205 75, 205 90 L 225 90 L 220 70 L 195 65 L 140 38 L 85 38 L 45 68 L 20 75 Z" fill="url(#carGrad)" className="stroke-brand-500" />
        
        {/* Windows */}
        <path d="M 90 44 L 135 44 L 165 65 L 90 65 Z" className="stroke-brand-400 fill-none opacity-80" />
        <path d="M 138 44 L 180 62 L 170 65 L 138 65 Z" className="stroke-electric-400 fill-none opacity-80" />
        
        {/* Battery Chassis Highlight */}
        <rect x="75" y="80" width="90" height="8" rx="2" className="stroke-electric-400 fill-electric-500/20" />
        <path d="M 90 84 L 150 84" className="stroke-brand-300 animate-pulse" strokeWidth="2" />
      </svg>
    );
  }
}

export default function VehicleGarage() {
  const [selectedVehicleId, setSelectedVehicleId] = React.useState<number | string>('');

  const { data: dbVehicles } = useVehiclesList();
  const createVehicleMutation = useCreateVehicleMutation();
  const deleteVehicleMutation = useDeleteVehicleMutation();
  const updateVehicleMutation = useUpdateVehicle(typeof selectedVehicleId === 'string' ? selectedVehicleId : '');

  const vehicles = React.useMemo(() => {
    if (!dbVehicles) return [];
    return dbVehicles.map((dbV: any) => ({
      id: dbV.id,
      name: `${dbV.make} ${dbV.model}`,
      model: dbV.model,
      make: dbV.make,
      year: dbV.year,
      category: 'CARS' as const,
      batteryKwh: Number(dbV.battery_capacity_kwh),
      rangeKm: Math.round(Number(dbV.battery_capacity_kwh) * 7.5),
      efficiency: 7.5,
      connector: dbV.connector_type,
      chargingSpeedKw: Number(dbV.max_charge_power_kw),
      status: 'Active Telemetry',
      lastCharge: 'Just now',
      battery: 90,
      chargingCurve: [10, 25, 45, 50, 45, 20, 10],
      chargingHistory: [
        { label: 'Active top-up', value: '15.2 kWh', detail: `Fast Charge • ${dbV.connector_type}` }
      ],
      serviceHistory: [
        { label: 'Connected Telemetry Sync', value: 'Active', detail: `Registered VIN: ${dbV.vin || 'N/A'}` }
      ]
    }));
  }, [dbVehicles]);

  React.useEffect(() => {
    if (vehicles.length > 0 && !selectedVehicleId) {
      setSelectedVehicleId(vehicles[0].id);
    }
  }, [vehicles, selectedVehicleId]);

  const [isEditorOpen, setIsEditorOpen] = React.useState(false);
  const [mode, setMode] = React.useState<'add' | 'edit'>('add');
  
  // Categorization & Filtering States
  const [selectedTab, setSelectedTab] = React.useState<'ALL' | 'CARS' | 'TWO_WHEELERS' | 'COMMERCIAL_3W'>('ALL');
  const [searchQuery, setSearchQuery] = React.useState('');

  const [draft, setDraft] = React.useState<DraftVehicle>({
    name: '',
    model: '',
    category: 'CARS',
    batteryKwh: 40.5,
    rangeKm: 465,
    efficiency: 7.4,
    connector: 'CCS2 (DC Fast)',
    chargingSpeedKw: 50,
    status: 'Ready to charge',
    lastCharge: 'Just now',
    battery: 85,
    chargingCurve: [15, 25, 45, 50, 48, 35, 18],
    chargingHistory: [],
    serviceHistory: [],
  });

  const selectedVehicle = vehicles.find((vehicle) => vehicle.id === selectedVehicleId) ?? vehicles[0];

  // Filtering list logic
  const filteredVehicles = React.useMemo(() => {
    return vehicles.filter((v) => {
      const matchesSearch = v.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            v.model.toLowerCase().includes(searchQuery.toLowerCase());
      
      if (selectedTab === 'ALL') return matchesSearch;
      if (selectedTab === 'CARS') return v.category === 'CARS' && matchesSearch;
      if (selectedTab === 'TWO_WHEELERS') return v.category === 'TWO_WHEELERS' && matchesSearch;
      if (selectedTab === 'COMMERCIAL_3W') {
        return (v.category === 'COMMERCIAL' || v.category === 'THREE_WHEELERS') && matchesSearch;
      }
      return matchesSearch;
    });
  }, [vehicles, selectedTab, searchQuery]);

  const openAdd = () => {
    setMode('add');
    setDraft({
      name: '',
      model: '',
      category: 'CARS',
      batteryKwh: 40,
      rangeKm: 400,
      efficiency: 7.0,
      connector: 'CCS2 (DC Fast)',
      chargingSpeedKw: 50,
      status: 'Ready to charge',
      lastCharge: 'Just now',
      battery: 80,
      chargingCurve: [15, 25, 40, 50, 45, 30, 15],
      chargingHistory: [],
      serviceHistory: [],
    });
    setIsEditorOpen(true);
  };

  const openEdit = () => {
    if (!selectedVehicle) return;
    setMode('edit');
    setDraft({
      name: selectedVehicle.name,
      model: selectedVehicle.model,
      category: selectedVehicle.category,
      batteryKwh: selectedVehicle.batteryKwh,
      rangeKm: selectedVehicle.rangeKm,
      efficiency: selectedVehicle.efficiency,
      connector: selectedVehicle.connector,
      chargingSpeedKw: selectedVehicle.chargingSpeedKw,
      status: selectedVehicle.status,
      lastCharge: selectedVehicle.lastCharge,
      battery: selectedVehicle.battery,
      chargingCurve: selectedVehicle.chargingCurve,
      chargingHistory: selectedVehicle.chargingHistory,
      serviceHistory: selectedVehicle.serviceHistory,
    });
    setIsEditorOpen(true);
  };

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!draft.name || !draft.model) return;

    if (mode === 'add') {
      try {
        const created = await createVehicleMutation.mutateAsync({
          make: draft.model.split(' ')[0] || 'Generic',
          model: draft.model || 'EV',
          year: 2026,
          battery_capacity_kwh: draft.batteryKwh,
          max_charge_power_kw: draft.chargingSpeedKw,
          connector_type: draft.connector,
          vin: 'VOLTERA' + Math.random().toString(36).substring(2, 14).toUpperCase(),
          license_plate: 'KA-03-EV-' + Math.floor(1000 + Math.random() * 9000),
        });
        setSelectedVehicleId(created.id);
      } catch (err) {
        console.error('Failed to create vehicle in backend', err);
      }
    } else if (selectedVehicle) {
      try {
        await updateVehicleMutation.mutateAsync({
          make: draft.model.split(' ')[0] || 'Generic',
          model: draft.model || 'EV',
          battery_capacity_kwh: draft.batteryKwh,
          max_charge_power_kw: draft.chargingSpeedKw,
          connector_type: draft.connector,
        });
      } catch (err) {
        console.error('Failed to update vehicle in backend', err);
      }
    }

    setIsEditorOpen(false);
  };

  const handleDelete = async () => {
    if (!selectedVehicle) return;
    const vehicleId = selectedVehicle.id;

    try {
      await deleteVehicleMutation.mutateAsync(vehicleId.toString());
    } catch (err) {
      console.error('Failed to delete vehicle in backend', err);
    }

    const nextVehicles = vehicles.filter((vehicle) => vehicle.id !== vehicleId);
    setSelectedVehicleId(nextVehicles[0]?.id ?? '');
  };

  const chargePath = React.useMemo(() => {
    return selectedVehicle ? buildPath(selectedVehicle.chargingCurve) : '';
  }, [selectedVehicle]);

  return (
    <div className="space-y-6">
      {/* Premium Hero Banner */}
      <section className="rounded-[32px] border border-white/10 bg-background-elevated/70 p-6 shadow-[0_20px_80px_rgba(0,0,0,0.18)] backdrop-blur-xl sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.28em] text-brand-300">Fleet Operations</p>
            <h1 className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-foreground sm:text-4xl">
              Indian EV Garage Command
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-foreground-muted">
              Configure battery capacity profiles, manage active diagnostic telemetry, and log charging stats for cars, two-wheelers, and commercial cargo fleets.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button variant="secondary" onClick={openEdit} className="text-xs">
              <Pencil className="h-4 w-4" />
              Edit Profile
            </Button>
            <Button onClick={openAdd} className="text-xs">
              <Plus className="h-4 w-4" />
              Add EV
            </Button>
          </div>
        </div>
      </section>

      {/* Main Workspace split */}
      {vehicles.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-8 text-center rounded-[32px] border border-white/10 bg-background-elevated/70 min-h-[350px]">
          <div className="h-16 w-16 rounded-full bg-brand-500/10 text-brand-300 border border-brand-500/15 flex items-center justify-center mb-6">
            <Car className="h-8 w-8" />
          </div>
          <h2 className="text-lg font-bold text-white">Your Fleet Garage is empty</h2>
          <p className="mt-2 text-xs text-foreground-muted max-w-sm leading-relaxed">
            Register your EV model to unlock active telemetry sync, charging efficiency curves, and smart route optimization.
          </p>
          <Button
            onClick={() => {
              setMode('add');
              setIsEditorOpen(true);
            }}
            className="mt-6 gap-2 rounded-2xl bg-brand-500 font-bold text-dark-950 hover:bg-brand-400 px-6 py-2 text-xs"
          >
            <Plus className="h-4 w-4" /> Add Your First Vehicle
          </Button>
        </div>
      ) : (
        <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
          {/* Left Side: Filtering controls and List */}
          <div className="space-y-4">
            <div className="flex flex-col gap-3 rounded-[24px] border border-white/10 bg-background-elevated/60 p-4">
            {/* Search Input */}
            <div className="relative">
              <Search className="absolute left-3.5 top-3 h-4 w-4 text-foreground-soft" />
              <Input
                placeholder="Search by name or model..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 h-10 text-xs bg-dark-950/50 border-white/5"
              />
            </div>

            {/* Filtering category tabs */}
            <div className="grid grid-cols-4 gap-1 bg-dark-950/80 p-1 rounded-xl border border-white/5">
              {([
                { id: 'ALL', label: 'All' },
                { id: 'CARS', label: 'Cars' },
                { id: 'TWO_WHEELERS', label: '2W' },
                { id: 'COMMERCIAL_3W', label: 'Com & 3W' },
              ] as const).map((tab) => {
                const isTabActive = selectedTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setSelectedTab(tab.id)}
                    className={`py-1.5 text-[10px] font-bold rounded-lg transition-all ${
                      isTabActive
                        ? 'bg-brand-500 text-dark-950 shadow-md'
                        : 'text-foreground-muted hover:bg-white/5 hover:text-foreground'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
          {/* List display */}
          <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
            {filteredVehicles.length === 0 ? (
              <div className="text-center py-12 rounded-[24px] border border-dashed border-white/10 text-foreground-soft text-xs">
                No vehicles matching the filters.
              </div>
            ) : (
              filteredVehicles.map((vehicle) => {
                const active = vehicle.id === selectedVehicle.id;
                return (
                  <button
                    key={vehicle.id}
                    type="button"
                    onClick={() => setSelectedVehicleId(vehicle.id)}
                    className={`w-full rounded-[24px] border p-4.5 text-left transition ${
                      active
                        ? 'border-brand-500/30 bg-brand-500/10 shadow-[0_16px_50px_rgba(52,168,140,0.12)]'
                        : 'border-white/10 bg-background-elevated/60 hover:border-white/20 hover:bg-white/6'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-bold text-foreground">{vehicle.name}</p>
                          <Badge variant="muted" className="text-[9px] py-0 px-2 leading-none scale-90 border-white/15 bg-white/5">
                            {vehicle.category.replace('_', ' ')}
                          </Badge>
                        </div>
                        <p className="mt-0.5 text-xs text-foreground-muted">{vehicle.model}</p>
                      </div>
                      <span className="rounded-full border border-brand-500/20 bg-brand-500/10 px-2.5 py-0.5 text-[9px] font-mono font-semibold uppercase tracking-wider text-brand-300">
                        {vehicle.status}
                      </span>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-background-subtle/80 px-2.5 py-1 text-xs">
                        <BatteryFull className="h-3.5 w-3.5 text-brand-300" />
                        <span className="font-mono text-[11px] font-semibold text-foreground">{vehicle.battery}% SoC</span>
                      </div>
                      <div className="text-right">
                        <p className="text-base font-bold tracking-tight text-foreground font-mono">{vehicle.rangeKm} km</p>
                        <p className="text-[9px] uppercase tracking-[0.24em] text-foreground-soft font-bold">Estimated Range</p>
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right Side: Active Premium vehicle card */}
        <div className="space-y-6">
          {selectedVehicle ? (
            <div className="space-y-6">
              {/* Premium Card Diagnostics */}
              <Card className="overflow-hidden border-brand-500/20 bg-background-elevated/80 shadow-xl">
                <CardHeader className="flex flex-row items-start justify-between pb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <CardTitle className="text-xl font-bold">{selectedVehicle.name}</CardTitle>
                      <Badge variant="muted" className="border-brand-500/20 bg-brand-500/10 text-brand-300 text-[10px]">
                        {selectedVehicle.category.replace('_', ' ')}
                      </Badge>
                    </div>
                    <CardDescription className="text-xs">{selectedVehicle.model}</CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="secondary" size="sm" onClick={openEdit} className="h-8 w-8 p-0 rounded-xl">
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    <Button variant="destructive" size="sm" onClick={handleDelete} className="h-8 w-8 p-0 rounded-xl">
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Premium Illustration box */}
                  <div className="rounded-3xl border border-white/5 bg-dark-950/40 p-4 flex items-center justify-center relative overflow-hidden">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(16,133,235,0.06),_transparent_60%)] animate-pulse" />
                    <div className="relative z-10 w-full max-w-[280px] mx-auto py-2">
                      <VehicleIllustration category={selectedVehicle.category} />
                    </div>
                  </div>

                  <div className="grid gap-4 lg:grid-cols-[0.90fr_1.10fr]">
                    {/* SOC progress circle */}
                    <div className="rounded-[24px] border border-white/10 bg-background-subtle/80 p-5 flex flex-col items-center justify-center">
                      <div className="relative mx-auto flex h-28 w-28 items-center justify-center">
                        <svg viewBox="0 0 120 120" className="h-28 w-28 -rotate-90">
                          <circle cx="60" cy="60" r="46" stroke="rgba(255,255,255,0.08)" strokeWidth="8" fill="none" />
                          <circle
                            cx="60"
                            cy="60"
                            r="46"
                            stroke="url(#batteryGradient)"
                            strokeWidth="8"
                            strokeLinecap="round"
                            fill="none"
                            strokeDasharray={2 * Math.PI * 46}
                            strokeDashoffset={(2 * Math.PI * 46) * (1 - selectedVehicle.battery / 100)}
                          />
                          {(selectedVehicle.status.toLowerCase().includes('telemetry') || selectedVehicle.status.toLowerCase().includes('charge') || selectedVehicle.status.toLowerCase().includes('ride')) && (
                            <circle
                              cx="60"
                              cy="60"
                              r="46"
                              stroke="#ffffff"
                              strokeWidth="2"
                              strokeLinecap="round"
                              fill="none"
                              opacity="0.5"
                              strokeDasharray={2 * Math.PI * 46}
                              strokeDashoffset={(2 * Math.PI * 46) * (1 - selectedVehicle.battery / 100)}
                              className="animate-dashFlow"
                            />
                          )}
                          <defs>
                            <linearGradient id="batteryGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                              <stop offset="0%" stopColor="#34a88c" />
                              <stop offset="100%" stopColor="#1085eb" />
                            </linearGradient>
                          </defs>
                        </svg>
                        <div className="absolute text-center">
                          <p className="text-2xl font-bold tracking-tight text-white font-mono">{selectedVehicle.battery}%</p>
                          <p className="text-[9px] uppercase tracking-wider text-foreground-soft font-bold">Charge</p>
                        </div>
                      </div>
                    </div>

                    {/* Stats Grid */}
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="rounded-2xl border border-white/10 bg-background-subtle/80 p-3.5">
                        <div className="flex items-center gap-1.5 text-foreground-muted">
                          <Gauge className="h-3.5 w-3.5 text-brand-300 shrink-0" />
                          <span className="text-xs">Efficiency</span>
                        </div>
                        <p className="mt-2 text-base font-bold text-white font-mono">{selectedVehicle.efficiency} km/kWh</p>
                      </div>
                      <div className="rounded-2xl border border-white/10 bg-background-subtle/80 p-3.5">
                        <div className="flex items-center gap-1.5 text-foreground-muted">
                          <Route className="h-3.5 w-3.5 text-electric-300 shrink-0" />
                          <span className="text-xs">Pack Size</span>
                        </div>
                        <p className="mt-2 text-base font-bold text-white font-mono">{selectedVehicle.batteryKwh} kWh</p>
                      </div>
                      <div className="rounded-2xl border border-white/10 bg-background-subtle/80 p-3.5 sm:col-span-2">
                        <div className="flex items-center justify-between text-xs text-foreground-soft font-semibold">
                          <span className="flex items-center gap-1.5 text-foreground-muted">
                            <Zap className="h-3.5 w-3.5 text-brand-300 shrink-0" /> Connector Port:
                          </span>
                          <span className="font-mono text-white font-bold">{selectedVehicle.connector}</span>
                        </div>
                        <div className="mt-2.5 flex items-center justify-between text-xs text-foreground-soft font-semibold">
                          <span className="flex items-center gap-1.5 text-foreground-muted">
                            <BatteryCharging className="h-3.5 w-3.5 text-electric-300 shrink-0" /> Peak Speed:
                          </span>
                          <span className="font-mono text-white font-bold">{selectedVehicle.chargingSpeedKw} kW Max</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Charging Curve card */}
              <Card className="border-white/10 bg-background-elevated/80 shadow-xl">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <CardTitle className="text-base font-bold">Chassis Charging Curve</CardTitle>
                      <CardDescription className="text-xs">Intake rate scaled across battery percentages (SoC)</CardDescription>
                    </div>
                    <Badge variant="muted" className="font-mono text-[10px] bg-brand-500/10 text-brand-300 border-brand-500/20">
                      {selectedVehicle.lastCharge}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="rounded-3xl border border-white/10 bg-background-subtle/70 p-4">
                    <div className="h-32 w-full">
                      <svg viewBox="0 0 280 140" className="h-full w-full overflow-visible">
                        <line x1="0" y1="120" x2="280" y2="120" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
                        <line x1="0" y1="80" x2="280" y2="80" stroke="rgba(255,255,255,0.04)" strokeWidth="1" />
                        <line x1="0" y1="40" x2="280" y2="40" stroke="rgba(255,255,255,0.04)" strokeWidth="1" />
                        <path d={chargePath} fill="none" stroke="#34a88c" strokeWidth="2.5" strokeLinecap="round" />
                        {selectedVehicle.chargingCurve.map((value, index) => {
                          const x = (index * 280) / (selectedVehicle.chargingCurve.length - 1);
                          const max = Math.max(...selectedVehicle.chargingCurve, 10);
                          const min = Math.min(...selectedVehicle.chargingCurve, 0);
                          const y = 120 - ((value - min) / (max - min || 1)) * 100;
                          return (
                            <g key={`${value}-${index}`}>
                              <circle cx={x} cy={y} r="3" fill="#1085eb" />
                              <text x={x} y={y - 6} textAnchor="middle" fill="#7fc4fc" fontSize="8" fontFamily="monospace">
                                {value}kW
                              </text>
                            </g>
                          );
                        })}
                      </svg>
                    </div>
                    <div className="mt-3 flex items-center justify-between text-[10px] font-mono text-foreground-soft font-semibold">
                      <span>10% SoC</span>
                      <span>30%</span>
                      <span>50%</span>
                      <span>70%</span>
                      <span>90% SoC</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* History & Service timelines */}
              <div className="grid gap-6 lg:grid-cols-2">
                <Card className="border-white/10 bg-background-elevated/80">
                  <CardHeader className="pb-3">
                    <div className="flex items-center gap-2">
                      <Zap className="h-4 w-4 text-brand-300" />
                      <CardTitle className="text-sm font-bold">Charge Log</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3.5">
                    {selectedVehicle.chargingHistory.length === 0 ? (
                      <p className="text-center py-6 text-xs text-foreground-soft">No logs recorded.</p>
                    ) : (
                      selectedVehicle.chargingHistory.map((entry, idx) => (
                        <div key={idx} className="rounded-2xl border border-white/10 bg-background-subtle/85 p-3.5">
                          <div className="flex items-center justify-between gap-3 text-xs">
                            <div>
                              <p className="font-bold text-white">{entry.label}</p>
                              <p className="mt-0.5 text-foreground-soft">{entry.detail}</p>
                            </div>
                            <p className="font-bold text-brand-300 font-mono">{entry.value}</p>
                          </div>
                        </div>
                      ))
                    )}
                  </CardContent>
                </Card>

                <Card className="border-white/10 bg-background-elevated/80">
                  <CardHeader className="pb-3">
                    <div className="flex items-center gap-2">
                      <Wrench className="h-4 w-4 text-electric-300" />
                      <CardTitle className="text-sm font-bold">Service Log</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3.5">
                    {selectedVehicle.serviceHistory.length === 0 ? (
                      <p className="text-center py-6 text-xs text-foreground-soft">No records mapped.</p>
                    ) : (
                      selectedVehicle.serviceHistory.map((entry, idx) => (
                        <div key={idx} className="rounded-2xl border border-white/10 bg-background-subtle/85 p-3.5">
                          <div className="flex items-center justify-between gap-3 text-xs">
                            <div>
                              <p className="font-bold text-white">{entry.label}</p>
                              <p className="mt-0.5 text-foreground-soft">{entry.detail}</p>
                            </div>
                            <p className="font-bold text-electric-300 font-mono text-right shrink-0">{entry.value}</p>
                          </div>
                        </div>
                      ))
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          ) : null}
        </div>
      )}

      {/* Editor Modal */}
      {isEditorOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4 py-6">
          <div className="w-full max-w-2xl rounded-[32px] border border-white/10 bg-background-elevated/95 p-6 shadow-[0_24px_100px_rgba(0,0,0,0.3)] backdrop-blur-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-brand-300">
                  {mode === 'add' ? 'New EV Registration' : 'Edit Diagnostic Specifications'}
                </p>
                <h2 className="mt-2 text-xl font-bold tracking-tight text-white">
                  {mode === 'add' ? 'Register vehicle in your garage.' : 'Calibrate charging telemetry parameters.'}
                </h2>
              </div>
              <Button variant="ghost" onClick={() => setIsEditorOpen(false)} className="rounded-xl h-8 text-xs">
                Cancel
              </Button>
            </div>

            <form onSubmit={handleSave} className="mt-6 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-foreground-soft">Vehicle Name</label>
                <Input value={draft.name} onChange={(event) => setDraft((current) => ({ ...current, name: event.target.value }))} className="h-10 text-xs rounded-xl" />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-foreground-soft">Model</label>
                <Input value={draft.model} onChange={(event) => setDraft((current) => ({ ...current, model: event.target.value }))} className="h-10 text-xs rounded-xl" />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-foreground-soft">Category</label>
                <select
                  value={draft.category}
                  onChange={(event) => setDraft((current) => ({ ...current, category: event.target.value as VehicleCategory }))}
                  className="w-full rounded-xl border border-white/10 bg-dark-950 px-4 py-2 text-xs text-white focus:border-brand-500 focus:outline-none h-10"
                >
                  <option value="CARS">Cars</option>
                  <option value="TWO_WHEELERS">Two Wheelers</option>
                  <option value="COMMERCIAL">Commercial Cargo</option>
                  <option value="THREE_WHEELERS">Three Wheelers</option>
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-foreground-soft">Battery Size (kWh)</label>
                <Input type="number" value={draft.batteryKwh} onChange={(event) => setDraft((current) => ({ ...current, batteryKwh: Number(event.target.value) }))} className="h-10 text-xs rounded-xl" />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-foreground-soft">Estimated range (km)</label>
                <Input type="number" value={draft.rangeKm} onChange={(event) => setDraft((current) => ({ ...current, rangeKm: Number(event.target.value) }))} className="h-10 text-xs rounded-xl" />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-foreground-soft">Efficiency (km/kWh)</label>
                <Input type="number" step="0.1" value={draft.efficiency} onChange={(event) => setDraft((current) => ({ ...current, efficiency: Number(event.target.value) }))} className="h-10 text-xs rounded-xl" />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-foreground-soft">Connector Standard</label>
                <Input value={draft.connector} onChange={(event) => setDraft((current) => ({ ...current, connector: event.target.value }))} className="h-10 text-xs rounded-xl" />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-foreground-soft">Peak Charging Speed (kW)</label>
                <Input type="number" value={draft.chargingSpeedKw} onChange={(event) => setDraft((current) => ({ ...current, chargingSpeedKw: Number(event.target.value) }))} className="h-10 text-xs rounded-xl" />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-foreground-soft">Current SoC (%)</label>
                <Input type="number" min="0" max="100" value={draft.battery} onChange={(event) => setDraft((current) => ({ ...current, battery: Number(event.target.value) }))} className="h-10 text-xs rounded-xl" />
              </div>
              
              <div className="sm:col-span-2 flex flex-wrap justify-end gap-3 pt-3 border-t border-white/5 mt-4">
                <Button type="button" variant="secondary" onClick={() => setIsEditorOpen(false)} className="rounded-xl text-xs h-9">
                  Cancel
                </Button>
                <Button type="submit" className="rounded-xl text-xs h-9">
                  <BatteryCharging className="h-4 w-4" />
                  {mode === 'add' ? 'Register EV' : 'Update Telemetry'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
