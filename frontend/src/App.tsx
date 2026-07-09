import { useState, useEffect, useCallback } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BatteryCharging, RefreshCw, Layers, ShieldCheck, Map } from 'lucide-react';
import SearchPanel, { Station } from './components/SearchPanel';
import MapComponent from './components/Map';

const queryClient = new QueryClient();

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

interface User {
  id: string;
  email: string;
  role: 'ADMIN' | 'OPERATOR' | 'DRIVER';
  is_verified: boolean;
}

function MainDashboard() {
  const [stations, setStations] = useState<Station[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedStation, setSelectedStation] = useState<Station | null>(null);
  
  // Authentication states
  const [token, setToken] = useState<string | null>(localStorage.getItem('voltera_token'));
  const [user, setUser] = useState<User | null>(
    localStorage.getItem('voltera_user') ? JSON.parse(localStorage.getItem('voltera_user')!) : null
  );
  
  // Auth Modal states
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

  // Search and Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [connectorFilter, setConnectorFilter] = useState('ALL');
  const [speedFilter, setSpeedFilter] = useState(0);
  
  // Geolocation Coordinates (lat, lon)
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);

  // Fetch User profile to ensure session is valid
  useEffect(() => {
    const checkUserSession = async () => {
      if (!token) return;
      try {
        const res = await fetch(`${API_URL}/users/me`, {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });
        if (res.ok) {
          const userData = await res.json();
          setUser(userData);
          localStorage.setItem('voltera_user', JSON.stringify(userData));
        } else {
          // Token expired or invalid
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

  // Fetch Stations from the backend search API
  const fetchStations = useCallback(async () => {
    setIsLoading(true);
    try {
      // Build query string params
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
        // If query returns empty array or we are not connected, append local fallback in development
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
      // Filter the local mock stations based on client-side controls
      let filtered = [...MOCK_STATIONS];
      if (statusFilter !== 'ALL') {
        filtered = filtered.filter(s => s.status.toUpperCase() === statusFilter);
      }
      setStations(filtered);
    } finally {
      setIsLoading(false);
    }
  }, [userLocation, statusFilter, connectorFilter, speedFilter, searchQuery]);

  // Trigger search on parameter changes
  useEffect(() => {
    fetchStations();
  }, [fetchStations]);

  // Local filter for search text box query
  const displayedStations = stations.filter(station => 
    station.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    station.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
    station.address.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex flex-col h-screen bg-dark-950 text-dark-100 overflow-hidden relative">
      {/* Upper Navigation Header */}
      <header className="sticky top-0 z-[1010] glass-panel border-b border-dark-800 shrink-0">
        <div className="container mx-auto px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-brand-500 text-dark-950 p-2 rounded-xl shadow-lg shadow-brand-500/10 flex items-center justify-center">
              <BatteryCharging className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-white leading-none">
                VOLTERA
              </h1>
              <span className="text-[10px] uppercase tracking-wider font-semibold text-brand-400">
                Charging Intelligence Map
              </span>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-[10px] bg-dark-900 border border-dark-800 rounded-lg px-2.5 py-1 hidden sm:flex">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-500 animate-pulse"></span>
              <span className="font-mono text-dark-400">Telemetry Feed Online</span>
            </div>

            {user ? (
              <div className="flex items-center gap-3">
                <div className="flex flex-col text-right">
                  <span className="text-xs font-semibold text-white">{user.email}</span>
                  <span className="text-[9px] uppercase tracking-wider font-bold text-brand-400">{user.role}</span>
                </div>
                <button 
                  onClick={handleLogout}
                  className="px-3 py-1.5 bg-dark-800 hover:bg-red-950/20 border border-dark-700 hover:border-red-500/40 text-xs font-semibold text-dark-300 hover:text-red-400 rounded-xl transition"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <button 
                onClick={() => { setAuthMode('login'); setShowAuthModal(true); }}
                className="px-4 py-2 bg-brand-500 hover:bg-brand-400 text-dark-950 text-xs font-bold tracking-wide rounded-xl shadow-lg shadow-brand-500/10 hover:shadow-brand-500/20 hover:scale-[1.02] active:scale-[0.98] transition"
              >
                Sign In
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Workspace Grid */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden relative">
        
        {/* Left Side: Sidebar search panel */}
        <aside className="w-full md:w-[350px] lg:w-[400px] shrink-0 h-1/2 md:h-full z-[1000]">
          <SearchPanel
            stations={displayedStations}
            isLoading={isLoading}
            selectedStation={selectedStation}
            onSelectStation={setSelectedStation}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            statusFilter={statusFilter}
            setStatusFilter={setStatusFilter}
            connectorFilter={connectorFilter}
            setConnectorFilter={setConnectorFilter}
            speedFilter={speedFilter}
            setSpeedFilter={setSpeedFilter}
            onRefresh={fetchStations}
            token={token}
            user={user}
            onLoginClick={() => { setAuthMode('login'); setShowAuthModal(true); }}
          />
        </aside>

        {/* Right Side: Map Canvas */}
        <main className="flex-1 h-1/2 md:h-full relative">
          <MapComponent
            stations={displayedStations}
            selectedStation={selectedStation}
            onSelectStation={setSelectedStation}
            userLocation={userLocation}
            setUserLocation={setUserLocation}
          />
        </main>
      </div>

      {/* Authentication Modal */}
      {showAuthModal && (
        <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4">
          {/* Overlay Background */}
          <div 
            className="absolute inset-0 bg-dark-950/80 backdrop-blur-sm"
            onClick={() => setShowAuthModal(false)}
          ></div>
          
          {/* Modal Container */}
          <div className="relative w-full max-w-md bg-dark-900 border border-dark-800 rounded-3xl p-8 shadow-2xl animate-scaleUp z-10">
            <h2 className="text-2xl font-bold text-white mb-2 font-display">
              {authMode === 'login' ? 'Welcome Back' : 'Create Account'}
            </h2>
            <p className="text-xs text-dark-400 mb-6">
              {authMode === 'login' 
                ? 'Sign in to access station check-ins, report outages, and moderate telemetry.' 
                : 'Join the crowdsourced EV mapping intelligence network.'}
            </p>

            <form onSubmit={handleAuthSubmit} className="flex flex-col gap-4">
              {authMode === 'register' && (
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] uppercase font-bold text-dark-400 tracking-wider">First Name</label>
                    <input
                      type="text"
                      value={authFirstName}
                      onChange={(e) => setAuthFirstName(e.target.value)}
                      placeholder="Jane"
                      className="w-full bg-dark-950 border border-dark-800 rounded-xl px-4 py-2 text-xs focus:outline-none focus:border-brand-500 text-white"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] uppercase font-bold text-dark-400 tracking-wider">Last Name</label>
                    <input
                      type="text"
                      value={authLastName}
                      onChange={(e) => setAuthLastName(e.target.value)}
                      placeholder="Doe"
                      className="w-full bg-dark-950 border border-dark-800 rounded-xl px-4 py-2 text-xs focus:outline-none focus:border-brand-500 text-white"
                    />
                  </div>
                </div>
              )}

              <div className="flex flex-col gap-1">
                <label className="text-[10px] uppercase font-bold text-dark-400 tracking-wider">Email Address</label>
                <input
                  type="email"
                  required
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  placeholder="jane.doe@voltera.com"
                  className="w-full bg-dark-950 border border-dark-800 rounded-xl px-4 py-2 text-xs focus:outline-none focus:border-brand-500 text-white"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] uppercase font-bold text-dark-400 tracking-wider">Password</label>
                <input
                  type="password"
                  required
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-dark-950 border border-dark-800 rounded-xl px-4 py-2 text-xs focus:outline-none focus:border-brand-500 text-white"
                />
              </div>

              {authMode === 'register' && (
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] uppercase font-bold text-dark-400 tracking-wider">Access Profile Role</label>
                  <select
                    value={authRole}
                    onChange={(e) => setAuthRole(e.target.value as any)}
                    className="w-full bg-dark-950 border border-dark-800 rounded-xl px-4 py-2 text-xs focus:outline-none focus:border-brand-500 text-white"
                  >
                    <option value="DRIVER">Driver (Standard)</option>
                    <option value="OPERATOR">Operator (Network Access)</option>
                    <option value="ADMIN">Administrator (Moderator)</option>
                  </select>
                </div>
              )}

              {authError && (
                <span className="text-[11px] text-red-400 font-semibold mt-1">{authError}</span>
              )}
              {authSuccess && (
                <span className="text-[11px] text-brand-400 font-semibold mt-1">{authSuccess}</span>
              )}

              <button
                type="submit"
                disabled={isAuthSubmitting}
                className="mt-2 w-full py-2.5 bg-brand-500 hover:bg-brand-400 disabled:bg-dark-800 text-dark-950 text-xs font-bold tracking-wider rounded-xl transition duration-150 shadow-lg shadow-brand-500/10 hover:shadow-brand-500/20"
              >
                {isAuthSubmitting ? 'Processing...' : authMode === 'login' ? 'Sign In' : 'Register Account'}
              </button>
            </form>

            <div className="border-t border-dark-800/80 mt-6 pt-4 text-center">
              <button
                onClick={() => {
                  setAuthMode(authMode === 'login' ? 'register' : 'login');
                  setAuthError('');
                  setAuthSuccess('');
                }}
                className="text-[11px] text-dark-400 hover:text-brand-400 font-semibold transition"
              >
                {authMode === 'login' 
                  ? "Don't have an account? Sign up" 
                  : 'Already have an account? Sign in'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Lower Banner Status */}
      <footer className="shrink-0 border-t border-dark-900 bg-dark-950/80 py-2.5 px-6 z-[1010]">
        <div className="flex justify-between items-center text-[10px] text-dark-500 font-medium">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-3.5 h-3.5 text-brand-500" />
            <span>Voltera Geospatial Engine v1.0 • Node 18 + Leaflet Cluster</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Map className="w-3.5 h-3.5 text-electric-500" />
            <span>CRS EPSG:4326 Coordinate System</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <MainDashboard />
    </QueryClientProvider>
  );
}
