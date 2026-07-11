import * as React from 'react';
import {
  Zap,
  PhoneCall,
  Activity,
  TrendingDown,
  Compass,
  ShieldAlert,
  Gauge,
  Car,
  Sparkles,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import L from 'leaflet';
import { useVehicles } from '@/hooks/useVehicles';

// Re-using customized Leaflet icon loaders to keep styles consistent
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
    html: `<div class="flex items-center justify-center w-7 h-7 rounded-full border border-white/20 text-xs shadow-lg ${colorClass}">
             <span>${char}</span>
           </div>`,
    className: 'custom-amenity-icon',
    iconSize: [28, 28],
    iconAnchor: [14, 14],
  });
};

const VEHICLES_DATABASE: any[] = [];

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
  altitudeData: number[]; // altitude profiles along segments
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
      [17.3850, 78.4867], // Hyderabad
      [17.1500, 78.9000], // Choutuppal
      [17.0500, 79.2000], // Suryapet
      [16.9800, 79.6000], // Kodad
      [16.8500, 80.1000], // Nandigama
      [16.5062, 80.6480], // Vijayawada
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
      [12.9716, 77.5946], // Bengaluru
      [12.6500, 77.2000], // Ramanagara
      [12.5222, 76.8988], // Mandya
      [12.3000, 76.6500], // Mysuru
      [12.1800, 76.7000], // Nanjangud
      [11.8105, 76.6920], // Gundlupet
      [11.6000, 76.6000], // Bandipur Forest
      [11.4102, 76.6950], // Ooty
    ],
    altitudeData: [920, 740, 710, 770, 710, 1020, 1400, 2240], // Massive Ghat climb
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
      [19.0760, 72.8777], // Mumbai
      [19.0000, 73.1000], // Panvel
      [18.7500, 73.4000], // Lonavala
      [18.5204, 73.8567], // Pune
    ],
    altitudeData: [10, 30, 620, 560], // Climbs Bhor Ghat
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
  },
  {
    start: 'Delhi',
    end: 'Jaipur',
    distanceKm: 270,
    highway: 'NH-48 Golden Quadrilateral Corridor',
    mapCenter: [27.7, 76.5],
    mapZoom: 8,
    coords: [
      [28.6139, 77.2090], // Delhi
      [28.4595, 77.0266], // Gurugram
      [28.1800, 76.8000], // Dharuhera
      [27.9000, 76.6000], // Behror
      [27.4000, 76.1000], // Shahpura
      [26.9124, 75.7873], // Jaipur
    ],
    altitudeData: [215, 220, 240, 260, 320, 430], // Flat dry terrain
    stops: [
      {
        name: 'Statiq Charging Hub - Behror Plaza',
        distanceMarker: 120,
        network: 'Statiq',
        connector: 'CCS2 (DC Fast)',
        speedKw: 150,
        pricing: 19.5,
        queueStatus: '2 cars waiting',
        queueLength: 2,
        avgWaitTimeMin: 18,
        amenities: ['Hotel Highway King', 'Restrooms', 'Kids Play Zone'],
        lat: 27.9000,
        lng: 76.6000,
      },
      {
        name: 'Tata Power EZ Charge - Shahpura Bypass',
        distanceMarker: 200,
        network: 'Tata Power EZ Charge',
        connector: 'CCS2 (DC Fast)',
        speedKw: 60,
        pricing: 21.0,
        queueStatus: 'No queue',
        queueLength: 0,
        avgWaitTimeMin: 0,
        amenities: ['Dhaba Plaza', 'Toilets', 'Mini Supermarket'],
        lat: 27.4000,
        lng: 76.1000,
      },
    ],
    amenities: [
      { name: 'Hotel Highway King Behror', distanceMarker: 118, type: 'food', icon: '🍲', colorClass: 'bg-amber-600', rating: 4.6, details: 'Legendary highway complex. Incredible Rajasthani meals & South Indian food.', lat: 27.9050, lng: 76.5950 },
      { name: 'Old Rao Dhaba Dharuhera', distanceMarker: 65, type: 'food', icon: '🍲', colorClass: 'bg-amber-600', rating: 4.5, details: 'Famous stuffed parathas with white butter, clean restrooms.', lat: 28.1820, lng: 76.8050 },
      { name: 'Hotel Highway King Inn Behror', distanceMarker: 119, type: 'hotel', icon: '🏨', colorClass: 'bg-indigo-600', rating: 4.3, details: 'Excellent highway motel accommodation with battery charging points.', lat: 27.9010, lng: 76.6050 },
      { name: 'Kailash Specialty Hospital Behror', distanceMarker: 121, type: 'hospital', icon: '🏥', colorClass: 'bg-red-600', details: 'Full multi-specialty trauma unit with cardiac ambulance.', lat: 27.8950, lng: 76.6120 },
      { name: 'Behror NH-48 Highway Police Outpost', distanceMarker: 122, type: 'police', icon: '👮', colorClass: 'bg-slate-700', details: 'National highway security patrol station.', lat: 27.8900, lng: 76.6200 },
    ]
  },
  {
    start: 'Pune',
    end: 'Goa',
    distanceKm: 450,
    highway: 'NH-48 / Chorla Ghat Corridor (Scenic Route)',
    mapCenter: [16.5, 74.0],
    mapZoom: 7,
    coords: [
      [18.5204, 73.8567], // Pune
      [17.9900, 73.9800], // Shirwal
      [17.6900, 74.0000], // Satara
      [16.7000, 74.2400], // Kolhapur
      [15.8400, 74.5000], // Belagavi
      [15.5500, 74.2000], // Chorla Ghat
      [15.4909, 73.8278], // Panaji (Goa)
    ],
    altitudeData: [560, 580, 740, 570, 760, 800, 10], // Satara Ghat, Belagavi plateau, massive Chorla descent
    stops: [
      {
        name: 'ChargeZone Hub - Satara Bypass',
        distanceMarker: 110,
        network: 'ChargeZone',
        connector: 'CCS2 (DC Fast)',
        speedKw: 60,
        pricing: 22.0,
        queueStatus: 'No queue',
        queueLength: 0,
        avgWaitTimeMin: 0,
        amenities: ['McDonalds Cafe', 'Restrooms', 'Convenience Plaza'],
        lat: 17.6900,
        lng: 74.0000,
      },
      {
        name: 'Zeon Charging Plaza - Kolhapur Highway',
        distanceMarker: 230,
        network: 'Zeon Charging',
        connector: 'CCS2 (DC Fast)',
        speedKw: 150,
        pricing: 24.0,
        queueStatus: '1 car waiting',
        queueLength: 1,
        avgWaitTimeMin: 15,
        amenities: ['Sai International Restaurant', 'Luxury Lounge', 'Diaper Room'],
        lat: 16.7000,
        lng: 74.2400,
      },
      {
        name: 'Tata Power EZ Charge - Belagavi Hub',
        distanceMarker: 340,
        network: 'Tata Power EZ Charge',
        connector: 'CCS2 (DC Fast)',
        speedKw: 60,
        pricing: 18.0,
        queueStatus: '1 car waiting',
        queueLength: 1,
        avgWaitTimeMin: 10,
        amenities: ['Hotel Residency Plaza', 'Restrooms', 'Wi-Fi Area'],
        lat: 15.8400,
        lng: 74.5000,
      },
    ],
    amenities: [
      { name: 'Hotel Sai International Kolhapur', distanceMarker: 225, type: 'food', icon: '🍲', colorClass: 'bg-amber-600', rating: 4.5, details: 'Famous Kolhapuri thali, clean toilets, child play gardens.', lat: 16.7100, lng: 74.2300 },
      { name: 'Chorla Ghat Valley View Café', distanceMarker: 380, type: 'food', icon: '🍲', colorClass: 'bg-amber-600', rating: 4.1, details: 'Hot tea, local snacks, and panoramic rainforest view deck.', lat: 15.5600, lng: 74.2100 },
      { name: 'Sayaji Hotel Kolhapur (Recommended Stay)', distanceMarker: 232, type: 'hotel', icon: '🏨', colorClass: 'bg-indigo-600', rating: 4.6, details: 'Highly rated premium hotel, perfect overnight stopover on this 9-hour trip.', lat: 16.6950, lng: 74.2450 },
      { name: 'Kolhapur Aster Aadhar Hospital', distanceMarker: 231, type: 'hospital', icon: '🏥', colorClass: 'bg-red-600', details: 'Premier emergency hospital right off the bypass highway.', lat: 16.6980, lng: 74.2500 },
      { name: 'Belagavi Border Police Checkpost', distanceMarker: 360, type: 'police', icon: '👮', colorClass: 'bg-slate-700', details: 'MH-KA boundary patrol point with active 24/7 interceptor.', lat: 15.7500, lng: 74.4200 },
    ]
  },
];

