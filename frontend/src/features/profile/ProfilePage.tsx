import * as React from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useVehicles } from '@/hooks/useVehicles';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ApiErrorBanner } from '@/components/ui/ApiErrorBanner';
import { 
  User, 
  Settings, 
  Car, 
  Heart, 
  History, 
  Save, 
  Check, 
  ShieldCheck,
  Bell,
  Gauge,
  Sliders,
  AlertTriangle
} from 'lucide-react';

interface Preferences {
  targetSoc: number;
  maxSpeedKmh: number;
  costCapInr: number;
  notifyOnPeak: boolean;
  notifyOnOutage: boolean;
  notifyOnFinish: boolean;
}

const DEFAULT_PREFERENCES: Preferences = {
  targetSoc: 80,
  maxSpeedKmh: 100,
  costCapInr: 1200,
  notifyOnPeak: true,
  notifyOnOutage: true,
  notifyOnFinish: false,
};

const MOCK_FAVORITE_STATIONS: any[] = [];
const MOCK_RECENT_TRIPS: any[] = [];

export default function ProfilePage() {
  const { user, updateProfile, isLoading: isAuthLoading } = useAuth();
  const { data: dbVehicles = [], isLoading: isVehiclesLoading } = useVehicles();

  // Profile Form States
  const [firstName, setFirstName] = React.useState('');
  const [lastName, setLastName] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [isSavingProfile, setIsSavingProfile] = React.useState(false);
  const [apiError, setApiError] = React.useState<unknown>(null);
  const [saveSuccess, setSaveSuccess] = React.useState(false);

  // Load user data on change
  React.useEffect(() => {
    if (user) {
      setFirstName(user.first_name || '');
      setLastName(user.last_name || '');
      setEmail(user.email || '');
    }
  }, [user]);

  // Preferences Storage Adapter
  const [preferences, setPreferences] = React.useState<Preferences>(() => {
    const cached = localStorage.getItem('voltera_preferences');
    return cached ? JSON.parse(cached) : DEFAULT_PREFERENCES;
  });

  const handlePreferenceChange = <K extends keyof Preferences>(key: K, value: Preferences[K]) => {
    setPreferences((prev) => {
      const next = { ...prev, [key]: value };
      localStorage.setItem('voltera_preferences', JSON.stringify(next));
      return next;
    });
  };

  // Submit profile edit with optimistic updates
  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setApiError(null);
    setSaveSuccess(false);
    setIsSavingProfile(true);

    try {
      await updateProfile({
        first_name: firstName,
        last_name: lastName,
        email: email,
      });
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      setApiError(err);
    } finally {
      setIsSavingProfile(false);
    }
  };

  const isLoading = isAuthLoading || isVehiclesLoading;

  if (isLoading) {
    return (
      <div className="space-y-6 animate-fadeIn">
        {/* Profile Card Shimmer */}
        <div className="rounded-[32px] border border-white/10 bg-background-elevated/70 p-8 shadow-[0_20px_80px_rgba(0,0,0,0.18)] backdrop-blur-xl">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center">
            <div className="h-20 w-20 rounded-full animate-shimmer" />
            <div className="space-y-3 flex-1">
              <div className="h-6 w-48 rounded animate-shimmer" />
              <div className="h-4 w-72 rounded animate-shimmer" />
            </div>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="h-96 rounded-3xl border border-white/10 bg-background-elevated/50 animate-shimmer" />
          <div className="h-96 rounded-3xl border border-white/10 bg-background-elevated/50 animate-shimmer" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header Profile Dashboard info */}
      <section className="rounded-[32px] border border-white/10 bg-background-elevated/70 p-6 shadow-[0_20px_80px_rgba(0,0,0,0.18)] backdrop-blur-xl sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-4.5">
            <div className="flex h-16 w-16 items-center justify-center rounded-full border border-brand-500/20 bg-brand-500/10 text-brand-400">
              <User className="h-8 w-8" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                  {user?.first_name ? `${user.first_name} ${user.last_name || ''}` : 'Driver Profile'}
                </h1>
                <Badge variant="muted" className="border-brand-500/20 bg-brand-500/10 text-brand-300 text-[10px] uppercase font-bold tracking-wider">
                  {user?.role || 'DRIVER'}
                </Badge>
              </div>
              <p className="text-sm text-foreground-muted">{user?.email}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs font-mono font-bold text-brand-300 rounded-2xl border border-brand-500/15 bg-brand-500/5 px-4 py-2">
            <ShieldCheck className="h-4 w-4" />
            <span>Account Verified & Active</span>
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
        {/* Edit Profile Configuration */}
        <Card className="rounded-[28px] border-white/10 bg-background-elevated/60 shadow-xl backdrop-blur-lg">
          <CardHeader>
            <CardTitle className="text-lg font-bold flex items-center gap-2">
              <Settings className="h-5 w-5 text-brand-300" />
              Account Settings
            </CardTitle>
            <CardDescription className="text-xs">Update your identity and connection parameters.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleProfileSubmit} className="space-y-4">
              <ApiErrorBanner error={apiError} />

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="pf-fname" className="text-xs font-semibold text-foreground-muted">First Name</label>
                  <Input
                    id="pf-fname"
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="Arjun"
                    className="bg-dark-950/60 border-white/5 h-10 text-xs"
                    required
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="pf-lname" className="text-xs font-semibold text-foreground-muted">Last Name</label>
                  <Input
                    id="pf-lname"
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="Sharma"
                    className="bg-dark-950/60 border-white/5 h-10 text-xs"
                    required
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="pf-email" className="text-xs font-semibold text-foreground-muted">Email Address</label>
                <Input
                  id="pf-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="arjun.sharma@voltera.in"
                  className="bg-dark-950/60 border-white/5 h-10 text-xs"
                  required
                />
              </div>

              <div className="pt-2 flex items-center justify-between">
                {saveSuccess ? (
                  <span className="flex items-center gap-1.5 text-xs text-brand-300 font-semibold animate-fadeIn">
                    <Check className="h-4 w-4" /> Profile saved successfully!
                  </span>
                ) : <span />}

                <Button type="submit" disabled={isSavingProfile} className="gap-2 text-xs btn-hover-glow">
                  {isSavingProfile ? 'Saving...' : <><Save className="h-4 w-4" /> Save Profile</>}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Smart Trip Preferences Controls */}
        <Card className="rounded-[28px] border-white/10 bg-background-elevated/60 shadow-xl backdrop-blur-lg">
          <CardHeader>
            <CardTitle className="text-lg font-bold flex items-center gap-2">
              <Sliders className="h-5 w-5 text-electric-300" />
              Routing & Charging Preferences
            </CardTitle>
            <CardDescription className="text-xs">Customize the physics algorithms and charging offsets.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            {/* Target SOC slider */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-foreground-muted">Default Target SoC Limit</span>
                <span className="font-mono text-brand-300 font-bold">{preferences.targetSoc}%</span>
              </div>
              <input
                type="range"
                min="60"
                max="100"
                step="5"
                value={preferences.targetSoc}
                onChange={(e) => handlePreferenceChange('targetSoc', parseInt(e.target.value))}
                className="w-full accent-brand-500 cursor-pointer bg-dark-950/80 rounded-lg h-2"
              />
            </div>

            {/* Max highway speed */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-foreground-muted flex items-center gap-1">
                  <Gauge className="h-3.5 w-3.5" /> Simulation Speed Cap
                </span>
                <span className="font-mono text-electric-300 font-bold">{preferences.maxSpeedKmh} km/h</span>
              </div>
              <input
                type="range"
                min="80"
                max="120"
                step="5"
                value={preferences.maxSpeedKmh}
                onChange={(e) => handlePreferenceChange('maxSpeedKmh', parseInt(e.target.value))}
                className="w-full accent-electric-500 cursor-pointer bg-dark-950/80 rounded-lg h-2"
              />
            </div>

            {/* Max cost cap slider */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-foreground-muted">Max Cost Cap per Charge Session</span>
                <span className="font-mono text-brand-300 font-bold">₹{preferences.costCapInr}</span>
              </div>
              <input
                type="range"
                min="500"
                max="2500"
                step="100"
                value={preferences.costCapInr}
                onChange={(e) => handlePreferenceChange('costCapInr', parseInt(e.target.value))}
                className="w-full accent-brand-500 cursor-pointer bg-dark-950/80 rounded-lg h-2"
              />
            </div>

            {/* Notifications switches togglers */}
            <div className="pt-3 border-t border-white/5 space-y-3">
              <p className="text-[10px] font-bold uppercase tracking-wider text-dark-400 flex items-center gap-1.5">
                <Bell className="h-3.5 w-3.5 text-brand-400" /> Notifications & Alerts
              </p>
              
              <div className="flex items-center justify-between text-xs">
                <span className="text-foreground-muted">Dynamic Time-of-Day Peak Pricing Alerts</span>
                <input
                  type="checkbox"
                  checked={preferences.notifyOnPeak}
                  onChange={(e) => handlePreferenceChange('notifyOnPeak', e.target.checked)}
                  className="rounded border-white/15 accent-brand-500 w-4 h-4 cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="text-foreground-muted">Sanitation alerts on highway stops</span>
                <input
                  type="checkbox"
                  checked={preferences.notifyOnOutage}
                  onChange={(e) => handlePreferenceChange('notifyOnOutage', e.target.checked)}
                  className="rounded border-white/15 accent-brand-500 w-4 h-4 cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="text-foreground-muted">Notify when charging hits target SoC</span>
                <input
                  type="checkbox"
                  checked={preferences.notifyOnFinish}
                  onChange={(e) => handlePreferenceChange('notifyOnFinish', e.target.checked)}
                  className="rounded border-white/15 accent-brand-500 w-4 h-4 cursor-pointer"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Left Bottom: Registered Vehicles & Favorites */}
        <div className="space-y-6">
          {/* Active Garage Vehicles */}
          <Card className="rounded-[28px] border-white/10 bg-background-elevated/60 shadow-xl backdrop-blur-lg">
            <CardHeader>
              <CardTitle className="text-lg font-bold flex items-center gap-2">
                <Car className="h-5 w-5 text-brand-300" />
                Active Garage Telemetry
              </CardTitle>
              <CardDescription className="text-xs">Your registered vehicles synced in current database.</CardDescription>
            </CardHeader>
            <CardContent>
              {dbVehicles.length === 0 ? (
                <div className="text-center py-6 border border-dashed border-white/10 rounded-2xl text-xs text-foreground-soft flex flex-col items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-amber-500/80" />
                  No vehicles registered in backend database garage. Go to the "My Garage" tab to register your EV.
                </div>
              ) : (
                <div className="space-y-3">
                  {dbVehicles.map((v) => (
                    <div key={v.id} className="flex items-center justify-between border border-white/5 bg-dark-950/40 rounded-2xl p-3.5 text-xs">
                      <div>
                        <p className="font-bold text-white">{v.make} {v.model}</p>
                        <p className="text-[10px] text-foreground-muted font-mono mt-0.5">{v.license_plate} • {v.connector_type}</p>
                      </div>
                      <Badge variant="muted" className="border-brand-500/25 bg-brand-500/10 text-brand-300 font-mono">
                        {v.max_charge_power_kw} kW
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Favorite Stations */}
          <Card className="rounded-[28px] border-white/10 bg-background-elevated/60 shadow-xl backdrop-blur-lg">
            <CardHeader>
              <CardTitle className="text-lg font-bold flex items-center gap-2">
                <Heart className="h-5 w-5 text-rose-400" />
                Favorite Highway Stops
              </CardTitle>
              <CardDescription className="text-xs">Quick-access routes corridors chargers bookmarked.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {MOCK_FAVORITE_STATIONS.length === 0 ? (
                <div className="text-center py-6 border border-dashed border-white/10 rounded-2xl text-xs text-foreground-soft flex flex-col items-center gap-2">
                  <Heart className="h-5 w-5 text-rose-400/40" />
                  No bookmarked stations. Explore the network map to favorite stations.
                </div>
              ) : (
                MOCK_FAVORITE_STATIONS.map((st) => (
                  <div key={st.id} className="flex items-center justify-between border border-white/5 bg-dark-950/40 rounded-2xl p-3.5 text-xs">
                    <div>
                      <p className="font-bold text-white">{st.name}</p>
                      <p className="text-[10px] text-foreground-muted mt-0.5">{st.route}</p>
                    </div>
                    <div className="text-right">
                      <span className="rounded bg-dark-800 text-[10px] font-semibold text-brand-300 py-0.5 px-2 font-mono">
                        {st.chargingSpeed}
                      </span>
                      <p className="text-[10px] text-amber-400 font-bold mt-1">★ {st.rating}</p>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Bottom: Recent Trips */}
        <Card className="rounded-[28px] border-white/10 bg-background-elevated/60 shadow-xl backdrop-blur-lg">
          <CardHeader>
            <CardTitle className="text-lg font-bold flex items-center gap-2">
              <History className="h-5 w-5 text-brand-300" />
              Recent Corridors Voyages
            </CardTitle>
            <CardDescription className="text-xs">Trip log analytics sync from highway planner.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {MOCK_RECENT_TRIPS.length === 0 ? (
              <div className="text-center py-8 border border-dashed border-white/10 rounded-2xl text-xs text-foreground-soft flex flex-col items-center gap-2">
                <History className="h-5 w-5 text-brand-300/40" />
                No recent trips planned. Register your EV and use the Voyage Planner to save routes.
              </div>
            ) : (
              MOCK_RECENT_TRIPS.map((tr) => (
                <div key={tr.id} className="border border-white/5 bg-dark-950/40 rounded-2xl p-4 text-xs space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="font-bold text-white">{tr.route}</p>
                    <span className="text-[10px] font-mono text-foreground-soft font-semibold">{tr.date}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-center pt-2 border-t border-white/5">
                    <div>
                      <p className="text-[10px] uppercase font-bold text-dark-400">Distance</p>
                      <p className="font-mono text-white font-bold mt-0.5">{tr.distance}</p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase font-bold text-dark-400">Energy Draw</p>
                      <p className="font-mono text-white font-bold mt-0.5">{tr.energyUsed}</p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase font-bold text-dark-400">Efficiency</p>
                      <p className="font-mono text-brand-300 font-bold mt-0.5">{tr.efficiency}</p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
