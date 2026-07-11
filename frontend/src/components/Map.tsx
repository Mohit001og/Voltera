import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import MarkerClusterGroup from 'react-leaflet-cluster';
import { Navigation, MapPin, Clock, ShieldAlert, Cloud, HelpCircle } from 'lucide-react';
import { Station } from '../types/station';

interface MapProps {
  stations: Station[];
  selectedStation: Station | null;
  onSelectStation: (station: Station) => void;
  userLocation: [number, number] | null;
  setUserLocation: (coords: [number, number]) => void;
}

interface City {
  name: string;
  coords: [number, number];
  weather: string;
  traffic: string;
  highway: string;
}

const CITIES: City[] = [
  { name: 'Hyderabad', coords: [17.3850, 78.4867], weather: '34°C • Sunny', traffic: 'Moderate (ORR clear)', highway: 'NH-44 / NH-65' },
  { name: 'Bengaluru', coords: [12.9716, 77.5946], weather: '24°C • Drizzle', traffic: 'Heavy near Silk Board', highway: 'NH-44 / NH-48' },
  { name: 'Chennai', coords: [13.0827, 80.2707], weather: '32°C • Humid', traffic: 'Clear on Anna Salai', highway: 'NH-48 / NH-16' },
  { name: 'Mumbai', coords: [19.0760, 72.8777], weather: '29°C • Monsoon Rain', traffic: 'Slow near WEH', highway: 'NE-1 (Expressway)' },
  { name: 'Delhi', coords: [28.6139, 77.2090], weather: '38°C • Hazy', traffic: 'Heavy delay at DND', highway: 'NH-44 / NE-3' },
  { name: 'Pune', coords: [18.5204, 73.8567], weather: '27°C • Overcast', traffic: 'Slow at Katraj', highway: 'NH-48 (bypass)' },
  { name: 'Vijayawada', coords: [16.5062, 80.6480], weather: '33°C • Clear', traffic: 'Moderate at Benz Circle', highway: 'NH-16 / NH-65' },
  { name: 'Vizag', coords: [17.6868, 83.2185], weather: '30°C • Coastal Breeze', traffic: 'Clear on Beach Road', highway: 'NH-16' },
  { name: 'Tirupati', coords: [13.6288, 79.4192], weather: '31°C • Bright', traffic: 'Clear hill ascent', highway: 'NH-71' },
  { name: 'Warangal', coords: [17.9689, 79.5941], weather: '35°C • Sunny', traffic: 'Light city traffic', highway: 'NH-163' },
  { name: 'Nagpur', coords: [21.1458, 79.0882], weather: '36°C • Clear', traffic: 'Smooth on Wardha Rd', highway: 'NH-44 / NH-53' },
];

interface AmenityMarker {
  id: string;
  name: string;
  type: 'parking' | 'restaurant' | 'washroom' | 'hotel' | 'police' | 'hospital';
  latitude: number;
  longitude: number;
  detail: string;
}

const getMockAmenities = (centerLat: number, centerLng: number): AmenityMarker[] => [
  { id: 'am-1', name: 'Grand Highway Dhaba', type: 'restaurant', latitude: centerLat + 0.015, longitude: centerLng + 0.012, detail: 'Pure Veg, clay oven roti & chai' },
  { id: 'am-2', name: 'RWA Rest Area & Clean Washrooms', type: 'washroom', latitude: centerLat - 0.012, longitude: centerLng + 0.021, detail: 'Sanitized bathrooms, diaper changing room' },
  { id: 'am-3', name: 'Secured EV Parking plaza', type: 'parking', latitude: centerLat + 0.022, longitude: centerLng - 0.015, detail: '24/7 guard, floodlit terminal with CCTV' },
  { id: 'am-4', name: 'Highway Regency Inn', type: 'hotel', latitude: centerLat - 0.020, longitude: centerLng - 0.010, detail: 'Premium overnight lodging & backup power' },
  { id: 'am-5', name: 'Highway Police Patrol Post', type: 'police', latitude: centerLat + 0.005, longitude: centerLng + 0.025, detail: 'Emergency helpline & interceptor vehicle' },
  { id: 'am-6', name: 'LifeCare Emergency Hospital', type: 'hospital', latitude: centerLat - 0.008, longitude: centerLng - 0.022, detail: '24/7 medical response, oxygen & ambulance' },
];

