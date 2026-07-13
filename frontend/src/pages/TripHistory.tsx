/**
 * TripHistory / AI Voyage Planner — Voltera
 * Route: /trips
 * Stitch source: "Trip History — Voltera" & "Smart Trip Planner — Voltera"
 *
 * Merges premium Voltera Trip History logs with the interactive AI Voyage Planner simulation.
 */

import * as React from 'react';
import {
  Route as RouteIcon, MapPin, Clock, Zap, TrendingDown,
  ChevronRight, Filter, Compass, Car, Sparkles, Activity, Loader2
} from 'lucide-react';
import { useVehicles } from '@/hooks/useVehicles';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import L from 'leaflet';

// Leaflet customized icons
const createPlazaIcon = (networkName: string) => {
  let color = 'bg-brand-500';
  if (networkName.includes('Zeon')) color = 'bg-emerald-500';
  else if (networkName.includes('Jio-bp')) color = 'bg-cyan-500';
  else if (networkName.includes('Tata')) color = 'bg-blue-500';
  else if (networkName.includes('Statiq')) color = 'bg-violet-500';
  else if (networkName.includes('ChargeZone')) color = 'bg-orange-500';

  return L.divIcon({
    html: `<div class="relative flex items-center justify-center w-8 h-8">
             <span class="absolute inline-flex w-full h-full rounded-full opacity-35 ${color} animate-ping"></span>
             <span class="relative inline-flex rounded-full h-4 w-4 border-2 border-dark-950 shadow-md ${color}"></span>
           </div>`,
    className: 'custom-leaflet-icon',
    iconSize: [32, 32],
    iconAnchor: [16, 16],
  });
};

const createTerminalIcon = (colorClass: string) => {
  return L.divIcon({
    html: `<div class="relative flex items-center justify-center w-7 h-7 rounded-full border border-white text-xs shadow-md ${colorClass} text-white font-bold">
             📍
           </div>`,
    className: 'custom-terminal-icon',
    iconSize: [28, 28],
    iconAnchor: [14, 14],
  });
};

const createAmenityIcon = (char: string, colorClass: string) => {
  return L.divIcon({
    html: `<div class="flex items-center justify-center w-7 h-7 rounded-full border border-white/25 text-xs shadow-lg ${colorClass}">
             <span>${char}</span>
           </div>`,
    className: 'custom-amenity-icon',
    iconSize: [28, 28],
    iconAnchor: [14, 14],
  });
};

// Route profiles from TripPlanner database
interface AmenityPoint {
  name: string;
  distanceMarker: number;
  type: 'food' | 'washroom' | 'hotel' | 'hospital' | 'police';
  icon: string;
  colorClass: string;
  rating?: number;
  details: string;
  lat: number;
  lng: number;
}

interface RouteProfile {
  start: string;
  end: string;
  distanceKm: number;
  highway: string;
  mapCenter: [number, number];
  mapZoom: number;
  coords: [number, number][];
  altitudeData: number[];
  stops: Array<{
    name: string;
    distanceMarker: number;
    network: string;
    connector: string;
    speedKw: number;
    pricing: number;
    queueStatus: string;
    queueLength: number;
    avgWaitTimeMin: number;
    amenities: string[];
    lat: number;
    lng: number;
  }>;
  amenities: AmenityPoint[];
}

