import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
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

const API_URL = import.meta.env.VITE_API_URL || '/api/v1';

const connectorOptions = ['any', 'CCS1', 'CCS2', 'NACS', 'CHAdeMO', 'TYPE2'];
const speedOptions = [0, 50, 100, 150, 250];
const priceOptions = ['any', 'budget', 'balanced', 'premium'];
const sortOptions = [
  { value: 'distance', label: 'Nearest first' },
  { value: 'name', label: 'Name' },
  { value: 'price', label: 'Price' },
];

const getNetworkName = (station: Station) => {
  const name = station.name.toLowerCase();
  if (name.includes('tesla')) return 'Tesla Supercharger';
  if (name.includes('evgo')) return 'EVgo';
  if (name.includes('chargepoint')) return 'ChargePoint';
  if (name.includes('electrify')) return 'Electrify America';
  if (name.includes('voltera')) return 'Voltera';
  return 'Network';
};

const getConnectorTypes = (station: Station) => {
  const name = station.name.toLowerCase();
  if (name.includes('tesla')) return ['NACS'];
  if (name.includes('chargepoint')) return ['CCS1', 'CCS2'];
  if (name.includes('evgo')) return ['CCS1', 'CHAdeMO'];
  if (name.includes('electrify')) return ['CCS1', 'NACS'];
  return ['CCS1', 'TYPE2'];
};

const getPowerKw = (station: Station) => {
  const name = station.name.toLowerCase();
  if (name.includes('tesla')) return 250;
  if (name.includes('evgo')) return 180;
  if (name.includes('chargepoint')) return 150;
  if (name.includes('electrify')) return 220;
  return 100;
};

const getEstimatedPrice = (station: Station) => {
  const base = station.name.toLowerCase().includes('tesla')
    ? 0.32
    : station.name.toLowerCase().includes('evgo')
      ? 0.37
      : station.name.toLowerCase().includes('electrify')
        ? 0.41
        : station.name.toLowerCase().includes('chargepoint')
          ? 0.35
          : 0.34;

  if (station.status.toUpperCase() === 'OFFLINE') return base + 0.12;
  if (station.status.toUpperCase() === 'PLANNED') return base + 0.08;
  if (station.status.toUpperCase() === 'IN_USE') return base + 0.03;
  return base;
};

export default function ExplorePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [connectorFilter, setConnectorFilter] = useState('any');
  const [networkFilter, setNetworkFilter] = useState('any');
  const [speedFilter, setSpeedFilter] = useState(0);
  const [priceFilter, setPriceFilter] = useState('any');
  const [sortBy, setSortBy] = useState('distance');
  const [selectedStation, setSelectedStation] = useState<Station | null>(null);
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);

  const queryParams = useMemo(() => {
    const params = new URLSearchParams();
    if (connectorFilter !== 'any') params.set('connector', connectorFilter);
    if (speedFilter > 0) params.set('min_speed', String(speedFilter));
    params.set('sort_by', sortBy === 'price' ? 'created_at' : sortBy);
    params.set('limit', '50');
    return params.toString();
  }, [connectorFilter, speedFilter, sortBy]);

  const { data: stations = [], isLoading, isFetching, error, refetch } = useQuery<Station[]>({
    queryKey: ['explore-stations', queryParams],
    queryFn: async () => {
      const response = await fetch(`${API_URL}/stations/search?${queryParams}`);
      if (!response.ok) throw new Error('Unable to load charging stations.');
      return response.json();
    },
    retry: false,
  });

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
        (priceFilter === 'budget' && estimatedPrice <= 0.35) ||
        (priceFilter === 'balanced' && estimatedPrice > 0.35 && estimatedPrice <= 0.39) ||
        (priceFilter === 'premium' && estimatedPrice > 0.39);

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

          <div className="grid gap-3 lg:grid-cols-[1.2fr_0.8fr_0.7fr_0.7fr_0.7fr]">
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
                <option value="any" className="bg-dark-900 text-white">All networks</option>
                <option value="tesla" className="bg-dark-900 text-white">Tesla</option>
                <option value="evgo" className="bg-dark-900 text-white">EVgo</option>
                <option value="chargepoint" className="bg-dark-900 text-white">ChargePoint</option>
                <option value="electrify" className="bg-dark-900 text-white">Electrify</option>
                <option value="voltera" className="bg-dark-900 text-white">Voltera</option>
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
                      <div className="flex flex-wrap gap-2">
                        <span className="rounded-full border border-brand-500/20 bg-brand-500/12 px-3 py-1 text-xs font-medium text-brand-300">
                          {activeStation.status}
                        </span>
                        <span className="rounded-full border border-dark-700 bg-dark-900/80 px-3 py-1 text-xs font-medium text-dark-300">
                          {getPowerKw(activeStation)} kW
                        </span>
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
                        {station.distance_meters ? `${Math.round(station.distance_meters / 1609)} mi away` : 'Nearby'}
                      </span>
                      <span className="font-semibold text-brand-300">${estimatedPrice.toFixed(2)}/kWh</span>
                    </div>
                  </button>
                );
              })
            )}
          </aside>
        </div>
      </main>
    </div>
  );
}
