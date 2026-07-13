import { useMemo, useState, useEffect } from 'react';
import { useSearchStations } from '@/hooks/useStations';
import {
  ArrowUpDown,
  BatteryCharging,
  Filter,
  Loader2,
  MapPin,
  Navigation,
  RefreshCw,
  Search,
  Sparkles,
  Zap,
} from 'lucide-react';
import MapComponent from '@/components/Map';
import { Station } from '@/types/station';
import { Button } from '@/components/ui/button';
import StationDetailsPage from '../station/StationDetailsPage';


const connectorOptions = ['any', 'CCS2', 'TYPE2', '15A AC Socket'];
const speedOptions = [0, 30, 60, 120, 150];
const priceOptions = ['any', 'budget', 'balanced', 'premium'];
const sortOptions = [
  { value: 'distance', label: 'Nearest first' },
  { value: 'name', label: 'Name' },
  { value: 'price', label: 'Price (₹/kWh)' },
];

const getNetworkName = (station: Station) => {
  const name = station.name.toLowerCase();
  if (name.includes('tata power')) return 'Tata Power EZ Charge';
  if (name.includes('jio-bp')) return 'Jio-bp pulse';
  if (name.includes('zeon')) return 'Zeon Charging';
  if (name.includes('statiq')) return 'Statiq';
  if (name.includes('chargezone')) return 'ChargeZone';
  if (name.includes('voltera')) return 'Voltera Hub';
  return 'Network';
};

const getConnectorTypes = (station: Station) => {
  const name = station.name.toLowerCase();
  if (name.includes('tata power') || name.includes('zeon') || name.includes('jio-bp') || name.includes('chargezone')) return ['CCS2'];
  if (name.includes('voltera')) return ['CCS2', 'TYPE2'];
  return ['TYPE2', '15A AC Socket'];
};

const getPowerKw = (station: Station) => {
  const name = station.name.toLowerCase();
  if (name.includes('zeon')) return 150;
  if (name.includes('jio-bp')) return 120;
  if (name.includes('chargezone')) return 60;
  if (name.includes('tata power')) return 50;
  if (name.includes('voltera')) return 240;
  return 22;
};

const getEstimatedPrice = (station: Station) => {
  const base = station.name.toLowerCase().includes('voltera')
    ? 26
    : station.name.toLowerCase().includes('zeon')
      ? 24
      : station.name.toLowerCase().includes('jio-bp')
        ? 23
        : station.name.toLowerCase().includes('tata power')
          ? 21
          : 18;

  if (station.status.toUpperCase() === 'IN_USE') return base + 2;
  return base;
};

const DEMO_STATIONS: Station[] = [
  {
    id: 'demo-tata',
    name: 'Tata Power EZ Charge - MG Road Metro Station',
    address: 'Mahatma Gandhi Rd, Ashok Nagar',
    city: 'Hyderabad',
    state: 'TS',
    postal_code: '500001',
    country: 'India',
    latitude: 17.385,
    longitude: 78.4867,
    status: 'AVAILABLE',
    is_public: true,
    access_hours: '24/7 Access',
    distance_meters: 420,
  },
  {
    id: 'demo-zeon',
    name: 'Zeon Plaza - Salem Highway NH-544',
    address: 'Hotel HMR Rest Yard, Salem-Coimbatore Highway',
    city: 'Hyderabad',
    state: 'TS',
    postal_code: '500081',
    country: 'India',
    latitude: 17.405,
    longitude: 78.4967,
    status: 'AVAILABLE',
    is_public: true,
    access_hours: '24/7 Access',
    distance_meters: 3400,
  },
];