const ROUTES_PROFILES: RouteProfile[] = [
  {
    start: 'Hyderabad',
    end: 'Vijayawada',
    distanceKm: 275,
    highway: 'NH-65 Corridor (Telangana - Andhra)',
    mapCenter: [17.0, 79.5],
    mapZoom: 8,
    coords: [
      [17.3850, 78.4867],
      [17.1500, 78.9000],
      [17.0500, 79.2000],
      [16.9800, 79.6000],
      [16.8500, 80.1000],
      [16.5062, 80.6480],
    ],
    altitudeData: [512, 430, 310, 180, 80, 25],
    stops: [
      {
        name: 'Zeon Charging Plaza - Suryapet Bypass',
        distanceMarker: 135,
        network: 'Zeon Charging',
        connector: 'CCS2 (DC Fast)',
        speedKw: 150,
        pricing: 24.0,
        queueStatus: 'No queue',
        queueLength: 0,
        avgWaitTimeMin: 0,
        amenities: ['Clean Washrooms', 'Restaurant', 'AC Lounge', 'CCTV Security'],
        lat: 17.0500,
        lng: 79.2000,
      },
      {
        name: 'Jio-bp Pulse - Kodad Stop',
        distanceMarker: 180,
        network: 'Jio-bp pulse',
        connector: 'CCS2 (DC Fast)',
        speedKw: 60,
        pricing: 18.5,
        queueStatus: '1 car waiting',
        queueLength: 1,
        avgWaitTimeMin: 12,
        amenities: ['Wild Bean Cafe', 'Restrooms', 'Convenience Store'],
        lat: 16.9800,
        lng: 79.6000,
      },
    ],
    amenities: [
      { name: '7 Food Court Suryapet', distanceMarker: 132, type: 'food', icon: '🍲', colorClass: 'bg-amber-600', rating: 4.6, details: 'Famous highway stop: Idli, Dosa, North Indian, clean toilets.', lat: 17.0600, lng: 79.1800 },
      { name: 'Sanitized Rest Stop & Washroom', distanceMarker: 135, type: 'washroom', icon: '🚻', colorClass: 'bg-zinc-600', rating: 4.8, details: 'Verified premium hygiene facility with dynamic sanitizing routine.', lat: 17.0510, lng: 79.2020 },
      { name: 'Highway Residency Hotel', distanceMarker: 136, type: 'hotel', icon: '🏨', colorClass: 'bg-indigo-600', rating: 4.1, details: 'Perfect overnight stop, features standard A/C rooms and backup generator.', lat: 17.0480, lng: 79.2100 },
      { name: 'LifeCare Hospital Suryapet', distanceMarker: 138, type: 'hospital', icon: '🏥', colorClass: 'bg-red-600', details: '24/7 Trauma emergency, ambulance fleet ready.', lat: 17.0420, lng: 79.2250 },
      { name: 'Suryapet Highway Patrol Post', distanceMarker: 140, type: 'police', icon: '👮', colorClass: 'bg-slate-700', details: 'Patrol command station, helpline: 100/1033.', lat: 17.0300, lng: 79.2400 },
    ]
  },
  {
    start: 'Bengaluru',
    end: 'Ooty',
    distanceKm: 265,
    highway: 'NH-275 / NH-181 (Ghat Corridor)',
    mapCenter: [12.2, 76.9],
    mapZoom: 8,
    coords: [
      [12.9716, 77.5946],
      [12.6500, 77.2000],
      [12.5222, 76.8988],
      [12.3000, 76.6500],
      [12.1800, 76.7000],
      [11.8105, 76.6920],
      [11.6000, 76.6000],
      [11.4102, 76.6950],
    ],
    altitudeData: [920, 740, 710, 770, 710, 1020, 1400, 2240],
    stops: [
      {
        name: 'Tata Power EZ Charge - Mandya Plaza',
        distanceMarker: 95,
        network: 'Tata Power EZ Charge',
        connector: 'CCS2 (DC Fast)',
        speedKw: 60,
        pricing: 18.0,
        queueStatus: 'No queue',
        queueLength: 0,
        avgWaitTimeMin: 0,
        amenities: ['Empire Biryani Restaurant', 'Restrooms', 'Secured Parking'],
        lat: 12.5222,
        lng: 76.8988,
      },
      {
        name: 'Zeon Charging Plaza - Gundlupet',
        distanceMarker: 200,
        network: 'Zeon Charging',
        connector: 'CCS2 (DC Fast)',
        speedKw: 120,
        pricing: 24.0,
        queueStatus: '2 cars waiting',
        queueLength: 2,
        avgWaitTimeMin: 22,
        amenities: ['Coffee Day Café', 'AC Restroom Lounge', 'High-Speed Wi-Fi'],
        lat: 11.8105,
        lng: 76.6920,
      },
    ],
    amenities: [
      { name: 'Empire Highway Plaza Mandya', distanceMarker: 92, type: 'food', icon: '🍲', colorClass: 'bg-amber-600', rating: 4.5, details: 'Famous multi-cuisine, active 24/7, exceptional biryani and juices.', lat: 12.5290, lng: 76.8910 },
      { name: 'Premium Cafe Coffee Day Gundlupet', distanceMarker: 198, type: 'food', icon: '🍲', colorClass: 'bg-amber-600', rating: 4.2, details: 'Hot brew coffee, sandwiches, and verified clean washrooms.', lat: 11.8150, lng: 76.6850 },
      { name: 'The Serai Resort Bandipur', distanceMarker: 220, type: 'hotel', icon: '🏨', colorClass: 'bg-indigo-600', rating: 4.7, details: 'Luxury jungle stay recommendation for electric vehicle owners.', lat: 11.6600, lng: 76.6300 },
      { name: 'Mandya General Government Hospital', distanceMarker: 94, type: 'hospital', icon: '🏥', colorClass: 'bg-red-600', details: 'District hospital with full acute medical unit.', lat: 12.5250, lng: 76.9030 },
      { name: 'Bandipur Forest Ranger Checkpoint', distanceMarker: 215, type: 'police', icon: '👮', colorClass: 'bg-slate-700', details: 'Police and forestry team. Helpline coordinates active.', lat: 11.6050, lng: 76.6020 },
    ]
  },
  {
    start: 'Mumbai',
    end: 'Pune',
    distanceKm: 150,
    highway: 'NE-1 Expressway Corridor',
    mapCenter: [18.8, 73.4],
    mapZoom: 9,
    coords: [
      [19.0760, 72.8777],
      [19.0000, 73.1000],
      [18.7500, 73.4000],
      [18.5204, 73.8567],
    ],
    altitudeData: [10, 30, 620, 560],
    stops: [
      {
        name: 'Shell Recharge - Food Plaza Expressway',
        distanceMarker: 85,
        network: 'Shell Recharge India',
        connector: 'CCS2 (DC Fast)',
        speedKw: 120,
        pricing: 23.5,
        queueStatus: 'No queue',
        queueLength: 0,
        avgWaitTimeMin: 0,
        amenities: ['Food Court', 'Sanitized Toilets', 'Miniso Shop', 'Coffee Plaza'],
        lat: 18.7500,
        lng: 73.4000,
      },
    ],
    amenities: [
      { name: 'Lonavala Food Court Expressway', distanceMarker: 83, type: 'food', icon: '🍲', colorClass: 'bg-amber-600', rating: 4.7, details: 'McDonalds, Starbucks, Shivneri Dosa, highly busy.', lat: 18.7550, lng: 73.3850 },
      { name: 'Expressway Premium Washrooms', distanceMarker: 85, type: 'washroom', icon: '🚻', colorClass: 'bg-zinc-600', rating: 4.6, details: 'Smart washrooms built with continuous clean telemetry.', lat: 18.7505, lng: 73.4010 },
      { name: 'The Orchid Lonavala Resort', distanceMarker: 86, type: 'hotel', icon: '🏨', colorClass: 'bg-indigo-600', rating: 4.4, details: 'Sustainable eco-resort with fast EV charging support.', lat: 18.7450, lng: 73.4150 },
      { name: 'Sanjeevani Specialty Hospital Lonavala', distanceMarker: 88, type: 'hospital', icon: '🏥', colorClass: 'bg-red-600', details: 'Full support casualty hospital with 24/7 care.', lat: 18.7380, lng: 73.4300 },
      { name: 'Lonavala Expressway Highway Police Unit', distanceMarker: 84, type: 'police', icon: '👮', colorClass: 'bg-slate-700', details: 'Speed interceptors & crash rescue response team.', lat: 18.7520, lng: 73.3950 },
    ]
  }
];