// Custom DivIcon generator to display premium status-coded pins styled with TailwindCSS
const createStationIcon = (status: string) => {
  let colorClass = '';
  switch (status.toUpperCase()) {
    case 'AVAILABLE':
      colorClass = 'bg-brand-500 ring-brand-500/20';
      break;
    case 'IN_USE':
      colorClass = 'bg-electric-500 ring-electric-500/20';
      break;
    case 'OFFLINE':
      colorClass = 'bg-dark-600 ring-dark-700/20';
      break;
    case 'PLANNED':
      colorClass = 'bg-amber-500 ring-amber-500/20';
      break;
    default:
      colorClass = 'bg-dark-700 ring-dark-800/20';
  }

  return L.divIcon({
    html: `<div class="relative flex items-center justify-center w-8 h-8">
             <span class="absolute inline-flex w-full h-full rounded-full opacity-35 ${
               status.toUpperCase() === 'AVAILABLE' ? 'animate-ping' : ''
             } ${colorClass.split(' ')[0]}"></span>
             <span class="relative inline-flex rounded-full h-4 w-4 border-2 border-dark-950 shadow-md ${colorClass}"></span>
           </div>`,
    className: 'custom-leaflet-icon',
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -10]
  });
};

const createAmenityIcon = (type: string) => {
  let color = 'bg-dark-600';
  let char = '🎒';
  switch (type) {
    case 'restaurant': color = 'bg-amber-600'; char = '🍲'; break;
    case 'washroom': color = 'bg-zinc-600'; char = '🚻'; break;
    case 'parking': color = 'bg-blue-600'; char = '🅿️'; break;
    case 'hotel': color = 'bg-indigo-600'; char = '🏨'; break;
    case 'police': color = 'bg-slate-700'; char = '👮'; break;
    case 'hospital': color = 'bg-red-600'; char = '🏥'; break;
  }
  return L.divIcon({
    html: `<div class="flex items-center justify-center w-7 h-7 rounded-full border border-white text-xs shadow-md ${color}">
             <span>${char}</span>
           </div>`,
    className: 'custom-amenity-icon',
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    popupAnchor: [0, -10]
  });
};

// Custom DivIcon representing the driver's current position
const createUserLocationIcon = () => {
  return L.divIcon({
    html: `<div class="relative flex items-center justify-center w-10 h-10">
             <span class="absolute inline-flex w-full h-full rounded-full opacity-35 animate-ping bg-blue-500"></span>
             <span class="relative inline-flex rounded-full h-4 w-4 border-2 border-white shadow-lg bg-blue-600"></span>
           </div>`,
    className: 'user-location-icon',
    iconSize: [40, 40],
    iconAnchor: [20, 20]
  });
};

// Map Sub-controller to handle camera pans dynamically
function MapController({
  selectedStation,
  userLocation,
  selectedCity,
}: {
  selectedStation: Station | null;
  userLocation: [number, number] | null;
  selectedCity: City;
}) {
  const map = useMap();

  // Fly to selected station coordinates
  useEffect(() => {
    if (selectedStation) {
      map.flyTo([selectedStation.latitude, selectedStation.longitude], 15, {
        duration: 1.5,
      });
    }
  }, [selectedStation, map]);

  // Fly to selected city center coordinates
  useEffect(() => {
    if (selectedCity && !selectedStation) {
      map.flyTo(selectedCity.coords, 13, {
        duration: 1.5,
      });
    }
  }, [selectedCity, map, selectedStation]);

  // Fly to current location coordinates when set
  useEffect(() => {
    if (userLocation && !selectedStation) {
      map.setView(userLocation, 12);
    }
  }, [userLocation, map, selectedStation]);

  return null;
}

