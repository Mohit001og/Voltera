import { useState, useEffect, useCallback } from 'react';
import {
  Activity,
  AlertCircle,
  BatteryCharging,
  BatteryFull,
  Bell,
  CarFront,
  ChevronRight,
  Clock3,
  Compass,
  Gauge,
  Map,
  Search,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';
import MapComponent from '../../components/Map';
import { Station } from '../../types/station';

// API endpoint URL configured from environment, proxy falls back to vite dev config
const API_URL = import.meta.env.VITE_API_URL || '/api/v1';

// Seed beautiful mock charging stations (San Francisco Bay Area) as a local fallback
// to ensure the UI looks premium and populated immediately.
const MOCK_STATIONS: Station[] = [
  {
    id: 'mock-1',
    name: 'Tesla Supercharger - Embarcadero',
    address: '4 EMBARCADERO CTR',
    city: 'San Francisco',
    state: 'CA',
    postal_code: '94111',
    country: 'United States',
    latitude: 37.7946,
    longitude: -122.3995,
    status: 'AVAILABLE',
    is_public: true,
    access_hours: '24/7 Access',
    distance_meters: 120,
  },
  {
    id: 'mock-2',
    name: 'EVgo Fast Charger - Union Square',
    address: '333 Post St',
    city: 'San Francisco',
    state: 'CA',
    postal_code: '94108',
    country: 'United States',
    latitude: 37.7879,
    longitude: -122.4075,
    status: 'IN_USE',
    is_public: true,
    access_hours: '24/7 Access',
    distance_meters: 950,
  },
  {
    id: 'mock-3',
    name: 'ChargePoint Station - Mission District',
    address: '2351 Mission St',
    city: 'San Francisco',
    state: 'CA',
    postal_code: '94110',
    country: 'United States',
    latitude: 37.7554,
    longitude: -122.4192,
    status: 'AVAILABLE',
    is_public: true,
    access_hours: '8 AM - 10 PM',
    distance_meters: 2200,
  },
  {
    id: 'mock-4',
    name: 'Electrify America - SoMa Hub',
    address: '777 Folsom St',
    city: 'San Francisco',
    state: 'CA',
    postal_code: '94107',
    country: 'United States',
    latitude: 37.7812,
    longitude: -122.4011,
    status: 'OFFLINE',
    is_public: true,
    access_hours: '24/7 Access',
    distance_meters: 1500,
  },
  {
    id: 'mock-5',
    name: 'Voltera Intelligent Hub - Marina',
    address: '2055 Chestnut St',
    city: 'San Francisco',
    state: 'CA',
    postal_code: '94123',
    country: 'United States',
    latitude: 37.8005,
    longitude: -122.4368,
    status: 'AVAILABLE',
    is_public: true,
    access_hours: '24/7 Access',
    distance_meters: 3400,
  },
  {
    id: 'mock-6',
    name: 'Presidio Transit Charging Center',
    address: '215 Lincoln Blvd',
    city: 'San Francisco',
    state: 'CA',
    postal_code: '94129',
    country: 'United States',
    latitude: 37.7998,
    longitude: -122.4582,
    status: 'PLANNED',
    is_public: false,
    access_hours: 'Fleet Only',
    distance_meters: 5200,
  },
];

const quickActions = [
  { label: 'Navigate', icon: Compass, tone: 'bg-brand-500/12 text-brand-300' },
  { label: 'Start charge', icon: Zap, tone: 'bg-electric-500/12 text-electric-300' },
  { label: 'Share route', icon: Sparkles, tone: 'bg-amber-500/12 text-amber-300' },
];

const insights = [
  { label: 'Estimated arrival', value: '18 min', detail: 'Fastest stop is 1.2 mi away' },
  { label: 'Battery health', value: '92%', detail: 'Excellent thermal stability' },
  { label: 'Cost today', value: '$8.40', detail: 'Across 3 charging sessions' },
];

const activityItems = [
  { title: 'Charging session started', time: '2 min ago', detail: 'Harbor Point • 54% to 80%' },
  { title: 'Route optimized', time: '14 min ago', detail: 'Avoided congestion near the bridge' },
  { title: 'Station report submitted', time: '32 min ago', detail: 'Crowd-sourced status update shared' },
];

const notificationItems = [
  { title: 'Low queue alert', detail: 'Mission District is clearing quickly', kind: 'info' },
  { title: 'Battery target reached', detail: 'You are 6 miles from your destination', kind: 'success' },
];

interface User {
  id: string;
  email: string;
  role: 'ADMIN' | 'OPERATOR' | 'DRIVER';
  is_verified: boolean;
}

export default function ChargingDashboard() {
  const [stations, setStations] = useState<Station[]>([]);
  const [, setIsLoading] = useState(true);
  const [selectedStation, setSelectedStation] = useState<Station | null>(null);

  const [token, setToken] = useState<string | null>(localStorage.getItem('voltera_token'));
  const [user, setUser] = useState<User | null>(
    localStorage.getItem('voltera_user') ? JSON.parse(localStorage.getItem('voltera_user')!) : null,
  );

  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authFirstName, setAuthFirstName] = useState('');
  const [authLastName, setAuthLastName] = useState('');
  const [authRole, setAuthRole] = useState<'ADMIN' | 'OPERATOR' | 'DRIVER'>('DRIVER');
  const [authError, setAuthError] = useState('');
  const [authSuccess, setAuthSuccess] = useState('');
  const [isAuthSubmitting, setIsAuthSubmitting] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter] = useState('ALL');
  const [connectorFilter] = useState('ALL');
  const [speedFilter] = useState(0);

  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);

  useEffect(() => {
    const checkUserSession = async () => {
      if (!token) return;
      try {
        const res = await fetch(`${API_URL}/users/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        if (res.ok) {
          const userData = await res.json();
          setUser(userData);
          localStorage.setItem('voltera_user', JSON.stringify(userData));
        } else {
          handleLogout();
        }
      } catch (e) {
        console.warn('Session check failed:', e);
      }
    };
    checkUserSession();
  }, [token]);

  const handleLogout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('voltera_token');
    localStorage.removeItem('voltera_user');
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthSuccess('');
    setIsAuthSubmitting(true);

    try {
      if (authMode === 'login') {
        const formData = new FormData();
        formData.append('username', authEmail);
        formData.append('password', authPassword);

        const res = await fetch(`${API_URL}/auth/login`, {
          method: 'POST',
          body: formData,
        });

        if (res.ok) {
          const data = await res.json();
          setToken(data.access_token);
          localStorage.setItem('voltera_token', data.access_token);
          setAuthSuccess('Successfully authenticated!');
          setTimeout(() => {
            setShowAuthModal(false);
            setAuthSuccess('');
            setAuthEmail('');
            setAuthPassword('');
          }, 1000);
        } else {
          const errData = await res.json();
          setAuthError(errData.detail || 'Invalid email or password.');
        }
      } else {
        const payload = {
          email: authEmail,
          password: authPassword,
          first_name: authFirstName || null,
          last_name: authLastName || null,
          role: authRole,
        };

        const res = await fetch(`${API_URL}/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        if (res.ok) {
          setAuthSuccess('Account registered! Please sign in.');
          setTimeout(() => {
            setAuthMode('login');
            setAuthSuccess('');
            setAuthFirstName('');
            setAuthLastName('');
          }, 1500);
        } else {
          const errData = await res.json();
          setAuthError(errData.detail || 'Failed to register account.');
        }
      }
    } catch (err) {
      setAuthError('Connection error. Please try again.');
    } finally {
      setIsAuthSubmitting(false);
    }
  };

  const fetchStations = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (userLocation) {
        params.append('lat', String(userLocation[0]));
        params.append('lon', String(userLocation[1]));
      }
      if (statusFilter !== 'ALL') {
        params.append('status', statusFilter);
      }
      if (connectorFilter !== 'ALL') {
        params.append('connector', connectorFilter);
      }
      if (speedFilter > 0) {
        params.append('min_speed', String(speedFilter));
      }

      const res = await fetch(`${API_URL}/stations/search?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        if (data.length === 0 && searchQuery === '') {
          setStations(MOCK_STATIONS);
        } else {
          setStations(data);
        }
      } else {
        throw new Error('API server returned error');
      }
    } catch (error) {
      console.warn('API error, falling back to local simulation data:', error);
      let filtered = [...MOCK_STATIONS];
      if (statusFilter !== 'ALL') {
        filtered = filtered.filter((s) => s.status.toUpperCase() === statusFilter);
      }
      setStations(filtered);
    } finally {
      setIsLoading(false);
    }
  }, [userLocation, statusFilter, connectorFilter, speedFilter, searchQuery]);

  useEffect(() => {
    fetchStations();
  }, [fetchStations]);

  const displayedStations = stations.filter(
    (station) =>
      station.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      station.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
      station.address.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const dashboardUser = user ?? { id: 'demo', email: 'alicia@voltera.app', role: 'DRIVER', is_verified: true };
  const recommendedStation = selectedStation ?? displayedStations[0] ?? MOCK_STATIONS[0];

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-dark-950 text-dark-100 relative">
      <header className="sticky top-0 z-[1010] shrink-0 border-b border-dark-800 glass-panel">
        <div className="container mx-auto flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center rounded-xl bg-brand-500 p-2 text-dark-950 shadow-lg shadow-brand-500/10">
              <BatteryCharging className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold leading-none tracking-tight text-white">VOLTERA</h1>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-brand-400">
                Authenticated charging dashboard
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 rounded-full border border-dark-800 bg-dark-900/80 px-3 py-1.5 text-[10px] sm:flex">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand-500" />
              <span className="font-mono text-dark-400">Telemetry feed online</span>
            </div>

            {user ? (
              <div className="flex items-center gap-3 rounded-full border border-dark-800 bg-dark-900/80 px-2.5 py-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-500/15 text-sm font-semibold text-brand-300">
                  {dashboardUser.email.charAt(0).toUpperCase()}
                </div>
                <div className="flex flex-col text-right">
                  <span className="text-xs font-semibold text-white">{dashboardUser.email}</span>
                  <span className="text-[9px] font-bold uppercase tracking-wider text-brand-400">{dashboardUser.role}</span>
                </div>
                <button
                  onClick={handleLogout}
                  className="rounded-full border border-dark-700 px-3 py-1.5 text-[10px] font-semibold text-dark-300 transition hover:border-red-500/40 hover:bg-red-950/20 hover:text-red-400"
                >
                  Sign out
                </button>
              </div>
            ) : (
              <button
                onClick={() => {
                  setAuthMode('login');
                  setShowAuthModal(true);
                }}
                className="rounded-full bg-brand-500 px-4 py-2 text-xs font-bold tracking-wide text-dark-950 shadow-lg shadow-brand-500/10 transition hover:scale-[1.02] hover:bg-brand-400 hover:shadow-brand-500/20 active:scale-[0.98]"
              >
                Sign in
              </button>
            )}
          </div>
        </div>
      </header>

      <div className="flex-1 overflow-hidden p-3 sm:p-4 lg:p-6">
        <div className="grid h-full gap-4 xl:grid-cols-[1.45fr_0.8fr]">
          <section className="relative overflow-hidden rounded-[28px] border border-dark-800 bg-dark-900">
            <div className="absolute left-4 right-4 top-4 z-[1000] flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2 rounded-2xl border border-dark-800 bg-dark-950/80 px-3 py-2 shadow-lg shadow-black/20 backdrop-blur">
                <Search className="h-4 w-4 text-dark-400" />
                <input
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Search stations"
                  className="w-40 bg-transparent text-sm text-white outline-none placeholder:text-dark-500 sm:w-56"
                />
              </div>
              <div className="flex items-center gap-2 rounded-2xl border border-dark-800 bg-dark-950/80 px-3 py-2 text-sm text-dark-300 shadow-lg shadow-black/20 backdrop-blur">
                <Bell className="h-4 w-4 text-brand-400" />
                <span>3 updates</span>
              </div>
            </div>

            <MapComponent
              stations={displayedStations}
              selectedStation={selectedStation}
              onSelectStation={setSelectedStation}
              userLocation={userLocation}
              setUserLocation={setUserLocation}
            />

            <div className="absolute bottom-4 left-4 right-4 z-[1000] rounded-[24px] border border-white/10 bg-dark-950/80 p-4 shadow-2xl shadow-black/40 backdrop-blur-xl">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-dark-400">Recommended charger</p>
                  <h2 className="mt-1 text-lg font-semibold text-white">{recommendedStation.name}</h2>
                  <p className="mt-1 text-sm text-dark-400">
                    {recommendedStation.address} • {recommendedStation.city}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <span className="rounded-full border border-brand-500/20 bg-brand-500/12 px-3 py-1 text-xs font-medium text-brand-300">
                    {recommendedStation.status}
                  </span>
                  <span className="rounded-full border border-dark-700 bg-dark-900/80 px-3 py-1 text-xs font-medium text-dark-300">
                    {recommendedStation.distance_meters ? `${Math.round(recommendedStation.distance_meters / 1609)} mi away` : 'Nearby'}
                  </span>
                </div>
              </div>
            </div>
          </section>

          <aside className="flex flex-col gap-4 overflow-y-auto pr-1">
            <div className="rounded-[24px] border border-dark-800 bg-dark-900/80 p-4 shadow-xl shadow-black/20">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-dark-400">Battery summary</p>
                  <h3 className="mt-1 text-xl font-semibold text-white">74% charged</h3>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-500/12 text-brand-300">
                  <BatteryFull className="h-6 w-6" />
                </div>
              </div>
              <div className="mt-4 h-2 overflow-hidden rounded-full bg-dark-800">
                <div className="h-full w-[74%] rounded-full bg-gradient-to-r from-brand-500 to-electric-400" />
              </div>
              <div className="mt-3 flex items-center justify-between text-sm text-dark-400">
                <span>Range: 184 mi</span>
                <span>Target: 90%</span>
              </div>
            </div>

            <div className="rounded-[24px] border border-dark-800 bg-dark-900/80 p-4 shadow-xl shadow-black/20">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-dark-400">Quick actions</p>
                </div>
                <button className="text-sm font-semibold text-brand-300">Manage</button>
              </div>
              <div className="mt-4 grid gap-2">
                {quickActions.map(({ label, icon: Icon, tone }) => (
                  <button key={label} className="flex items-center justify-between rounded-2xl border border-dark-800 bg-dark-950/70 px-3 py-3 text-left transition hover:border-brand-500/30">
                    <span className="flex items-center gap-3">
                      <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${tone}`}>
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="text-sm font-medium text-white">{label}</span>
                    </span>
                    <ChevronRight className="h-4 w-4 text-dark-500" />
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-[24px] border border-dark-800 bg-dark-900/80 p-4 shadow-xl shadow-black/20">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-dark-400">Charging insights</p>
                </div>
                <span className="rounded-full border border-brand-500/20 bg-brand-500/12 px-2.5 py-1 text-[10px] font-semibold text-brand-300">
                  Live
                </span>
              </div>
              <div className="mt-4 space-y-3">
                {insights.map((item) => (
                  <div key={item.label} className="rounded-2xl border border-dark-800 bg-dark-950/70 p-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-white">{item.label}</span>
                      <span className="text-sm font-semibold text-brand-300">{item.value}</span>
                    </div>
                    <p className="mt-1 text-sm text-dark-400">{item.detail}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-[24px] border border-dark-800 bg-dark-900/80 p-4 shadow-xl shadow-black/20">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-dark-400">Recent activity</p>
                </div>
                <button className="text-sm font-semibold text-brand-300">View all</button>
              </div>
              <div className="mt-4 space-y-3">
                {activityItems.map((item) => (
                  <div key={item.title} className="flex gap-3 rounded-2xl border border-dark-800 bg-dark-950/70 p-3">
                    <div className="mt-0.5 flex h-9 w-9 items-center justify-center rounded-xl bg-electric-500/12 text-electric-300">
                      <Activity className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-white">{item.title}</p>
                      <p className="text-sm text-dark-400">{item.detail}</p>
                      <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-dark-500">{item.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid gap-4 rounded-[24px] border border-dark-800 bg-dark-900/80 p-4 shadow-xl shadow-black/20 sm:grid-cols-2 xl:grid-cols-1">
              <div>
                <div className="flex items-center justify-between">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-dark-400">Vehicle summary</p>
                  <CarFront className="h-4 w-4 text-brand-300" />
                </div>
                <div className="mt-4 rounded-2xl border border-dark-800 bg-dark-950/70 p-3">
                  <p className="text-sm font-semibold text-white">Polestar 2</p>
                  <div className="mt-3 flex items-center gap-2 text-sm text-dark-400">
                    <Gauge className="h-4 w-4 text-electric-300" />
                    <span>Peak charging: 250 kW</span>
                  </div>
                  <div className="mt-2 flex items-center gap-2 text-sm text-dark-400">
                    <Clock3 className="h-4 w-4 text-brand-300" />
                    <span>Next service in 4,200 mi</span>
                  </div>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-dark-400">Notifications</p>
                  <AlertCircle className="h-4 w-4 text-amber-300" />
                </div>
                <div className="mt-4 space-y-2">
                  {notificationItems.map((item) => (
                    <div key={item.title} className="rounded-2xl border border-dark-800 bg-dark-950/70 p-3">
                      <p className="text-sm font-medium text-white">{item.title}</p>
                      <p className="mt-1 text-sm text-dark-400">{item.detail}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {showAuthModal && (
        <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-dark-950/80 backdrop-blur-sm"
            onClick={() => setShowAuthModal(false)}
          ></div>

          <div className="relative z-10 w-full max-w-md animate-scaleUp rounded-3xl border border-dark-800 bg-dark-900 p-8 shadow-2xl">
            <h2 className="mb-2 font-display text-2xl font-bold text-white">
              {authMode === 'login' ? 'Welcome Back' : 'Create Account'}
            </h2>
            <p className="mb-6 text-xs text-dark-400">
              {authMode === 'login'
                ? 'Sign in to access station check-ins, report outages, and moderate telemetry.'
                : 'Join the crowdsourced EV mapping intelligence network.'}
            </p>

            <form onSubmit={handleAuthSubmit} className="flex flex-col gap-4">
              {authMode === 'register' && (
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-dark-400">First Name</label>
                    <input
                      type="text"
                      value={authFirstName}
                      onChange={(e) => setAuthFirstName(e.target.value)}
                      placeholder="Jane"
                      className="w-full rounded-xl border border-dark-800 bg-dark-950 px-4 py-2 text-xs text-white focus:border-brand-500 focus:outline-none"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-dark-400">Last Name</label>
                    <input
                      type="text"
                      value={authLastName}
                      onChange={(e) => setAuthLastName(e.target.value)}
                      placeholder="Doe"
                      className="w-full rounded-xl border border-dark-800 bg-dark-950 px-4 py-2 text-xs text-white focus:border-brand-500 focus:outline-none"
                    />
                  </div>
                </div>
              )}

              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-dark-400">Email Address</label>
                <input
                  type="email"
                  required
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  placeholder="jane.doe@voltera.com"
                  className="w-full rounded-xl border border-dark-800 bg-dark-950 px-4 py-2 text-xs text-white focus:border-brand-500 focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-dark-400">Password</label>
                <input
                  type="password"
                  required
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-dark-800 bg-dark-950 px-4 py-2 text-xs text-white focus:border-brand-500 focus:outline-none"
                />
              </div>

              {authMode === 'register' && (
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-dark-400">Access Profile Role</label>
                  <select
                    value={authRole}
                    onChange={(e) => setAuthRole(e.target.value as 'ADMIN' | 'OPERATOR' | 'DRIVER')}
                    className="w-full rounded-xl border border-dark-800 bg-dark-950 px-4 py-2 text-xs text-white focus:border-brand-500 focus:outline-none"
                  >
                    <option value="DRIVER">Driver (Standard)</option>
                    <option value="OPERATOR">Operator (Network Access)</option>
                    <option value="ADMIN">Administrator (Moderator)</option>
                  </select>
                </div>
              )}

              {authError && <span className="mt-1 text-[11px] font-semibold text-red-400">{authError}</span>}
              {authSuccess && <span className="mt-1 text-[11px] font-semibold text-brand-400">{authSuccess}</span>}

              <button
                type="submit"
                disabled={isAuthSubmitting}
                className="mt-2 w-full rounded-xl bg-brand-500 px-3 py-2.5 text-xs font-bold tracking-wider text-dark-950 shadow-lg shadow-brand-500/10 transition duration-150 hover:bg-brand-400 hover:shadow-brand-500/20 disabled:bg-dark-800"
              >
                {isAuthSubmitting ? 'Processing...' : authMode === 'login' ? 'Sign In' : 'Register Account'}
              </button>
            </form>

            <div className="mt-6 border-t border-dark-800/80 pt-4 text-center">
              <button
                onClick={() => {
                  setAuthMode(authMode === 'login' ? 'register' : 'login');
                  setAuthError('');
                  setAuthSuccess('');
                }}
                className="text-[11px] font-semibold text-dark-400 transition hover:text-brand-400"
              >
                {authMode === 'login' ? "Don't have an account? Sign up" : 'Already have an account? Sign in'}
              </button>
            </div>
          </div>
        </div>
      )}

      <footer className="z-[1010] shrink-0 border-t border-dark-900 bg-dark-950/80 px-6 py-2.5">
        <div className="flex items-center justify-between text-[10px] font-medium text-dark-500">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-3.5 w-3.5 text-brand-500" />
            <span>Voltera Geospatial Engine v1.0 • Node 18 + Leaflet Cluster</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Map className="h-3.5 w-3.5 text-electric-500" />
            <span>CRS EPSG:4326 Coordinate System</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