interface MergedVehicle {
  name: string;
  battery: number;
  range: number;
  maxChargeSpeed: number;
  rsa: string;
  service: string;
  make: string;
  isUserVehicle: boolean;
}

// Default fallback vehicle preset
const DEFAULT_VEHICLES: MergedVehicle[] = [
  {
    name: 'Tata Nexon EV Max',
    battery: 40.5,
    range: 437,
    maxChargeSpeed: 50,
    rsa: '1800-209-7979',
    service: 'Tata Motors Authorized Hub',
    make: 'Tata',
    isUserVehicle: false
  },
  {
    name: 'BYD Atto 3',
    battery: 60.48,
    range: 521,
    maxChargeSpeed: 80,
    rsa: '1800-102-7006',
    service: 'BYD Brand Service Plaza',
    make: 'BYD',
    isUserVehicle: false
  }
];

// Historical logs TRIPS list
interface Trip {
  id: string;
  from: string;
  to: string;
  date: string;
  durationMin: number;
  distanceKm: number;
  energyKwh: number;
  efficiencyKwh: number;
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
  const [activeTab, setActiveTab] = React.useState<'logs' | 'planner'>('logs');
  const [selectedTrip, setSelectedTrip] = React.useState<string | null>(null);

  // AI Planner States
  const { data: userVehicles = [] } = useVehicles();
  const [startLoc, setStartLoc] = React.useState('Hyderabad');
  const [destLoc, setDestLoc] = React.useState('Vijayawada');
  const [startSoc, setStartSoc] = React.useState<number>(85);
  const [selectedVehicleName, setSelectedVehicleName] = React.useState('');
  const [passengerCount, setPassengerCount] = React.useState<number>(2);
  const [luggageCategory, setLuggageCategory] = React.useState<'none' | 'light' | 'heavy'>('light');
  const [optimizationMode, setOptimizationMode] = React.useState<'cheapest' | 'fastest' | 'fewest_stops' | 'safest'>('fastest');