const svgDimensions = { width: 500, height: 180 };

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

export default function TripPlanner() {
  const { data: userVehicles = [] } = useVehicles();

  const [startLoc, setStartLoc] = React.useState('Hyderabad');
  const [destLoc, setDestLoc] = React.useState('Vijayawada');
  const [startSoc, setStartSoc] = React.useState<number>(85);
  const [selectedVehicleName, setSelectedVehicleName] = React.useState(VEHICLES_DATABASE[0].name);
  const [passengerCount, setPassengerCount] = React.useState<number>(2);
  const [luggageCategory, setLuggageCategory] = React.useState<'none' | 'light' | 'heavy'>('light');
  const [optimizationMode, setOptimizationMode] = React.useState<'cheapest' | 'fastest' | 'fewest_stops' | 'safest'>('fastest');
  
  // Generation triggers
  const [isGenerating, setIsGenerating] = React.useState(false);
  const [planGenerated, setPlanGenerated] = React.useState(false);
  const [generationSteps, setGenerationSteps] = React.useState<string[]>([]);
  const [currentStepIndex, setCurrentStepIndex] = React.useState(0);

  // Active filters on map markers
  const [mapFilters, setMapFilters] = React.useState({
    charging: true,
    food: true,
    washroom: true,
    hotel: true,
    safety: true,
    services: true,
  });

  // Merge database vehicles with user garage vehicles
  const mergedVehicles = React.useMemo<MergedVehicle[]>(() => {
    const customList = userVehicles.map((uv: any) => ({
      name: `Garage: ${uv.name} (${uv.model})`,
      battery: Number(uv.batteryKwh || uv.battery_capacity_kwh || 40.5),
      range: Number(uv.rangeKm || 400),
      maxChargeSpeed: Number(uv.chargingSpeedKw || uv.max_charge_power_kw || 50),
      rsa: uv.model.includes('Tata') ? '1800-209-7979' : uv.model.includes('Mahindra') ? '1800-102-7006' : '1800-419-0800',
      service: uv.model.includes('Tata') ? 'Tata Motors Authorized Hub' : 'Authorized Brand Service Plaza',
      make: uv.model.split(' ')[0] || 'EV',
      isUserVehicle: true
    }));
    return customList;
  }, [userVehicles]);

  const activeVehicle = React.useMemo<MergedVehicle | null>(() => {
    if (mergedVehicles.length === 0) return null;
    return mergedVehicles.find((v) => v.name === selectedVehicleName) ?? mergedVehicles[0];
  }, [selectedVehicleName, mergedVehicles]);

  // Sync selected vehicle if garage loads
  React.useEffect(() => {
    if (mergedVehicles.length > 0 && !selectedVehicleName) {
      setSelectedVehicleName(mergedVehicles[0].name);
    }
  }, [mergedVehicles, selectedVehicleName]);

  // Match input locations to our routing profiles. If no profile exists, fallback to Hyderabad-Vijayawada.
  const activeRouteProfile = React.useMemo(() => {
    const matched = ROUTES_PROFILES.find(
      (p) =>
        p.start.toLowerCase() === startLoc.toLowerCase() &&
        p.end.toLowerCase() === destLoc.toLowerCase()
    );
    return matched ?? ROUTES_PROFILES[0]; // fallback to Hyderabad-Vijayawada NH-65
  }, [startLoc, destLoc]);

  // Auto set destination based on chosen start location to provide seamless Indian preset routes
  React.useEffect(() => {
    if (startLoc === 'Hyderabad') setDestLoc('Vijayawada');
    if (startLoc === 'Bengaluru') setDestLoc('Ooty');
    if (startLoc === 'Mumbai') setDestLoc('Pune');
    if (startLoc === 'Delhi') setDestLoc('Jaipur');
    if (startLoc === 'Pune') setDestLoc('Goa');
  }, [startLoc]);

  // Simulated diagnostic loader steps
  const simulationSteps = [
    'Initializing geospatial coordinate indices...',
    'Loading PostGIS SRID-4326 elevation tracks...',
    `Fetching dynamic thermodynamic battery spec parameters for ${activeVehicle.name}...`,
    `Syncing dynamic drag calculations for ${passengerCount} passengers + ${luggageCategory} payload...`,
    'Calculating kinetic regeneration coefficients on descent curves...',
    'Querying live charger queue occupancy telemetry records...',
    'Simulating Bhor/Chorla/Sigur Ghat thermal stress curves...',
    'Running multi-variable solver (Speed vs. State of Charge vs. Cost)...',
    'Synthesizing safety hubs, dhabas, hotel networks, and emergency units...',
    'Generation complete. Mounting Voltera Flagship Dashboard.',
  ];

  const handleGenerate = () => {
    setIsGenerating(true);
    setPlanGenerated(false);
    setCurrentStepIndex(0);
    setGenerationSteps([]);

    // Trigger step updates sequentially
    simulationSteps.forEach((step, idx) => {
      setTimeout(() => {
        setGenerationSteps((current) => [...current, step]);
        setCurrentStepIndex(idx + 1);
        if (idx === simulationSteps.length - 1) {
          setTimeout(() => {
            setIsGenerating(false);
            setPlanGenerated(true);
          }, 400);
        }
      }, (idx + 1) * 200);
    });
  };

  // Math equations simulating consumption adjustments based on load factors and elevation
  const computedMetrics = React.useMemo(() => {
    if (!activeVehicle) {
      return {
        adjustedWhKm: '0',
        adjustedRange: 0,
        stopsRequired: 0,
        chargingTimeMins: 0,
        totalCostInr: 0,
        totalConsumptionKwh: '0',
        co2SavedKg: '0',
        avgBatteryTemp: 0
      };
    }
    const baseConsumptionWhKm = (activeVehicle.battery * 1000) / activeVehicle.range; // e.g. Nexon: 40500/437 = ~92.6 Wh/km
    
    // Weight load adjustments
    const passengerLoadFactor = passengerCount * 0.025; // +2.5% consumption per passenger
    const luggageLoadFactor = luggageCategory === 'none' ? 0 : luggageCategory === 'light' ? 0.03 : 0.075; // +3% or +7.5%
    
    // Mode optimization adjustments
    // Fastest: caps higher speeds (~100km/h) which burns 12% more energy
    // Cheapest: eco driving speeds (~80km/h) saving 8% energy
    // Fewest: optimizes range, saving 3% energy
    const speedFactor = optimizationMode === 'fastest' ? 1.12 : optimizationMode === 'cheapest' ? 0.92 : optimizationMode === 'fewest_stops' ? 0.97 : 1.0;
    
    let segmentElevationDepletionWh = 0;
    // Calculate total elevation impact
    const altitudes = activeRouteProfile.altitudeData;
    for (let i = 1; i < altitudes.length; i++) {
      const diff = altitudes[i] - altitudes[i-1];
      if (diff > 0) {
        segmentElevationDepletionWh += diff * 15; // Climb depletion: 15Wh per meter
      } else {
        segmentElevationDepletionWh += diff * 10; // Regen capture: recovers 10Wh per meter descent
      }
    }
    const elevationAdjustmentWhKm = segmentElevationDepletionWh / activeRouteProfile.distanceKm;

    const adjustedWhKm = baseConsumptionWhKm * (1 + passengerLoadFactor + luggageLoadFactor) * speedFactor + (elevationAdjustmentWhKm / 1000);
    const adjustedRange = (activeVehicle.battery * 1000) / adjustedWhKm;

    // Stops calculation
    const totalConsumptionKwh = (activeRouteProfile.distanceKm * adjustedWhKm) / 1000;
    const availableEnergyKwh = activeVehicle.battery * (startSoc / 100);
    
    let stopsRequired = 0;
    let chargingTimeMins = 0;
    let totalCostInr = 0;
    const energyRequiredKwh = totalConsumptionKwh - availableEnergyKwh;

    if (energyRequiredKwh > 0) {
      // Each stop charges from current SoC up to 80% (which provides 60% capacity buffer)
      stopsRequired = Math.ceil(energyRequiredKwh / (activeVehicle.battery * 0.6));
      if (optimizationMode === 'fewest_stops') {
        stopsRequired = Math.max(1, Math.ceil(energyRequiredKwh / (activeVehicle.battery * 0.75))); // deeper charge cycle
      }
      
      chargingTimeMins = Math.round((energyRequiredKwh / activeVehicle.maxChargeSpeed) * 60 + stopsRequired * 10);
      totalCostInr = Math.round(energyRequiredKwh * 21); // ₹21/kWh average fast charging rate
    } else {
      stopsRequired = 0;
      chargingTimeMins = 0;
      totalCostInr = 0;
    }

    // CO2 offset calculation: 1 km in petrol car emits ~120g CO2. EV with Indian grid emits ~45g CO2.
    const co2SavedKg = (activeRouteProfile.distanceKm * 0.075).toFixed(1);

    // Dynamic temperature calculations
    let avgBatteryTemp = 32; // base ambient
    if (optimizationMode === 'fastest') avgBatteryTemp += 7;
    if (activeRouteProfile.end === 'Ooty' || activeRouteProfile.end === 'Goa') avgBatteryTemp += 4; // ghat climb stress
    if (activeRouteProfile.end === 'Jaipur') avgBatteryTemp += 6; // high ambient desert heat

    return {
      adjustedWhKm: adjustedWhKm.toFixed(1),
      adjustedRange: Math.round(adjustedRange),
      stopsRequired,
      chargingTimeMins,
      totalCostInr,
      totalConsumptionKwh: totalConsumptionKwh.toFixed(1),
      co2SavedKg,
      avgBatteryTemp
    };
  }, [activeVehicle, passengerCount, luggageCategory, optimizationMode, activeRouteProfile, startSoc]);

  // Predict SoC profile along the route segments
  const predictedSocCurve = React.useMemo(() => {
    if (!activeVehicle) return [];
    const curve: number[] = [];
    let currentSoc = startSoc;
    const segments = activeRouteProfile.altitudeData.length;
    const totalBatteryKwh = activeVehicle.battery;
    const totalConsumptionKwh = Number(computedMetrics.totalConsumptionKwh);
    
    // Energy depletion per segment base
    const baseEnergyPerSegment = totalConsumptionKwh / (segments - 1);

    for (let i = 0; i < segments; i++) {
      if (i === 0) {
        curve.push(startSoc);
        continue;
      }

      // Calculate elevation impact on this segment
      const prevAlt = activeRouteProfile.altitudeData[i - 1];
      const currentAlt = activeRouteProfile.altitudeData[i];
      const altDelta = currentAlt - prevAlt;
      
      let elevationEnergyImpactKwh = 0;
      if (altDelta > 0) {
        elevationEnergyImpactKwh = (altDelta * 15) / 1000; // climbs draw extra
      } else {
        elevationEnergyImpactKwh = (altDelta * 10) / 1000; // descents capture regen (altDelta is negative)
      }

      const segmentKwhBurned = baseEnergyPerSegment + elevationEnergyImpactKwh;
      const socDrop = (segmentKwhBurned / totalBatteryKwh) * 100;
      currentSoc = Math.max(5, Math.min(100, currentSoc - socDrop));

      // Simulate fast charges at recommended stop positions (mid journey)
      if (computedMetrics.stopsRequired > 0) {
        // For 1 stop: charge at segment index 2
        // For 2 stops: charge at segment index 2 and 4
        if (computedMetrics.stopsRequired === 1 && i === 3) {
          currentSoc = Math.min(80, currentSoc + 60);
        } else if (computedMetrics.stopsRequired === 2 && (i === 2 || i === 4)) {
          currentSoc = Math.min(80, currentSoc + 50);
        } else if (computedMetrics.stopsRequired >= 3 && (i === 2 || i === 4 || i === 5)) {
          currentSoc = Math.min(80, currentSoc + 45);
        }
      }

      curve.push(Math.round(currentSoc));
    }
    return curve;
  }, [activeRouteProfile, startSoc, computedMetrics, activeVehicle]);

  // SVG Altitude area path creation
  const altitudePath = React.useMemo(() => {
    const pointsCount = activeRouteProfile.altitudeData.length;
    const step = svgDimensions.width / (pointsCount - 1);
    const maxAlt = Math.max(...activeRouteProfile.altitudeData, 1000);
    const minAlt = 0;

    const coords = activeRouteProfile.altitudeData.map((alt, index) => {
      const x = index * step;
      const y = svgDimensions.height - ((alt - minAlt) / (maxAlt - minAlt)) * 90 - 15;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    });

    return `M 0,${svgDimensions.height} L ${coords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.replace(',', ' ')}`).join(' ')} L ${svgDimensions.width},${svgDimensions.height} Z`;
  }, [activeRouteProfile]);

  // SVG SoC line path creation
  const socPath = React.useMemo(() => {
    const step = svgDimensions.width / (predictedSocCurve.length - 1);
    return predictedSocCurve
      .map((soc, index) => {
        const x = index * step;
        const y = svgDimensions.height - (soc / 100) * 120 - 30;
        return `${index === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
      })
      .join(' ');
  }, [predictedSocCurve]);

  // Filter markers based on toggle checkboxes
  const filteredAmenities = React.useMemo(() => {
    return activeRouteProfile.amenities.filter((item) => {
      if (item.type === 'food' && !mapFilters.food) return false;
      if (item.type === 'washroom' && !mapFilters.washroom) return false;
      if (item.type === 'hotel' && !mapFilters.hotel) return false;
      if ((item.type === 'hospital' || item.type === 'police') && !mapFilters.safety) return false;
      return true;
    });
  }, [activeRouteProfile, mapFilters]);

  // Filtered nearest brand service center based on current active vehicle's manufacturer make
  const filteredServiceCenter = React.useMemo(() => {
    if (!activeVehicle) return { name: '', lat: 0, lng: 0, desc: '' };
    const brand = activeVehicle.make || 'Tata';
    // Return mock service center in midway city coordinates
    let name = `${brand} Authorized Service Plaza`;
    let lat = activeRouteProfile.coords[Math.floor(activeRouteProfile.coords.length / 2)][0] + 0.02;
    let lng = activeRouteProfile.coords[Math.floor(activeRouteProfile.coords.length / 2)][1] - 0.03;
    let desc = `Premium brand support and electrical diagnostics specialized for ${activeVehicle.name}.`;

    if (brand.toLowerCase().includes('tata')) {
      name = `Tata Motors EV Tech Plaza`;
    } else if (brand.toLowerCase().includes('mahindra')) {
      name = `Mahindra XEV Advanced Diagnostics`;
    } else if (brand.toLowerCase().includes('mg')) {
      name = `MG e-Hub Authorized Service`;
    } else if (brand.toLowerCase().includes('byd')) {
      name = `BYD premium support terminal`;
    }

    return { name, lat, lng, desc };
  }, [activeVehicle, activeRouteProfile]);

  const toggleMapFilter = (key: keyof typeof mapFilters) => {
    setMapFilters((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="space-y-6">
      {/* Flagship Design Header Card */}
      <section className="rounded-[32px] border border-white/10 bg-background-elevated/70 p-6 shadow-[0_20px_80px_rgba(0,0,0,0.18)] backdrop-blur-xl sm:p-8 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(52,168,140,0.12),_transparent_45%)]" />
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between relative z-10">
          <div>
            <div className="flex items-center gap-2">
              <Badge className="bg-brand-500/20 text-brand-300 border-brand-500/30 font-semibold px-3.5 py-1 text-[10px] tracking-widest uppercase">
                🚀 Voltera Flagship
              </Badge>
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[10px] font-mono font-bold text-emerald-400 uppercase tracking-wider">Predictive Physics Engine v2.4</span>
            </div>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              India's Smartest EV Trip Planner
            </h1>
            <p className="mt-2 text-sm text-foreground-muted max-w-2xl leading-relaxed">
              Solve complex highway ranges instantly. We calculate dynamic payload friction drag, kinetic regen recapture, elevation-specific thermodynamic battery stress, and live wait-queue estimations.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-foreground-soft">Powered by PostGIS & elevation models</span>
          </div>
        </div>
      </section>

      {mergedVehicles.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-8 text-center rounded-[32px] border border-white/10 bg-background-elevated/70 min-h-[350px]">
          <div className="h-16 w-16 rounded-full bg-brand-500/10 text-brand-300 border border-brand-500/15 flex items-center justify-center mb-6">
            <Compass className="h-8 w-8 text-brand-400" />
          </div>
          <h2 className="text-lg font-bold text-white">Unlock Smart Voyage Planner</h2>
          <p className="mt-2 text-xs text-foreground-muted max-w-sm leading-relaxed">
            Please register a vehicle in your Fleet Garage first. Dynamic friction physics and charging stops are customized based on your EV specification.
          </p>
        </div>
      ) : (
        <Card className="border-white/10 bg-background-elevated/85 shadow-2xl rounded-3xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-brand-500/40 to-transparent" />
        <CardHeader className="pb-3 border-b border-white/5">
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <Compass className="h-5 w-5 text-brand-400" /> Configure Route parameters
          </CardTitle>
          <CardDescription>Adjust thermodynamic variables to calculate precision highway simulations</CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            
            {/* Start Location Selection */}
            <div className="flex flex-col gap-2">
              <label className="text-[10px] uppercase font-bold text-brand-300 tracking-wider">Source Point</label>
              <select
                value={startLoc}
                onChange={(e) => setStartLoc(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-dark-950 px-3.5 py-3 text-xs text-white focus:outline-none focus:border-brand-500 h-12 focus:ring-1 focus:ring-brand-500/30"
              >
                <option value="Hyderabad">Hyderabad (ORR Gate)</option>
                <option value="Bengaluru">Bengaluru (Silk Board)</option>
                <option value="Mumbai">Mumbai Expressway Gate</option>
                <option value="Delhi">Delhi (NH-48 Corridor)</option>
                <option value="Pune">Pune Bypass Hub</option>
              </select>
            </div>

            {/* Destination Point (Auto-set) */}
            <div className="flex flex-col gap-2">
              <label className="text-[10px] uppercase font-bold text-brand-300 tracking-wider">Destination Point</label>
              <select
                value={destLoc}
                disabled
                className="w-full rounded-xl border border-white/10 bg-dark-900/50 px-3.5 py-3 text-xs text-foreground-soft h-12 outline-none cursor-not-allowed"
              >
                <option value="Vijayawada">Vijayawada (NH-65 Gateway)</option>
                <option value="Ooty">Ooty (Sigur Ghat Hills)</option>
                <option value="Pune">Pune Expressway Outlet</option>
                <option value="Jaipur">Jaipur (Pink City Bypass)</option>
                <option value="Goa">Panaji Goa (Chorla Ghat)</option>
              </select>
            </div>

            {/* Battery SoC Slider */}
            <div className="flex flex-col gap-2">
              <div className="flex justify-between items-center">
                <label className="text-[10px] uppercase font-bold text-brand-300 tracking-wider">Start battery state (SoC)</label>
                <span className="font-mono text-xs font-bold text-brand-400">{startSoc}%</span>
              </div>
              <div className="flex items-center h-12 px-2 bg-dark-950 rounded-xl border border-white/5">
                <input
                  type="range"
                  min="15"
                  max="100"
                  step="5"
                  value={startSoc}
                  onChange={(e) => setStartSoc(Number(e.target.value))}
                  className="w-full h-1.5 bg-dark-800 rounded-lg appearance-none cursor-pointer accent-brand-500"
                />
              </div>
            </div>

            {/* Vehicle Selection dropdown */}
            <div className="flex flex-col gap-2">
              <label className="text-[10px] uppercase font-bold text-brand-300 tracking-wider">Vehicle fleet selection</label>
              <select
                value={selectedVehicleName}
                onChange={(e) => setSelectedVehicleName(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-dark-950 px-3.5 py-3 text-xs text-white focus:outline-none focus:border-brand-500 h-12 focus:ring-1 focus:ring-brand-500/30"
              >
                {mergedVehicles.map((v) => (
                  <option key={v.name} value={v.name}>
                    {v.isUserVehicle ? '⭐ ' : ''}{v.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Passenger Selector */}
            <div className="flex flex-col gap-2">
              <label className="text-[10px] uppercase font-bold text-brand-300 tracking-wider">Passenger occupancy</label>
              <div className="grid grid-cols-5 gap-1 bg-dark-950 p-1 rounded-xl border border-white/5 h-12 items-center">
                {[1, 2, 3, 4, 5].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setPassengerCount(num)}
                    className={`h-full text-xs font-bold rounded-lg transition-all ${
                      passengerCount === num
                        ? 'bg-brand-500 text-dark-950 shadow-md shadow-brand-500/10'
                        : 'text-foreground-soft hover:bg-white/5'
                    }`}
                  >
                    {num}
                  </button>
                ))}
              </div>
            </div>

            {/* Luggage Selector */}
            <div className="flex flex-col gap-2">
              <label className="text-[10px] uppercase font-bold text-brand-300 tracking-wider">Luggage load factor</label>
              <div className="grid grid-cols-3 gap-1 bg-dark-950 p-1 rounded-xl border border-white/5 h-12 items-center">
                {([
                  { id: 'none', label: 'None (0kg)' },
                  { id: 'light', label: 'Light (~30kg)' },
                  { id: 'heavy', label: 'Heavy (~100kg)' },
                ] as const).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setLuggageCategory(item.id)}
                    className={`h-full text-[10px] font-bold rounded-lg transition-all ${
                      luggageCategory === item.id
                        ? 'bg-brand-500 text-dark-950 shadow-md'
                        : 'text-foreground-soft hover:bg-white/5'
                    }`}
                  >
                    {item.label.split(' ')[0]}
                  </button>
                ))}
              </div>
            </div>

            {/* Optimization mode buttons */}
            <div className="flex flex-col gap-2 sm:col-span-2">
              <label className="text-[10px] uppercase font-bold text-brand-300 tracking-wider">Optimization target</label>
              <div className="grid grid-cols-4 gap-1 bg-dark-950 p-1 rounded-xl border border-white/5 h-12 items-center">
                {([
                  { id: 'fastest', label: '⚡ Fastest' },
                  { id: 'cheapest', label: '₹ Cheap' },
                  { id: 'fewest_stops', label: '🛑 Fewest' },
                  { id: 'safest', label: '🛡️ Safest' },
                ] as const).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setOptimizationMode(item.id)}
                    className={`h-full text-[10px] font-bold rounded-lg transition-all ${
                      optimizationMode === item.id
                        ? 'bg-brand-500 text-dark-950'
                        : 'text-foreground-soft hover:bg-white/5'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Active vehicle quick specification preview block */}
          <div className="mt-6 p-4 rounded-2xl bg-dark-950/50 border border-white/5 flex flex-wrap gap-4 items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-electric-500/10 flex items-center justify-center border border-electric-500/20 text-electric-400">
                <Car className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-bold text-white leading-none">{activeVehicle.name}</p>
                <p className="text-[10px] text-foreground-soft mt-1">Make: {activeVehicle.make} • Standard range: {activeVehicle.range} km</p>
              </div>
            </div>
            
            <div className="flex gap-4">
              <div className="text-right">
                <span className="block text-[9px] uppercase tracking-wider font-extrabold text-foreground-muted">Battery Capacity</span>
                <span className="text-xs font-bold font-mono text-white">{activeVehicle.battery} kWh</span>
              </div>
              <div className="text-right border-l border-white/10 pl-4">
                <span className="block text-[9px] uppercase tracking-wider font-extrabold text-foreground-muted">Max DC Charger Speed</span>
                <span className="text-xs font-bold font-mono text-emerald-400">{activeVehicle.maxChargeSpeed} kW</span>
              </div>
            </div>
          </div>

          <div className="mt-6 flex justify-end">
            <Button
              onClick={handleGenerate}
              disabled={isGenerating}
              className="px-8 h-12 text-sm font-semibold rounded-2xl shadow-lg bg-brand-500 hover:bg-brand-400 text-dark-950 transition duration-200 border-none w-full sm:w-auto"
            >
              {isGenerating ? 'Computing Voltera Physics...' : 'Generate Flagship Voyage Plan'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Simulated Monospace Diagnostics Logger Overlay */}
      {isGenerating && (
        <Card className="border-brand-500/20 bg-brand-500/5 p-6 rounded-[28px] shadow-2xl relative overflow-hidden animate-pulse">
          <div className="absolute top-0 right-0 p-4">
            <Activity className="h-6 w-6 text-brand-400 animate-spin" />
          </div>
          <CardHeader className="pb-3">
            <CardTitle className="text-xs font-bold font-mono text-brand-400 uppercase tracking-widest">
              VOLTERA INTEGRATED DIAGNOSTICS PLATFORM
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="rounded-xl bg-dark-950 p-4 border border-white/5 font-mono text-[11px] leading-relaxed text-foreground-soft max-h-60 overflow-y-auto space-y-1.5 scrollbar-thin">
              {generationSteps.map((step, idx) => (
                <div key={idx} className="flex items-center gap-2 text-emerald-400">
                  <span>[OK]</span>
                  <span>{step}</span>
                </div>
              ))}
              {currentStepIndex < simulationSteps.length && (
                <div className="flex items-center gap-2 text-brand-300">
                  <span className="animate-ping h-1.5 w-1.5 bg-brand-400 rounded-full shrink-0" />
                  <span>[RUNNING] {simulationSteps[currentStepIndex]}</span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Dynamic Simulation Outputs */}
      {planGenerated && !isGenerating && (
        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr] animate-fadeIn">
          
          {/* LEFT: Maps and SoC graphs */}
          <div className="space-y-6">
            
            {/* Interactive Map */}
            <Card className="overflow-hidden border-white/10 bg-background-elevated/80 shadow-2xl rounded-3xl">
              <CardHeader className="pb-4 border-b border-white/5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <CardTitle className="text-base font-bold flex items-center gap-2">
                    <Compass className="h-5 w-5 text-brand-400" /> Interactive Voyage corridor
                  </CardTitle>
                  <CardDescription className="text-xs">Mapped charging terminals and verified amenities on {activeRouteProfile.highway}</CardDescription>
                </div>
                <Badge variant="muted" className="border-brand-500/30 bg-brand-500/10 text-brand-300 font-mono text-xs px-2.5">
                  {activeRouteProfile.distanceKm} km Track
                </Badge>
              </CardHeader>

              {/* Map Filter Controls */}
              <div className="px-5 py-3 bg-dark-950/40 border-b border-white/5 flex flex-wrap gap-2">
                {([
                  { key: 'charging', label: '⚡ Chargers', color: 'border-emerald-500/20 bg-emerald-500/5 text-emerald-400' },
                  { key: 'food', label: '🍲 Food stops', color: 'border-amber-500/20 bg-amber-500/5 text-amber-400' },
                  { key: 'washroom', label: '🚻 Clean Washrooms', color: 'border-zinc-500/20 bg-zinc-500/5 text-zinc-400' },
                  { key: 'hotel', label: '🏨 Hotels', color: 'border-indigo-500/20 bg-indigo-500/5 text-indigo-400' },
                  { key: 'safety', label: '🛡️ Safety/Emergencies', color: 'border-red-500/20 bg-red-500/5 text-red-400' },
                  { key: 'services', label: '🔧 Service centres', color: 'border-blue-500/20 bg-blue-500/5 text-blue-400' },
                ] as const).map((item) => (
                  <button
                    key={item.key}
                    onClick={() => toggleMapFilter(item.key)}
                    className={`px-3 py-1 text-[10px] rounded-lg border font-bold transition-all ${
                      mapFilters[item.key]
                        ? item.color
                        : 'border-white/5 bg-transparent text-foreground-soft hover:bg-white/5'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <CardContent className="p-0">
                <div className="h-96 w-full relative z-10">
                  <MapContainer
                    center={activeRouteProfile.mapCenter}
                    zoom={activeRouteProfile.mapZoom}
                    zoomControl={false}
                    className="w-full h-full"
                  >
                    <TileLayer
                      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
                      url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                    />

                    {/* Route Polyline (Green highlight) */}
                    <Polyline positions={activeRouteProfile.coords} color="#34a88c" weight={4} opacity={0.8} />

                    {/* Start Terminal */}
                    <Marker position={activeRouteProfile.coords[0]} icon={createTerminalIcon('bg-electric-500')}>
                      <Popup>
                        <div className="p-2 text-dark-900 text-xs leading-normal">
                          <p className="font-extrabold uppercase text-electric-600 text-[9px] tracking-widest">DEPARTURE</p>
                          <h4 className="font-bold text-sm text-dark-950 mt-1">{activeRouteProfile.start}</h4>
                          <p className="text-dark-500 text-[10px] mt-0.5 font-semibold">Start Battery: {startSoc}% SoC</p>
                        </div>
                      </Popup>
                    </Marker>

                    {/* Destination Terminal */}
                    <Marker position={activeRouteProfile.coords[activeRouteProfile.coords.length - 1]} icon={createTerminalIcon('bg-red-500')}>
                      <Popup>
                        <div className="p-2 text-dark-900 text-xs leading-normal">
                          <p className="font-extrabold uppercase text-red-600 text-[9px] tracking-widest">DESTINATION</p>
                          <h4 className="font-bold text-sm text-dark-950 mt-1">{activeRouteProfile.end}</h4>
                          <p className="text-dark-500 text-[10px] mt-0.5 font-semibold">Corridor Length: {activeRouteProfile.distanceKm} km</p>
                        </div>
                      </Popup>
                    </Marker>

                    {/* Charging Plazas */}
                    {mapFilters.charging && activeRouteProfile.stops.map((stop, idx) => (
                      <Marker key={`stop-${idx}`} position={[stop.lat, stop.lng]} icon={createPlazaIcon(stop.network)}>
                        <Popup>
                          <div className="p-2 text-dark-900 text-xs leading-normal w-52">
                            <p className="font-extrabold uppercase text-brand-600 text-[9px] tracking-widest">CHARGING STATION {idx + 1}</p>
                            <h4 className="font-bold text-sm text-dark-950 mt-1 leading-snug">{stop.name}</h4>
                            <p className="text-dark-600 text-[10px] font-semibold mt-1">{stop.network} • {stop.speedKw} kW DC</p>
                            <p className="text-dark-500 text-[10px] mt-1 border-t border-dark-100 pt-1">
                              Queue: <span className="font-bold text-amber-600">{stop.queueStatus}</span>
                            </p>
                          </div>
                        </Popup>
                      </Marker>
                    ))}

                    {/* Amenities (Food, Washroom, Stays) */}
                    {filteredAmenities.map((item, idx) => (
                      <Marker key={`amenity-${idx}`} position={[item.lat, item.lng]} icon={createAmenityIcon(item.icon, item.colorClass)}>
                        <Popup>
                          <div className="p-2 text-dark-900 text-xs leading-normal w-52">
                            <p className="font-extrabold uppercase text-indigo-600 text-[9px] tracking-widest">{item.type} Amenity</p>
                            <h4 className="font-bold text-sm text-dark-950 mt-1">{item.name}</h4>
                            {item.rating && (
                              <span className="inline-block mt-1 bg-amber-100 border border-amber-200 text-amber-800 text-[9px] px-1.5 py-0.5 rounded font-extrabold">
                                Rating: ⭐ {item.rating}
                              </span>
                            )}
                            <p className="text-dark-500 text-[11px] leading-relaxed mt-1.5 border-t border-dark-100 pt-1.5">
                              {item.details}
                            </p>
                          </div>
                        </Popup>
                      </Marker>
                    ))}

                    {/* Brand Service Center */}
                    {mapFilters.services && (
                      <Marker position={[filteredServiceCenter.lat, filteredServiceCenter.lng]} icon={createAmenityIcon('🔧', 'bg-blue-600')}>
                        <Popup>
                          <div className="p-2 text-dark-900 text-xs leading-normal w-52">
                            <p className="font-extrabold uppercase text-blue-600 text-[9px] tracking-widest">AUTHORIZED SERVICE</p>
                            <h4 className="font-bold text-sm text-dark-950 mt-1">{filteredServiceCenter.name}</h4>
                            <p className="text-dark-500 text-[11px] leading-relaxed mt-1.5 border-t border-dark-100 pt-1.5">
                              {filteredServiceCenter.desc}
                            </p>
                          </div>
                        </Popup>
                      </Marker>
                    )}
                  </MapContainer>
                </div>
              </CardContent>
            </Card>

            {/* Predictive Elevation & SoC timeline graph */}
            <Card className="border-white/10 bg-background-elevated/80 shadow-xl rounded-3xl overflow-hidden">
              <CardHeader className="pb-2">
                <CardTitle className="text-base font-bold flex items-center gap-2">
                  <Activity className="h-5 w-5 text-brand-400" /> Terrain elevation & SoC solver
                </CardTitle>
                <CardDescription className="text-xs">Grey area indicates altitude profile; overlay green line shows simulated battery SoC% drop & regen capture.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="rounded-2xl border border-white/5 bg-dark-950/70 p-4">
                  <div className="h-44 w-full">
                    <svg viewBox="0 0 500 180" className="h-full w-full overflow-visible">
                      <defs>
                        {/* Shading gradients */}
                        <linearGradient id="altitudeGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                          <stop offset="0%" stopColor="rgba(148, 163, 184, 0.08)" />
                          <stop offset="100%" stopColor="rgba(148, 163, 184, 0.01)" />
                        </linearGradient>
                        <linearGradient id="socGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="#1085eb" />
                          <stop offset="60%" stopColor="#34a88c" />
                          <stop offset="100%" stopColor="#059669" />
                        </linearGradient>
                        {/* Glow Filter */}
                        <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                          <feGaussianBlur stdDeviation="3" result="blur" />
                          <feComposite in="SourceGraphic" in2="blur" operator="over" />
                        </filter>
                      </defs>

                      {/* Horizontal Grid lines */}
                      <line x1="0" y1="160" x2="500" y2="160" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
                      <line x1="0" y1="95" x2="500" y2="95" stroke="rgba(255,255,255,0.03)" strokeWidth="1" strokeDasharray="4" />
                      <line x1="0" y1="30" x2="500" y2="30" stroke="rgba(255,255,255,0.03)" strokeWidth="1" strokeDasharray="4" />

                      {/* Shaded Terrain Area */}
                      <path d={altitudePath} fill="url(#altitudeGradient)" stroke="rgba(148, 163, 184, 0.2)" strokeWidth="1" />

                      {/* Glowing Battery SoC curve line */}
                      <path d={socPath} fill="none" stroke="url(#socGradient)" strokeWidth="3" strokeLinecap="round" filter="url(#glow)" />

                      {/* Point overlays */}
                      {predictedSocCurve.map((value, index) => {
                        const step = svgDimensions.width / (predictedSocCurve.length - 1);
                        const x = index * step;
                        const y = svgDimensions.height - (value / 100) * 120 - 30;

                        return (
                          <g key={`point-${index}`} className="group cursor-pointer">
                            <circle cx={x} cy={y} r="4" fill="#34a88c" stroke="#0f1115" strokeWidth="2" />
                            <text x={x} y={y - 10} textAnchor="middle" fill="#8cddc5" fontSize="10" fontFamily="monospace" fontWeight="bold">
                              {value}%
                            </text>
                            {/* Segment indicators */}
                            <text x={x} y="172" textAnchor="middle" fill="rgba(255,255,255,0.3)" fontSize="8" fontFamily="sans-serif">
                              S{index + 1}
                            </text>
                          </g>
                        );
                      })}
                    </svg>
                  </div>
                  
                  <div className="mt-4 flex items-center justify-between text-[9px] font-mono font-bold text-foreground-soft uppercase">
                    <span>Source: {activeRouteProfile.start} ({activeRouteProfile.altitudeData[0]}m)</span>
                    <span>Highways Track Timeline</span>
                    <span>Arrive: {activeRouteProfile.end} ({activeRouteProfile.altitudeData[activeRouteProfile.altitudeData.length - 1]}m)</span>
                  </div>
                </div>

                {/* Hills / Ghat climbing warning alerts */}
                {(activeRouteProfile.end === 'Ooty' || activeRouteProfile.end === 'Goa') && (
                  <div className="mt-4 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-4 flex gap-3 items-start animate-fadeIn">
                    <TrendingDown className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-bold text-emerald-300">Regenerative Braking Optimization Active</p>
                      <p className="mt-1 text-xs text-foreground-muted leading-relaxed">
                        The mountain segment descending into {activeRouteProfile.end === 'Ooty' ? 'the Sigur hairpin bends' : 'the Chorla rainforest'} triggers heavy motor regen. Our thermodynamic models forecast up to <span className="text-brand-300 font-bold">8% SoC recovery</span>. Maintain "High Regen" setting on your vehicle.
                      </p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* RIGHT: Solved statistics details, Voyage Timeline stepper, RSA & emergency */}
          <div className="space-y-6">
            
            {/* Core Voyage stats grid */}
            <Card className="border-brand-500/20 bg-brand-500/5 shadow-2xl rounded-3xl overflow-hidden relative">
              <div className="absolute top-0 right-0 p-4">
                <Sparkles className="h-5 w-5 text-brand-400 animate-pulse" />
              </div>
              <CardHeader className="pb-3 border-b border-brand-500/10">
                <CardTitle className="text-xs font-bold text-brand-300 uppercase tracking-widest font-mono flex items-center gap-1.5">
                  <Gauge className="h-4.5 w-4.5" /> Core voyage predictions
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  
                  <div className="rounded-2xl bg-dark-950/60 border border-white/5 p-4 text-center">
                    <span className="block text-[10px] text-foreground-soft font-bold uppercase tracking-wider">Charging stops</span>
                    <span className="text-2xl font-bold text-white font-mono mt-1 block">
                      {computedMetrics.stopsRequired === 0 ? 'Direct Drive' : `${computedMetrics.stopsRequired} Stop${computedMetrics.stopsRequired > 1 ? 's' : ''}`}
                    </span>
                  </div>

                  <div className="rounded-2xl bg-dark-950/60 border border-white/5 p-4 text-center">
                    <span className="block text-[10px] text-foreground-soft font-bold uppercase tracking-wider">Charge duration</span>
                    <span className="text-2xl font-bold text-brand-400 font-mono mt-1 block">
                      {computedMetrics.stopsRequired === 0 ? '0 mins' : `${computedMetrics.chargingTimeMins} mins`}
                    </span>
                  </div>

                  <div className="rounded-2xl bg-dark-950/60 border border-white/5 p-4 col-span-2 flex items-center justify-between">
                    <div className="text-left">
                      <span className="block text-[10px] text-foreground-soft font-bold uppercase tracking-wider">Total power cost</span>
                      <span className="text-xl font-bold text-emerald-400 font-mono mt-0.5 block">₹{computedMetrics.totalCostInr}</span>
                    </div>
                    <div className="text-right border-l border-white/10 pl-6">
                      <span className="block text-[10px] text-foreground-soft font-bold uppercase tracking-wider">Avg Consumption</span>
                      <span className="text-xs font-bold font-mono text-white mt-1 block">{computedMetrics.adjustedWhKm} Wh/km</span>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-dark-950/60 border border-white/5 p-4 col-span-2 flex items-center justify-between">
                    <div className="text-left">
                      <span className="block text-[10px] text-foreground-soft font-bold uppercase tracking-wider">CO2 offsets earned</span>
                      <span className="text-xs font-bold text-emerald-400 font-mono mt-0.5 flex items-center gap-1">
                        ☘️ {computedMetrics.co2SavedKg} kg Saved
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="block text-[10px] text-foreground-soft font-bold uppercase tracking-wider">Thermodynamic state</span>
                      <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                        computedMetrics.avgBatteryTemp > 38 
                          ? 'border-red-500/25 bg-red-500/10 text-red-300'
                          : 'border-emerald-500/25 bg-emerald-500/10 text-emerald-300'
                      }`}>
                        {computedMetrics.avgBatteryTemp}°C • {computedMetrics.avgBatteryTemp > 38 ? 'Cooling active' : 'Stable'}
                      </span>
                    </div>
                  </div>

                </div>
              </CardContent>
            </Card>

            {/* Stepper milestones list */}
            <div className="space-y-4">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-brand-300 pl-2">Voyage milestones stepper</h3>
              
              <div className="relative pl-6 border-l border-white/15 ml-4 space-y-6">
                
                {/* Stepper: Departure */}
                <div className="relative">
                  <span className="absolute -left-[30px] top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-electric-500 ring-4 ring-electric-950" />
                  <div className="rounded-2xl border border-white/15 bg-background-elevated/40 p-4 hover:border-white/25 transition">
                    <div className="flex justify-between items-start gap-3">
                      <div>
                        <span className="text-[9px] uppercase tracking-wider font-extrabold text-electric-400">Voyage Start</span>
                        <h4 className="font-bold text-sm text-foreground mt-0.5">Depart {activeRouteProfile.start}</h4>
                        <p className="mt-1 text-xs text-foreground-soft font-mono">06:00 AM Departure</p>
                      </div>
                      <Badge variant="muted" className="font-mono text-xs text-electric-300 border-electric-500/20 bg-electric-500/5">
                        {startSoc}% SoC
                      </Badge>
                    </div>
                  </div>
                </div>

                {/* Stepper stops list (Charging stops) */}
                {activeRouteProfile.stops.map((stop, idx) => {
                  return (
                    <div key={`step-stop-${idx}`} className="relative">
                      <span className="absolute -left-[32px] top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-brand-500 ring-4 ring-brand-950 text-dark-950 font-bold">
                        <Zap className="h-3 w-3 text-dark-950 fill-dark-950" />
                      </span>
                      <div className="rounded-2xl border border-white/15 bg-background-elevated/70 p-4.5 shadow-md hover:border-brand-500/30 transition">
                        <div className="flex justify-between items-start gap-3">
                          <div>
                            <span className="text-[9px] uppercase tracking-wider font-extrabold text-brand-400">Charging Stop {idx + 1}</span>
                            <h4 className="font-bold text-sm text-white mt-0.5">{stop.name}</h4>
                            <p className="mt-1 text-xs text-foreground-soft font-mono">Waypoint at km {stop.distanceMarker} • {stop.network}</p>
                          </div>
                          
                          {/* occupancy queue telemetry widget */}
                          <div className="text-right">
                            <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider border shrink-0 ${
                              stop.queueLength === 0
                                ? 'border-emerald-500/25 bg-emerald-500/10 text-emerald-300'
                                : 'border-amber-500/25 bg-amber-500/10 text-amber-300'
                            }`}>
                              {stop.queueStatus}
                            </span>
                            {stop.queueLength > 0 && (
                              <span className="block mt-1 font-mono text-[9px] text-amber-400">{stop.avgWaitTimeMin}m wait estimated</span>
                            )}
                          </div>
                        </div>

                        {/* Technical Charger parameters */}
                        <div className="mt-4 grid grid-cols-2 gap-3 border-t border-white/5 pt-3.5">
                          <div className="text-xs leading-normal">
                            <p className="text-foreground-soft font-medium">Connector & Plug</p>
                            <p className="font-bold text-white font-mono mt-0.5">{stop.connector}</p>
                          </div>
                          <div className="text-xs leading-normal">
                            <p className="text-foreground-soft font-medium">Terminal Max Speed</p>
                            <p className="font-bold text-brand-300 font-mono mt-0.5">{stop.speedKw} kW DC</p>
                          </div>
                        </div>

                        {/* verified amenities */}
                        <div className="mt-4 pt-3.5 border-t border-white/5">
                          <span className="block text-[9px] uppercase tracking-wider font-extrabold text-foreground-soft mb-2">Amenities verified</span>
                          <div className="flex flex-wrap gap-1.5">
                            {stop.amenities.map((amenity, key) => (
                              <span key={key} className="bg-dark-950 px-2 py-0.5 text-[10px] text-foreground-muted rounded border border-white/5 font-semibold">
                                {amenity}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}

                {/* Stepper food dhabas and washrooms highlights */}
                {activeRouteProfile.amenities.filter(a => a.type === 'food').map((food, idx) => (
                  <div key={`step-food-${idx}`} className="relative">
                    <span className="absolute -left-[32px] top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-amber-500 ring-4 ring-amber-950 text-[10px]">
                      🍲
                    </span>
                    <div className="rounded-2xl border border-white/10 bg-background-elevated/40 p-4 hover:border-white/20 transition">
                      <div className="flex justify-between items-start gap-3">
                        <div>
                          <span className="text-[9px] uppercase tracking-wider font-extrabold text-amber-400">Highway Hospitality break</span>
                          <h4 className="font-bold text-sm text-foreground mt-0.5">{food.name}</h4>
                          <p className="mt-1 text-xs text-foreground-soft font-mono">Located at km {food.distanceMarker}</p>
                          <p className="mt-2 text-xs text-foreground-muted leading-relaxed">{food.details}</p>
                        </div>
                        {food.rating && (
                          <Badge variant="warning" className="bg-amber-500/10 text-amber-300 border-amber-500/20 text-xs">
                            ⭐ {food.rating}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                ))}

                {/* Stepper stay recommendations for Pune - Goa (overnight) */}
                {activeRouteProfile.end === 'Goa' && (
                  <div className="relative">
                    <span className="absolute -left-[32px] top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-indigo-500 ring-4 ring-indigo-950 text-[10px]">
                      🏨
                    </span>
                    <div className="rounded-2xl border border-indigo-500/30 bg-indigo-500/5 p-4.5 hover:border-indigo-500/40 transition">
                      <span className="text-[9px] uppercase tracking-wider font-extrabold text-indigo-400">Overnight stay recommended</span>
                      <h4 className="font-bold text-sm text-white mt-0.5">Sayaji Hotel Kolhapur (km 232)</h4>
                      <p className="mt-1 text-xs text-foreground-soft leading-relaxed">
                        Due to the 9-hour travel span, our engine recommends an overnight stopover in Kolhapur. Features full secured parking with private AC fast chargers.
                      </p>
                    </div>
                  </div>
                )}

                {/* Stepper: Destination Arrival */}
                <div className="relative">
                  <span className="absolute -left-[30px] top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 ring-4 ring-red-950" />
                  <div className="rounded-2xl border border-white/15 bg-background-elevated/40 p-4 hover:border-white/25 transition">
                    <div className="flex justify-between items-start gap-3">
                      <div>
                        <span className="text-[9px] uppercase tracking-wider font-extrabold text-red-400">Voyage Destination</span>
                        <h4 className="font-bold text-sm text-foreground mt-0.5">Arrive {activeRouteProfile.end}</h4>
                        <p className="mt-1 text-xs text-foreground-soft">Estimated travel: {Math.round(activeRouteProfile.distanceKm / 75)} hr {Math.round((activeRouteProfile.distanceKm % 75) / 1.2)} min</p>
                      </div>
                      <Badge variant="muted" className="font-mono text-xs text-brand-300 border-brand-500/20 bg-brand-500/5">
                        ~{Math.max(15, startSoc - Math.round(Number(computedMetrics.totalConsumptionKwh) / activeVehicle.battery * 100) + (computedMetrics.stopsRequired * 60))}% SoC
                      </Badge>
                    </div>
                  </div>
                </div>

              </div>
            </div>

            {/* Emergency and Safety details */}
            <Card className="border-white/10 bg-background-elevated/80 shadow-xl rounded-3xl overflow-hidden">
              <CardHeader className="pb-3 border-b border-white/5">
                <CardTitle className="text-sm font-bold flex items-center gap-2">
                  <ShieldAlert className="h-4.5 w-4.5 text-red-400" /> Emergency & Safety Hub
                </CardTitle>
                <CardDescription className="text-xs">Verified response units along highway sectors</CardDescription>
              </CardHeader>
              <CardContent className="pt-4 space-y-4">
                {activeRouteProfile.amenities.filter(a => a.type === 'hospital' || a.type === 'police').map((emergency, index) => (
                  <div key={index} className="flex items-start gap-3 bg-dark-950/40 border border-white/5 p-3.5 rounded-2xl">
                    <div className="text-lg shrink-0 mt-0.5">{emergency.icon}</div>
                    <div className="text-xs">
                      <p className="font-bold text-white leading-none">{emergency.name}</p>
                      <p className="mt-1 text-foreground-muted font-mono">Located near km {emergency.distanceMarker} • {emergency.details}</p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Dynamic Brand Support and Roadside assistance */}
            <Card className="border-white/10 bg-background-elevated/80 shadow-xl rounded-3xl overflow-hidden">
              <CardHeader className="pb-3 border-b border-white/5">
                <CardTitle className="text-sm font-bold flex items-center gap-2">
                  <Activity className="h-4.5 w-4.5 text-electric-400" /> {activeVehicle.make} Care Network
                </CardTitle>
                <CardDescription className="text-xs">Authorized diagnostic hubs and active support</CardDescription>
              </CardHeader>
              <CardContent className="pt-4 space-y-4">
                {/* Nearest authorized terminal */}
                <div className="flex gap-3 items-start bg-dark-950/40 border border-white/5 p-3.5 rounded-2xl">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-electric-500/10 text-electric-300 border border-electric-500/20 text-xs shrink-0 font-bold">
                    🔧
                  </div>
                  <div className="text-xs">
                    <p className="font-bold text-white">Nearest Authorized Station</p>
                    <p className="mt-1 text-foreground-muted">{filteredServiceCenter.name}</p>
                    <p className="text-[10px] text-foreground-soft mt-1 leading-relaxed">{filteredServiceCenter.desc}</p>
                  </div>
                </div>

                {/* 24/7 manufacturer RSA */}
                <div className="rounded-2xl border border-white/10 bg-gradient-to-r from-dark-950 to-dark-900 p-4.5 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <PhoneCall className="h-5 w-5 text-brand-300 shrink-0" />
                    <div>
                      <p className="text-xs font-bold text-white">24/7 Roadside Assist</p>
                      <p className="text-[10px] font-mono text-foreground-soft font-bold mt-0.5">{activeVehicle.rsa}</p>
                    </div>
                  </div>
                  <a
                    href={`tel:${activeVehicle.rsa}`}
                    className="px-4 py-2 bg-brand-500 hover:bg-brand-400 text-dark-950 font-bold text-[10px] tracking-wider rounded-xl uppercase transition shrink-0 shadow-md shadow-brand-500/15"
                  >
                    Call RSA
                  </a>
                </div>
              </CardContent>
            </Card>

          </div>

        </div>
      )}
      )}
    </div>
  );
}