export default function Map({
  stations,
  selectedStation,
  onSelectStation,
  userLocation,
  setUserLocation,
}: MapProps) {
  const defaultCity = CITIES[0]; // Hyderabad, India
  const [selectedCity, setSelectedCity] = useState<City>(defaultCity);
  const defaultZoom = 12;

  // Filter Toggles for Highway Amenities
  const [activeFilters, setActiveFilters] = useState<Record<string, boolean>>({
    parking: true,
    restaurant: true,
    washroom: true,
    hotel: false,
    police: true,
    hospital: true,
  });

  const toggleFilter = (filter: string) => {
    setActiveFilters((current) => ({ ...current, [filter]: !current[filter] }));
  };

  // Uses Geolocation API to lock in the driver's coordinate position
  const findMyLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setUserLocation([latitude, longitude]);
      },
      () => {
        alert('Unable to fetch your current location. Panning to Hyderabad.');
      }
    );
  };

  const currentAmenities = getMockAmenities(selectedCity.coords[0], selectedCity.coords[1]).filter(
    (item) => activeFilters[item.type]
  );

  return (
    <div className="relative w-full h-full bg-dark-950 overflow-hidden">
      {/* Premium Floating City Switcher HUD */}
      <div className="absolute left-4 top-4 z-[1000] w-72 rounded-[24px] border border-white/10 bg-background-elevated/85 p-4.5 shadow-[0_16px_50px_rgba(0,0,0,0.3)] backdrop-blur-xl">
        <p className="text-[9px] font-bold uppercase tracking-[0.24em] text-brand-300">Geospatial Platform</p>
        <div className="mt-2.5 flex items-center gap-2">
          <MapPin className="h-4 w-4 text-brand-300 shrink-0" />
          <select
            value={selectedCity.name}
            onChange={(e) => {
              const matched = CITIES.find((c) => c.name === e.target.value);
              if (matched) {
                setSelectedCity(matched);
                setUserLocation(matched.coords);
              }
            }}
            className="w-full bg-transparent text-sm font-bold text-white focus:outline-none cursor-pointer"
          >
            {CITIES.map((c) => (
              <option key={c.name} value={c.name} className="bg-dark-900 text-white font-semibold">
                {c.name}
              </option>
            ))}
          </select>
        </div>

        {/* Weather & Traffic Snapshot */}
        <div className="mt-4 grid grid-cols-2 gap-2 border-t border-white/5 pt-3.5">
          <div className="rounded-xl bg-white/5 p-2 flex items-center gap-1.5">
            <Cloud className="h-3.5 w-3.5 text-blue-300 shrink-0" />
            <div className="text-[10px] leading-tight">
              <p className="font-bold text-white font-mono">{selectedCity.weather.split('•')[0]}</p>
              <p className="text-foreground-soft font-medium">Weather</p>
            </div>
          </div>
          <div className="rounded-xl bg-white/5 p-2 flex items-center gap-1.5">
            <ShieldAlert className="h-3.5 w-3.5 text-orange-300 shrink-0" />
            <div className="text-[10px] leading-tight">
              <p className="font-bold text-white truncate max-w-[90px]">{selectedCity.traffic.split('(')[0]}</p>
              <p className="text-foreground-soft font-medium">Traffic</p>
            </div>
          </div>
        </div>

        <p className="mt-3.5 text-[9px] font-bold text-foreground-soft font-mono uppercase">
          Highway corridor: <span className="text-brand-300">{selectedCity.highway}</span>
        </p>

        {/* Amenities Toggles */}
        <div className="mt-4 border-t border-white/5 pt-3.5">
          <p className="text-[9px] uppercase tracking-wider font-extrabold text-foreground-muted mb-2.5">
            Filter Highway Amenities
          </p>
          <div className="grid grid-cols-2 gap-1.5">
            {[
              { id: 'parking', label: '🅿️ Parking' },
              { id: 'restaurant', label: '🍲 Food Stops' },
              { id: 'washroom', label: '🚻 Washrooms' },
              { id: 'hotel', label: '🏨 Hotels' },
              { id: 'police', label: '👮 Police Post' },
              { id: 'hospital', label: '🏥 Hospitals' },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => toggleFilter(item.id)}
                type="button"
                aria-pressed={activeFilters[item.id]}
                className={`min-h-11 py-1 px-2 text-[10px] font-bold rounded-lg border text-left transition-colors motion-reduce:transition-none ${
                  activeFilters[item.id]
                    ? 'border-brand-500/30 bg-brand-500/10 text-brand-300'
                    : 'border-white/5 bg-white/3 text-foreground-soft hover:bg-white/6'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Map Canvas */}
      <MapContainer
        center={userLocation || selectedCity.coords}
        zoom={defaultZoom}
        zoomControl={false}
        className="w-full h-full"
      >
        <MapController selectedStation={selectedStation} userLocation={userLocation} selectedCity={selectedCity} />
        
        {/* CartoDB Dark Matter tile layer matches custom styling */}
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          maxZoom={20}
        />

        {/* User Current Location Marker */}
        {userLocation && (
          <Marker position={userLocation} icon={createUserLocationIcon()}>
            <Popup>
              <div className="text-xs font-mono font-bold text-dark-900">Your Current Position</div>
            </Popup>
          </Marker>
        )}

        {/* Mock Amenities Markers */}
        {currentAmenities.map((item) => (
          <Marker
            key={item.id}
            position={[item.latitude, item.longitude]}
            icon={createAmenityIcon(item.type)}
          >
            <Popup>
              <div className="w-52 p-2 flex flex-col gap-1.5 text-dark-900">
                <div className="flex flex-col">
                  <span className="text-[9px] uppercase tracking-wider font-extrabold text-brand-600">Highway Amenity</span>
                  <h4 className="font-bold text-xs text-dark-900">{item.name}</h4>
                </div>
                <p className="text-[11px] text-dark-500 font-medium leading-relaxed border-t border-dark-100 pt-1.5">
                  {item.detail}
                </p>
              </div>
            </Popup>
          </Marker>
        ))}

        {/* Marker Clustering Layer */}
        <MarkerClusterGroup
          chunkedLoading
          showCoverageOnHover={false}
          spiderfyOnMaxZoom
        >
          {stations.map((station) => (
            <Marker
              key={station.id}
              position={[station.latitude, station.longitude]}
              icon={createStationIcon(station.status)}
              eventHandlers={{
                click: () => onSelectStation(station),
              }}
            >
              {/* Station Info Popup */}
              <Popup>
                <div className="w-56 p-2 flex flex-col gap-2.5 text-dark-900">
                  <div className="flex flex-col">
                    <span className="text-xs uppercase tracking-wider font-extrabold text-dark-400">Charging Station</span>
                    <h4 className="font-bold text-sm text-dark-900 leading-snug">{station.name}</h4>
                  </div>

                  <div className="flex flex-col gap-1.5 text-xs text-dark-600 border-t border-dark-100 pt-2 font-medium">
                    <span className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-dark-400 shrink-0" />
                      {station.address}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-dark-400 shrink-0" />
                      {station.access_hours || '24/7 Access'}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <HelpCircle className="w-3.5 h-3.5 text-brand-600 shrink-0" />
                      Compatible with {station.status.toUpperCase()} plugs
                    </span>
                  </div>

                  <div className="flex items-center justify-between border-t border-dark-100 pt-2 text-xs font-bold">
                    <span className="text-dark-500 uppercase text-[9px] tracking-wider">Status:</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-extrabold ${
                      station.status.toUpperCase() === 'AVAILABLE' 
                        ? 'text-brand-600 bg-brand-50' 
                        : 'text-dark-500 bg-dark-100'
                    }`}>
                      {station.status}
                    </span>
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}
        </MarkerClusterGroup>
      </MapContainer>

      {/* Floating Controls */}
      <div className="absolute bottom-6 right-6 z-[1000] flex flex-col gap-3">
        <button
          onClick={findMyLocation}
          type="button"
          aria-label="Find my location"
          className="bg-brand-500 hover:bg-brand-400 text-dark-950 min-h-11 min-w-11 p-3.5 rounded-2xl shadow-xl shadow-brand-500/25 flex items-center justify-center transition-colors duration-200 motion-reduce:transition-none hover:scale-105 active:scale-95"
          title="Find My Location"
        >
          <Navigation className="w-5 h-5 fill-dark-950 rotate-45" />
        </button>
      </div>
    </div>
  );
}