  // Simulation Triggers
  const [isGenerating, setIsGenerating] = React.useState(false);
  const [planGenerated, setPlanGenerated] = React.useState(false);
  const [generationSteps, setGenerationSteps] = React.useState<string[]>([]);
  const [currentStepIndex, setCurrentStepIndex] = React.useState(0);

  // Map Filter Options
  const [mapFilters, setMapFilters] = React.useState({
    charging: true,
    food: true,
    washroom: true,
    hotel: true,
    safety: true,
  });

  // Merge registered garage vehicles with default presets
  const mergedVehicles = React.useMemo<MergedVehicle[]>(() => {
    const customList = userVehicles.map((uv: any) => ({
      name: `Garage: ${uv.make} ${uv.model}`,
      battery: Number(uv.battery_capacity_kwh || 40.5),
      range: Math.round(Number(uv.battery_capacity_kwh || 40.5) * 7.5),
      maxChargeSpeed: Number(uv.max_charge_power_kw || 50),
      rsa: uv.model.toLowerCase().includes('tata') ? '1800-209-7979' : '1800-419-0800',
      service: uv.model.toLowerCase().includes('tata') ? 'Tata Motors Authorized Hub' : 'Authorized Brand Service Plaza',
      make: uv.make || 'EV',
      isUserVehicle: true
    }));
    return [...customList, ...DEFAULT_VEHICLES];
  }, [userVehicles]);

  const activeVehicle = React.useMemo<MergedVehicle>(() => {
    return mergedVehicles.find((v) => v.name === selectedVehicleName) ?? mergedVehicles[0];
  }, [selectedVehicleName, mergedVehicles]);

  React.useEffect(() => {
    if (mergedVehicles.length > 0 && !selectedVehicleName) {
      setSelectedVehicleName(mergedVehicles[0].name);
    }
  }, [mergedVehicles, selectedVehicleName]);

  React.useEffect(() => {
    if (startLoc === 'Hyderabad') setDestLoc('Vijayawada');
    if (startLoc === 'Bengaluru') setDestLoc('Ooty');
    if (startLoc === 'Mumbai') setDestLoc('Pune');
  }, [startLoc]);

  const activeRouteProfile = React.useMemo<RouteProfile>(() => {
    const matched = ROUTES_PROFILES.find(
      (p) =>
        p.start.toLowerCase() === startLoc.toLowerCase() &&
        p.end.toLowerCase() === destLoc.toLowerCase()
    );
    return matched ?? ROUTES_PROFILES[0];
  }, [startLoc, destLoc]);