export default function ExplorePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [connectorFilter, setConnectorFilter] = useState('any');
  const [networkFilter, setNetworkFilter] = useState('any');
  const [speedFilter, setSpeedFilter] = useState(0);
  const [priceFilter, setPriceFilter] = useState('any');
  const [sortBy, setSortBy] = useState('distance');
  const [selectedStation, setSelectedStation] = useState<Station | null>(null);
  const [userLocation, setUserLocation] = useState<[number, number] | null>([17.3850, 78.4867]);
  const [showDetailedStation, setShowDetailedStation] = useState(false);

  // Pagination & Range States
  const [limit, setLimit] = useState(10);
  const [radiusFilter, setRadiusFilter] = useState(100); // Defaults to 100 km range

  // Reset pagination skip bounds when search queries or filters alter
  useEffect(() => {
    setLimit(10);
  }, [connectorFilter, networkFilter, speedFilter, priceFilter, searchQuery, radiusFilter, sortBy]);

  const queryParams = useMemo(() => {
    return {
      connector: connectorFilter !== 'any' ? connectorFilter.toUpperCase() : undefined,
      min_speed: speedFilter > 0 ? speedFilter : undefined,
      sort_by: (sortBy === 'price' ? 'created_at' : sortBy) as any,
      limit: limit,
      radius: radiusFilter * 1000, // convert km to meters
      lat: userLocation ? userLocation[0] : undefined,
      lon: userLocation ? userLocation[1] : undefined,
    };
  }, [connectorFilter, speedFilter, sortBy, userLocation, limit, radiusFilter]);

  const { data: fetchedStations, isLoading, isFetching, error, refetch } = useSearchStations(queryParams);

  const stations = useMemo(() => {
    // Typecast or map API response models to frontend Station compatibility
    if (fetchedStations && fetchedStations.length > 0) {
      return fetchedStations as unknown as Station[];
    }
    return DEMO_STATIONS;
  }, [fetchedStations]);

  const filteredStations = useMemo(() => {
    const lowerQuery = searchQuery.trim().toLowerCase();

    return stations.filter((station) => {
      const matchesQuery =
        !lowerQuery ||
        station.name.toLowerCase().includes(lowerQuery) ||
        station.city.toLowerCase().includes(lowerQuery) ||
        station.address.toLowerCase().includes(lowerQuery);

      const networkName = getNetworkName(station).toLowerCase();
      const matchesNetwork = networkFilter === 'any' || networkName.includes(networkFilter.toLowerCase());

      const estimatedPrice = getEstimatedPrice(station);
      const matchesPrice =
        priceFilter === 'any' ||
        (priceFilter === 'budget' && estimatedPrice <= 20) ||
        (priceFilter === 'balanced' && estimatedPrice > 20 && estimatedPrice <= 24) ||
        (priceFilter === 'premium' && estimatedPrice > 24);

      return matchesQuery && matchesNetwork && matchesPrice;
    })
      .sort((a, b) => {
        if (sortBy === 'name') return a.name.localeCompare(b.name);
        if (sortBy === 'price') {
          return getEstimatedPrice(a) - getEstimatedPrice(b);
        }
        if (a.distance_meters && b.distance_meters) {
          return a.distance_meters - b.distance_meters;
        }
        return 0;
      });
  }, [stations, searchQuery, networkFilter, priceFilter, sortBy]);

  const activeStation = selectedStation ?? filteredStations[0] ?? null;

  if (showDetailedStation && activeStation) {
    return (
      <StationDetailsPage
        station={activeStation}
        onBack={() => setShowDetailedStation(false)}
      />
    );
  }

  return (
    <div className="flex min-h-screen flex-col overflow-hidden bg-dark-950 text-dark-100">
      <header className="border-b border-dark-800 bg-dark-950/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-5 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-brand-400">Explore</p>
              <h1 className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-white sm:text-4xl">
                Discover the best charging stops nearby.
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-dark-400 sm:text-base">
                Search stations, compare connectors, and pick the fastest, most cost-effective place to charge.
              </p>
            </div>
            <div className="flex items-center gap-2 rounded-full border border-dark-800 bg-dark-900/80 px-3 py-2 text-sm text-dark-300">
              <Sparkles className="h-4 w-4 text-brand-400" />
              <span>{filteredStations.length} stations ready</span>
            </div>
          </div>

          <div className="grid gap-3 lg:grid-cols-[1fr_0.8fr_0.8fr_0.8fr_0.8fr_0.8fr]">
            <label className="flex items-center gap-2 rounded-2xl border border-dark-800 bg-dark-900/80 px-3 py-3">
              <Search className="h-4 w-4 text-dark-500" />
              <input
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search city, address, or station"
                className="w-full bg-transparent text-sm text-white outline-none placeholder:text-dark-500"
              />
            </label>

            <label className="flex items-center gap-2 rounded-2xl border border-dark-800 bg-dark-900/80 px-3 py-3 text-sm text-dark-300">
              <MapPin className="h-4 w-4 text-brand-300" />
              <select
                value={radiusFilter}
                onChange={(event) => setRadiusFilter(Number(event.target.value))}
                className="w-full bg-transparent outline-none"
              >
                <option value={10} className="bg-dark-900 text-white">Within 10 km</option>
                <option value={50} className="bg-dark-900 text-white">Within 50 km</option>
                <option value={100} className="bg-dark-900 text-white">Within 100 km</option>
                <option value={200} className="bg-dark-900 text-white">Within 200 km</option>
                <option value={500} className="bg-dark-900 text-white">Within 500 km</option>
              </select>
            </label>

            <label className="flex items-center gap-2 rounded-2xl border border-dark-800 bg-dark-900/80 px-3 py-3 text-sm text-dark-300">
              <Zap className="h-4 w-4 text-electric-400" />
              <select
                value={connectorFilter}
                onChange={(event) => setConnectorFilter(event.target.value)}
                className="w-full bg-transparent outline-none"
              >
                {connectorOptions.map((option) => (
                  <option key={option} value={option} className="bg-dark-900 text-white">
                    {option === 'any' ? 'All connectors' : option}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex items-center gap-2 rounded-2xl border border-dark-800 bg-dark-900/80 px-3 py-3 text-sm text-dark-300">
              <Filter className="h-4 w-4 text-brand-400" />
              <select
                value={networkFilter}
                onChange={(event) => setNetworkFilter(event.target.value)}
                className="w-full bg-transparent outline-none"
              >
                <option value="any" className="bg-dark-900 text-white font-sans">All networks</option>
                <option value="tata power" className="bg-dark-900 text-white font-sans">Tata Power</option>
                <option value="jio-bp" className="bg-dark-900 text-white font-sans">Jio-bp pulse</option>
                <option value="zeon" className="bg-dark-900 text-white font-sans">Zeon Charging</option>
                <option value="statiq" className="bg-dark-900 text-white font-sans">Statiq</option>
                <option value="chargezone" className="bg-dark-900 text-white font-sans">ChargeZone</option>
                <option value="voltera" className="bg-dark-900 text-white font-sans">Voltera Hub</option>
              </select>
            </label>

            <label className="flex items-center gap-2 rounded-2xl border border-dark-800 bg-dark-900/80 px-3 py-3 text-sm text-dark-300">
              <BatteryCharging className="h-4 w-4 text-brand-400" />
              <select
                value={speedFilter}
                onChange={(event) => setSpeedFilter(Number(event.target.value))}
                className="w-full bg-transparent outline-none"
              >
                <option value={0} className="bg-dark-900 text-white">Any speed</option>
                {speedOptions.slice(1).map((option) => (
                  <option key={option} value={option} className="bg-dark-900 text-white">
                    {option}+ kW
                  </option>
                ))}
              </select>
            </label>

            <label className="flex items-center gap-2 rounded-2xl border border-dark-800 bg-dark-900/80 px-3 py-3 text-sm text-dark-300">
              <ArrowUpDown className="h-4 w-4 text-amber-400" />
              <select
                value={priceFilter}
                onChange={(event) => setPriceFilter(event.target.value)}
                className="w-full bg-transparent outline-none"
              >
                {priceOptions.map((option) => (
                  <option key={option} value={option} className="bg-dark-900 text-white">
                    {option === 'any' ? 'Any price' : option.charAt(0).toUpperCase() + option.slice(1)}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dark-800 bg-dark-900/70 px-3 py-2.5 text-sm text-dark-400">
            <div className="flex items-center gap-2">
              <RefreshCw className={`h-4 w-4 ${isFetching ? 'animate-spin text-brand-400' : 'text-dark-500'}`} />
              <span>{isLoading ? 'Loading stations…' : `Showing ${filteredStations.length} stations`}</span>
            </div>
            <label className="flex items-center gap-2 text-sm text-dark-300">
              <span>Sort</span>
              <select
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value)}
                className="rounded-xl border border-dark-800 bg-dark-950 px-2.5 py-2 text-sm outline-none"
              >
                {sortOptions.map((option) => (
                  <option key={option.value} value={option.value} className="bg-dark-900 text-white">
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-hidden p-3 sm:p-4 lg:p-6">
        <div className="mx-auto grid h-full max-w-7xl gap-4 xl:grid-cols-[1.25fr_0.75fr]">
          <section className="relative overflow-hidden rounded-[28px] border border-dark-800 bg-dark-900">
            <div className="absolute left-4 right-4 top-4 z-[1000] flex items-center justify-between rounded-2xl border border-dark-800 bg-dark-950/80 px-3 py-2 text-sm text-dark-300 shadow-lg shadow-black/20 backdrop-blur">
              <div className="flex items-center gap-2">
                <Navigation className="h-4 w-4 text-brand-400" />
                <span>Live map</span>
              </div>
              <span className="rounded-full border border-brand-500/20 bg-brand-500/12 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.24em] text-brand-300">
                {isFetching ? 'Refreshing' : 'Updated'}
              </span>
            </div>

            {isLoading ? (
              <div className="flex h-full items-center justify-center bg-dark-950/60">
                <div className="flex items-center gap-3 rounded-2xl border border-dark-800 bg-dark-900/90 px-4 py-3 text-sm text-dark-300">
                  <Loader2 className="h-5 w-5 animate-spin text-brand-400" />
                  Loading stations from the backend…
                </div>
              </div>
            ) : (
              <>
                <MapComponent
                  stations={filteredStations}
                  selectedStation={activeStation}
                  onSelectStation={setSelectedStation}
                  userLocation={userLocation}
                  setUserLocation={setUserLocation}
                />

                <div className="absolute bottom-4 left-4 right-4 z-[1000] rounded-[24px] border border-white/10 bg-dark-950/80 p-4 shadow-2xl shadow-black/40 backdrop-blur-xl">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-dark-400">Focused station</p>
                      <h2 className="mt-1 text-lg font-semibold text-white">{activeStation?.name ?? 'No station selected'}</h2>
                      <p className="mt-1 text-sm text-dark-400">
                        {activeStation ? `${activeStation.city}, ${activeStation.state}` : 'Try a different search or filter'}
                      </p>
                    </div>
                    {activeStation ? (
                      <div className="flex flex-wrap gap-2 items-center">
                        <span className="rounded-full border border-brand-500/20 bg-brand-500/12 px-3 py-1 text-xs font-medium text-brand-300">
                          {activeStation.status}
                        </span>
                        <span className="rounded-full border border-dark-700 bg-dark-900/80 px-3 py-1 text-xs font-medium text-dark-300">
                          {getPowerKw(activeStation)} kW
                        </span>
                        <Button
                          onClick={() => setShowDetailedStation(true)}
                          className="h-8 rounded-full text-xs font-semibold px-4 shadow-md bg-brand-500 hover:bg-brand-400 text-dark-950 ml-2 animate-pulseGlow"
                        >
                          View Station Hub ↗
                        </Button>
                      </div>
                    ) : null}
                  </div>
                </div>
              </>
            )}
          </section>

          <aside className="flex flex-col gap-4 overflow-y-auto pr-1">
            {error ? (
              <div className="rounded-[24px] border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
                <p className="font-semibold">We couldn’t reach the station search API.</p>
                <p className="mt-2 text-red-200/80">The UI is ready and will retry when you refresh.</p>
                <button
                  onClick={() => void refetch()}
                  className="mt-3 rounded-full border border-red-400/30 px-3 py-2 text-sm font-semibold text-red-200"
                >
                  Retry
                </button>
              </div>
            ) : null}

            {isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((item) => (
                  <div key={item} className="animate-pulse rounded-[24px] border border-dark-800 bg-dark-900/80 p-4">
                    <div className="h-4 w-32 rounded bg-dark-800" />
                    <div className="mt-3 h-4 w-full rounded bg-dark-800" />
                    <div className="mt-2 h-4 w-24 rounded bg-dark-800" />
                  </div>
                ))}
              </div>
            ) : filteredStations.length === 0 ? (
              <div className="rounded-[24px] border border-dark-800 bg-dark-900/80 p-6 text-center text-sm text-dark-400">
                No stations match your current filters. Try broadening your search.
              </div>
            ) : (
              filteredStations.map((station) => {
                const isSelected = activeStation?.id === station.id;
                const connectors = getConnectorTypes(station);
                const estimatedPrice = getEstimatedPrice(station);
                return (
                  <button
                    key={station.id}
                    type="button"
                    onClick={() => setSelectedStation(station)}
                    className={`rounded-[24px] border p-4 text-left transition ${
                      isSelected
                        ? 'border-brand-500/30 bg-brand-500/10 shadow-lg shadow-brand-500/10'
                        : 'border-dark-800 bg-dark-900/80 hover:border-brand-500/20'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-dark-400">
                          {getNetworkName(station)}
                        </p>
                        <h3 className="mt-1 text-lg font-semibold text-white">{station.name}</h3>
                      </div>
                      <span className="rounded-full border border-dark-700 bg-dark-950/70 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.24em] text-dark-400">
                        {station.status}
                      </span>
                    </div>

                    <div className="mt-4 flex items-center gap-2 text-sm text-dark-400">
                      <MapPin className="h-4 w-4 text-brand-400" />
                      <span>{station.address}</span>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-2">
                      {connectors.map((connector) => (
                        <span key={connector} className="rounded-full border border-dark-700 bg-dark-950/70 px-2.5 py-1 text-[11px] font-semibold text-dark-300">
                          {connector}
                        </span>
                      ))}
                      <span className="rounded-full border border-electric-500/20 bg-electric-500/10 px-2.5 py-1 text-[11px] font-semibold text-electric-300">
                        {getPowerKw(station)} kW
                      </span>
                    </div>

                    <div className="mt-4 flex items-center justify-between text-sm">
                      <span className="text-dark-400">
                        {station.distance_meters ? `${(station.distance_meters / 1000).toFixed(1)} km away` : 'Nearby'}
                      </span>
                      <span className="font-semibold text-brand-300">₹{estimatedPrice}/kWh</span>
                    </div>
                  </button>
                );
              })
            )}
            {filteredStations.length >= limit && (
              <Button
                variant="secondary"
                onClick={() => setLimit((prev) => prev + 10)}
                disabled={isFetching}
                className="w-full rounded-2xl py-3 text-xs font-semibold gap-2 border-white/5 bg-white/5 hover:bg-white/10 shrink-0 mt-2 text-white"
              >
                {isFetching ? (
                  <Loader2 className="h-4 w-4 animate-spin text-brand-400" />
                ) : (
                  'Load More Stations'
                )}
              </Button>
            )}
          </aside>
        </div>
      </main>
    </div>
  );
}
