import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import MarkerClusterGroup from 'react-leaflet-cluster';
import { Navigation, MapPin, ShieldAlert, Zap, Clock } from 'lucide-react';
import { Station } from './SearchPanel';

interface MapProps {
  stations: Station[];
  selectedStation: Station | null;
  onSelectStation: (station: Station) => void;
  userLocation: [number, number] | null;
  setUserLocation: (coords: [number, number]) => void;
}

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

// Map Sub-controller to handle flyTo camera pans dynamically
function MapController({ selectedStation, userLocation }: { selectedStation: Station | null, userLocation: [number, number] | null }) {
  const map = useMap();

  // Fly to selected station coordinates
  useEffect(() => {
    if (selectedStation) {
      map.flyTo([selectedStation.latitude, selectedStation.longitude], 15, {
        duration: 1.5,
      });
    }
  }, [selectedStation, map]);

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
  const defaultCenter: [number, number] = [37.7749, -122.4194]; // San Francisco
  const defaultZoom = 12;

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
      (error) => {
        console.error('Error fetching location:', error);
        alert('Unable to fetch your current location. Please verify location permissions.');
      }
    );
  };

  return (
    <div className="relative w-full h-full bg-dark-950 overflow-hidden">
      {/* Map Canvas */}
      <MapContainer
        center={userLocation || defaultCenter}
        zoom={defaultZoom}
        zoomControl={false}
        className="w-full h-full"
      >
        <MapController selectedStation={selectedStation} userLocation={userLocation} />
        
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
                      <Zap className="w-3.5 h-3.5 text-brand-600 shrink-0" />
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
          className="bg-brand-500 hover:bg-brand-400 text-dark-950 p-3.5 rounded-2xl shadow-xl shadow-brand-500/25 flex items-center justify-center transition-all duration-200 hover:scale-105 active:scale-95"
          title="Find My Location"
        >
          <Navigation className="w-5 h-5 fill-dark-950 rotate-45" />
        </button>
      </div>
    </div>
  );
}