  // Physics calculation engine
  const computedMetrics = React.useMemo(() => {
    if (!activeVehicle) return null;
    const baseConsumptionWhKm = (activeVehicle.battery * 1000) / activeVehicle.range;

    const passengerLoad = passengerCount * 0.025; // +2.5% per passenger
    const luggageLoad = luggageCategory === 'none' ? 0 : luggageCategory === 'light' ? 0.03 : 0.075;
    const speedMultiplier = optimizationMode === 'fastest' ? 1.12 : optimizationMode === 'cheapest' ? 0.92 : optimizationMode === 'fewest_stops' ? 0.97 : 1.0;

    let elevationWh = 0;
    const altitudes = activeRouteProfile.altitudeData;
    for (let i = 1; i < altitudes.length; i++) {
      const diff = altitudes[i] - altitudes[i - 1];
      elevationWh += diff > 0 ? diff * 15 : diff * 10;
    }
    const elevationAdjustmentWhKm = elevationWh / activeRouteProfile.distanceKm;

    const adjustedWhKm = baseConsumptionWhKm * (1 + passengerLoad + luggageLoad) * speedMultiplier + (elevationAdjustmentWhKm / 1000);
    const adjustedRange = (activeVehicle.battery * 1000) / adjustedWhKm;

    const totalConsumptionKwh = (activeRouteProfile.distanceKm * adjustedWhKm) / 1000;
    const availableEnergyKwh = activeVehicle.battery * (startSoc / 100);

    let stopsRequired = 0;
    let chargingTimeMins = 0;
    let totalCostInr = 0;
    const energyRequiredKwh = totalConsumptionKwh - availableEnergyKwh;

    if (energyRequiredKwh > 0) {
      stopsRequired = Math.ceil(energyRequiredKwh / (activeVehicle.battery * 0.6));
      if (optimizationMode === 'fewest_stops') {
        stopsRequired = Math.max(1, Math.ceil(energyRequiredKwh / (activeVehicle.battery * 0.75)));
      }
      chargingTimeMins = Math.round((energyRequiredKwh / activeVehicle.maxChargeSpeed) * 60 + stopsRequired * 10);
      totalCostInr = Math.round(energyRequiredKwh * 21); // avg 21 INR per kWh
    }

    const co2SavedKg = (activeRouteProfile.distanceKm * 0.075).toFixed(1);

    return {
      adjustedWhKm: adjustedWhKm.toFixed(1),
      adjustedRange: Math.round(adjustedRange),
      stopsRequired,
      chargingTimeMins,
      totalCostInr,
      totalConsumptionKwh: totalConsumptionKwh.toFixed(1),
      co2SavedKg,
    };
  }, [activeVehicle, passengerCount, luggageCategory, optimizationMode, activeRouteProfile, startSoc]);

  const simulationSteps = [
    'Initializing geospatial coordinate indices...',
    'Loading PostGIS SRID-4326 elevation tracks...',
    `Fetching dynamic thermodynamic battery spec parameters...`,
    `Syncing dynamic drag calculations for occupancy payload...`,
    'Calculating kinetic regeneration coefficients on descent curves...',
    'Querying live charger queue occupancy telemetry records...',
    'Running multi-variable solver (Speed vs. State of Charge vs. Cost)...',
    'Synthesizing safety hubs, dhabas, and emergency units...',
    'Generation complete. Mount Voyage Console.',
  ];

  const handleGenerate = () => {
    setIsGenerating(true);
    setPlanGenerated(false);
    setCurrentStepIndex(0);
    setGenerationSteps([]);

    simulationSteps.forEach((step, idx) => {
      setTimeout(() => {
        setGenerationSteps((current) => [...current, step]);
        setCurrentStepIndex(idx + 1);
        if (idx === simulationSteps.length - 1) {
          setTimeout(() => {
            setIsGenerating(false);
            setPlanGenerated(true);
          }, 300);
        }
      }, (idx + 1) * 150);
    });
  };

  const totalKm = TRIPS.reduce((s, t) => s + t.distanceKm, 0);
  const totalKwh = TRIPS.reduce((s, t) => s + t.energyKwh, 0);
  const avgEff   = +(totalKwh / totalKm * 100).toFixed(1);
  const totalCost = TRIPS.reduce((s, t) => s + t.cost, 0);

  return (
    <div className="space-y-6">
      {/* Tab Selector Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="ev-label-caps text-[11px] mb-1" style={{ color: 'var(--ev-primary)' }}>Voyage Intelligence</p>
          <h1 className="font-inter font-bold text-3xl" style={{ letterSpacing: '-0.02em', color: 'var(--ev-text)' }}>
            Trips & Navigation
          </h1>
        </div>

        <div className="flex bg-dark-900/60 p-1 rounded-xl border border-white/5 self-start">
          <button
            onClick={() => setActiveTab('logs')}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all ${
              activeTab === 'logs' ? 'bg-ev-primary text-dark-950 font-bold' : 'text-foreground-soft hover:text-white'
            }`}
            style={activeTab === 'logs' ? { background: 'var(--ev-primary)', color: 'var(--ev-surface)' } : {}}
          >
            Journey Log
          </button>
          <button
            onClick={() => setActiveTab('planner')}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all ${
              activeTab === 'planner' ? 'bg-ev-primary text-dark-950 font-bold' : 'text-foreground-soft hover:text-white'
            }`}
            style={activeTab === 'planner' ? { background: 'var(--ev-primary)', color: 'var(--ev-surface)' } : {}}
          >
            AI Trip Planner
          </button>
        </div>
      </div>

      {activeTab === 'logs' ? (
        <div className="space-y-6 animate-fadeIn">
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
              const isOpen = selectedTrip === trip.id;
              return (
                <div
                  key={trip.id}
                  className="ev-glass overflow-hidden transition-all"
                  style={isOpen ? { borderColor: 'rgba(0,240,255,0.22)' } : undefined}
                >
                  <button
                    className="w-full flex items-center gap-4 px-5 py-4 text-left transition-colors hover:bg-white/4"
                    onClick={() => setSelectedTrip(isOpen ? null : trip.id)}
                  >
                    <div
                      className="flex h-10 w-10 items-center justify-center rounded-xl flex-shrink-0"
                      style={{ background: 'rgba(0,240,255,0.08)', border: '1px solid rgba(0,240,255,0.15)' }}
                    >
                      <RouteIcon className="h-5 w-5" style={{ color: 'var(--ev-primary)' }} />
                    </div>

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
      ) : (
        <div className="space-y-6 animate-fadeIn">
          {/* AI Trip Planner Card */}
          <div className="ev-glass p-6 space-y-6">
            <div className="flex items-center justify-between border-b border-white/5 pb-4">
              <div>
                <h2 className="font-inter font-semibold text-lg text-white">AI Voyage Configurator</h2>
                <p className="text-xs" style={{ color: 'var(--ev-text-muted)' }}>Adjust payload and vehicle specs for simulation</p>
              </div>
              <span className="inline-flex items-center rounded-full border bg-brand-500/20 text-brand-300 border-brand-500/30 px-3 py-1 font-mono text-[9px] uppercase">
                Physics v2.4
              </span>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              {/* Route preset */}
              <div className="flex flex-col gap-2">
                <label className="text-[10px] uppercase font-bold text-brand-300 tracking-wider">Select Highway Corridor</label>
                <select
                  value={startLoc}
                  onChange={(e) => setStartLoc(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-dark-950 px-3.5 py-3 text-xs text-white focus:outline-none focus:border-brand-500 h-12"
                >
                  <option value="Hyderabad">Hyderabad ➔ Vijayawada (NH-65)</option>
                  <option value="Bengaluru">Bengaluru ➔ Ooty (Ghat Corridor)</option>
                  <option value="Mumbai">Mumbai ➔ Pune (Expressway)</option>
                </select>
              </div>

              {/* Vehicle profile */}
              <div className="flex flex-col gap-2">
                <label className="text-[10px] uppercase font-bold text-brand-300 tracking-wider">Active EV Profile</label>
                <select
                  value={selectedVehicleName}
                  onChange={(e) => setSelectedVehicleName(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-dark-950 px-3.5 py-3 text-xs text-white focus:outline-none focus:border-brand-500 h-12"
                >
                  {mergedVehicles.map(v => (
                    <option key={v.name} value={v.name}>
                      {v.isUserVehicle ? '⭐ ' : ''}{v.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Occupants */}
              <div className="flex flex-col gap-2">
                <label className="text-[10px] uppercase font-bold text-brand-300 tracking-wider">Passengers</label>
                <select
                  value={passengerCount}
                  onChange={(e) => setPassengerCount(Number(e.target.value))}
                  className="w-full rounded-xl border border-white/10 bg-dark-950 px-3.5 py-3 text-xs text-white focus:outline-none focus:border-brand-500 h-12"
                >
                  {[1, 2, 3, 4, 5].map(n => (
                    <option key={n} value={n}>{n} {n === 1 ? 'Person' : 'People'}</option>
                  ))}
                </select>
              </div>

              {/* Optimization Target */}
              <div className="flex flex-col gap-2">
                <label className="text-[10px] uppercase font-bold text-brand-300 tracking-wider">Optimization Target</label>
                <select
                  value={optimizationMode}
                  onChange={(e) => setOptimizationMode(e.target.value as any)}
                  className="w-full rounded-xl border border-white/10 bg-dark-950 px-3.5 py-3 text-xs text-white focus:outline-none focus:border-brand-500 h-12"
                >
                  <option value="fastest">⚡ Fastest Voyage</option>
                  <option value="cheapest">₹ Cheapest Charge</option>
                  <option value="fewest_stops">🛑 Fewest Charging Stops</option>
                </select>
              </div>
            </div>

            {/* Slider and triggers */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pt-4 border-t border-white/5">
              <div className="flex-1">
                <div className="flex justify-between text-[10px] uppercase font-bold text-brand-300 mb-2">
                  <span>Starting State of Charge (SoC)</span>
                  <span style={{ color: 'var(--ev-primary)' }}>{startSoc}%</span>
                </div>
                <input
                  type="range"
                  min="30"
                  max="100"
                  value={startSoc}
                  onChange={e => setStartSoc(Number(e.target.value))}
                  className="w-full accent-brand-500 h-1.5 rounded-lg bg-dark-950 cursor-pointer"
                />
              </div>

              <button
                onClick={handleGenerate}
                disabled={isGenerating}
                className="ev-btn-primary h-12 px-8 text-xs font-semibold flex items-center justify-center gap-2 self-end w-full md:w-auto"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin text-dark-950" />
                    Simulating...
                  </>
                ) : (
                  <>
                    <Compass className="h-4 w-4" />
                    Compute Voyage Plan
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Diagnostics Step Logger */}
          {isGenerating && (
            <div className="ev-glass p-5 space-y-2.5 animate-pulse bg-brand-500/5">
              <p className="text-[10px] font-mono font-bold tracking-wider text-emerald-400">VOLTERA TELEMETRY RUNTIME ENGINE</p>
              <div className="rounded-lg bg-dark-950 p-4 border border-white/5 font-mono text-[11px] text-foreground-soft space-y-1.5">
                {generationSteps.map((step, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-emerald-400">
                    <span>[OK]</span>
                    <span>{step}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Simulation outputs */}
          {planGenerated && !isGenerating && computedMetrics && (
            <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr] animate-fadeIn">
              
              {/* LEFT: Map and stops list */}
              <div className="space-y-6">
                {/* Map */}
                <div className="ev-glass overflow-hidden h-[360px] relative rounded-2xl border border-white/10 shadow-xl">
                  <MapContainer
                    center={activeRouteProfile.mapCenter}
                    zoom={activeRouteProfile.mapZoom}
                    style={{ height: '100%', width: '100%' }}
                    className="z-10"
                  >
                    <TileLayer
                      url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                      attribution='&copy; <a href="https://carto.com/">CARTO</a>'
                    />
                    
                    {/* Route line */}
                    <Polyline
                      positions={activeRouteProfile.coords}
                      color="#00f0ff"
                      weight={3.5}
                      opacity={0.8}
                    />

                    {/* Terminals */}
                    <Marker position={activeRouteProfile.coords[0]} icon={createTerminalIcon('bg-brand-500')}>
                      <Popup>Start: {activeRouteProfile.start}</Popup>
                    </Marker>
                    <Marker position={activeRouteProfile.coords[activeRouteProfile.coords.length - 1]} icon={createTerminalIcon('bg-emerald-500')}>
                      <Popup>Destination: {activeRouteProfile.end}</Popup>
                    </Marker>

                    {/* Charging Stations */}
                    {activeRouteProfile.stops.map((stop, i) => (
                      <Marker key={i} position={[stop.lat, stop.lng]} icon={createPlazaIcon(stop.name)}>
                        <Popup>
                          <div className="text-xs space-y-1 text-white bg-dark-950 p-2 rounded-lg">
                            <p className="font-bold">{stop.name}</p>
                            <p className="text-[10px] text-brand-300">{stop.network} · {stop.speedKw} kW</p>
                          </div>
                        </Popup>
                      </Marker>
                    ))}
                  </MapContainer>
                </div>

                {/* Stops */}
                <div className="ev-glass p-5 space-y-3">
                  <h3 className="font-inter font-bold text-sm text-white">Recommended Charging Stations</h3>
                  <div className="space-y-3">
                    {activeRouteProfile.stops.slice(0, computedMetrics.stopsRequired).map((stop, i) => (
                      <div key={i} className="p-4 rounded-xl flex items-center justify-between border border-white/5 bg-white/2">
                        <div>
                          <p className="text-sm font-semibold text-white">{stop.name}</p>
                          <p className="text-[10px] text-foreground-soft mt-0.5">
                            Marker: {stop.distanceMarker} km · {stop.speedKw} kW CCS2 · ₹{stop.pricing}/kWh
                          </p>
                        </div>
                        <div className="text-right">
                          <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                            {stop.queueStatus}
                          </span>
                        </div>
                      </div>
                    ))}
                    {computedMetrics.stopsRequired === 0 && (
                      <div className="text-center py-6 text-xs text-foreground-soft border border-dashed border-white/5 rounded-xl">
                        No stops required! You can cover this route on a single charge.
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* RIGHT: Stats and simulation curves */}
              <div className="space-y-6">
                {/* Stats */}
                <div className="ev-glass p-5 space-y-4">
                  <h3 className="font-inter font-bold text-sm text-white">Voyage Telemetry Metrics</h3>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { label: 'Stops Required', value: computedMetrics.stopsRequired.toString(), color: 'var(--ev-primary)' },
                      { label: 'Charging Time',  value: `${computedMetrics.chargingTimeMins} mins`, color: 'var(--ev-text)' },
                      { label: 'Charging Cost',  value: `₹${computedMetrics.totalCostInr}`, color: 'var(--ev-lime)' },
                      { label: 'CO₂ Saved',      value: `${computedMetrics.co2SavedKg} kg`, color: 'var(--ev-lime)' },
                      { label: 'Energy Need',    value: `${computedMetrics.totalConsumptionKwh} kWh`, color: 'var(--ev-text)' },
                      { label: 'Adjusted Wh/km', value: `${computedMetrics.adjustedWhKm} Wh`, color: 'var(--ev-primary)' },
                    ].map(({ label, value, color }) => (
                      <div key={label} className="p-3.5 rounded-xl bg-white/2 border border-white/5">
                        <p className="ev-label-caps text-[9px] text-foreground-soft">{label}</p>
                        <p className="ev-data-mono text-base font-bold mt-1" style={{ color }}>{value}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Altitude Curve */}
                <div className="ev-glass p-5 space-y-4">
                  <h3 className="font-inter font-bold text-sm text-white">Elevation Profile Profile</h3>
                  <div className="h-[140px] flex items-end justify-between gap-1 pt-4">
                    {activeRouteProfile.altitudeData.map((h, i) => (
                      <div key={i} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                        <span className="text-[9px] font-mono text-foreground-soft">{h}m</span>
                        <div
                          className="w-full rounded-t-lg bg-gradient-to-t from-brand-500/10 to-brand-500/50"
                          style={{ height: `${(h / 2400) * 100}%`, minHeight: '6px' }}
                        />
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-between text-[9px] font-mono text-foreground-soft pt-2 border-t border-white/5">
                    <span>{activeRouteProfile.start} (Start)</span>
                    <span>{activeRouteProfile.end} (End)</span>
                  </div>
                </div>
              </div>

            </div>
          )}
        </div>
      )}
    </div>
  );
}
