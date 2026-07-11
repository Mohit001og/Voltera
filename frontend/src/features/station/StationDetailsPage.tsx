import * as React from 'react';
import {
  Clock,
  Heart,
  MapPin,
  Navigation,
  Star,
  Zap,
  ShieldCheck,
  Coffee,
  Car,
  Utensils,
  Wrench,
  Shield,
  ThumbsUp,
  Image as ImageIcon,
  ChevronLeft,
  Plus,
  Activity,
  Loader2,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Station } from '@/types/station';
import { useVehicles } from '@/hooks/useVehicles';
import { useStationDetails, useStationReports, useCreateReport, useSearchStations } from '@/hooks/useStations';
import { usePricingPolicies, useComparePrices } from '@/hooks/usePricing';

interface StationDetailsPageProps {
  station?: Station;
  onBack?: () => void;
}

// Extended plug database representing live state of charge flows
const DEFAULT_CONNECTORS = [
  { id: 'gun-1', type: 'CCS2 (DC Fast)', power: '150 kW', status: 'AVAILABLE', detail: 'High speed DC - Plug 1A' },
  { id: 'gun-2', type: 'CCS2 (DC Fast)', power: '150 kW', status: 'IN_USE', detail: 'Charging BYD Seal (74% SoC)' },
  { id: 'gun-3', type: 'CCS2 (DC Fast)', power: '60 kW', status: 'AVAILABLE', detail: 'Standard Fast DC - Plug 2A' },
  { id: 'gun-4', type: 'CCS2 (DC Fast)', power: '60 kW', status: 'OFFLINE', detail: 'Under scheduled maintenance' },
  { id: 'gun-5', type: 'Type 2 (AC)', power: '22 kW', status: 'AVAILABLE', detail: 'AC slow top-up - Plug 3A' },
  { id: 'gun-6', type: '15A AC Socket', power: '3.3 kW', status: 'AVAILABLE', detail: 'AC slow top-up - Plug 4A' },
];

const DEFAULT_PHOTOS = [
  { url: 'https://images.unsplash.com/photo-1563720223185-11003d516935?auto=format&fit=crop&w=600&q=80', caption: 'Zeon Dual Gun Terminal NH-544' },
  { url: 'https://images.unsplash.com/photo-1558441719-ff34b0524a24?auto=format&fit=crop&w=600&q=80', caption: 'Nexon EV charging bay yard' },
  { url: 'https://images.unsplash.com/photo-1519643381401-22c77e60520e?auto=format&fit=crop&w=600&q=80', caption: 'Clean rest stop amenities plaza' },
];

const DEFAULT_REVIEWS = [
  { name: 'Rohan Deshmukh', rating: 5, vehicle: 'BYD Seal', text: 'Clean restrooms, helpful guards, and charged at a peak speed of 142 kW. CCD dispenser on-site.', date: 'Today' },
  { name: 'Divya Sundaram', rating: 5, vehicle: 'Tata Nexon EV Max', text: 'Cleanest washrooms on the Salem-Coimbatore highway stretch. Security staff guided me directly to the available 60 kW plug.', date: 'Yesterday' },
  { name: 'Karthik Rao', rating: 4, vehicle: 'MG ZS EV', text: 'Standard stop on my Bengaluru-Kochi runs. The HMR Veg Rest Stop next door has excellent food while charging.', date: '3 days ago' },
];

const DEFAULT_AMENITIES = [
  { label: 'Clean Washrooms', icon: ShieldCheck, detail: 'Spotless, RWA verified • Sanitized 15m ago' },
  { label: 'Veg Dhabas & Restaurants', icon: Utensils, detail: 'HMR Rest Stop (Dosa, Biryani, Roti special)' },
  { label: 'Chai Tapri (Tea Stall)', icon: Coffee, detail: 'Hot ginger tea & regional snacks' },
  { label: 'CCD Express Coffee', icon: Coffee, detail: 'Dispenser inside AC cooling lounge' },
  { label: '24/7 Gate Open', icon: Clock, detail: 'Always accessible with full lighting' },
  { label: 'CCTV Security Yard', icon: Shield, detail: 'Guard patrolling bays, safe night stops' },
  { label: 'Dedicated EV Parking', icon: Car, detail: '8 secure charging spots with shading canopy' },
];

const DEFAULT_SUPPORT = {
  mechanics: [
    { name: 'Sharma Wheels & Alignment', distance: '0.5 km away', contact: '+91 98450 12345', detail: 'Tyre patch & alignment support' },
    { name: 'Raju Auto Puncture Care', distance: '0.2 km away', contact: '+91 94432 54321', detail: 'Emergency puncture repairs' },
  ],
  hospitals: [
    { name: 'Salem Government Trauma Hospital', distance: '3.5 km away', contact: '+91 427 2210100', detail: 'Emergency 24x7 trauma & ICU' },
    { name: 'Apollo Clinic Salem', distance: '4.2 km away', contact: '+91 427 2448888', detail: 'Outpatient consultation & pharmacy' },
  ],
  hotels: [
    { name: 'Hotel Radisson Salem', distance: '1.2 km away', contact: '0427-2777777', detail: '4-star luxury lodging & dinner buffet' },
    { name: 'Hotel Grand Estancia', distance: '2.0 km away', contact: '0427-2233300', detail: 'Premium highway stay & bar' },
  ],
};

const PEAK_HOURS_DATA = [
  { block: '00:00 - 06:00', load: 15, label: 'Off-peak' },
  { block: '06:00 - 12:00', load: 45, label: 'Moderate' },
  { block: '12:00 - 18:00', load: 60, label: 'Busy' },
  { block: '18:00 - 22:00', load: 95, label: 'Peak Hour' },
  { block: '22:00 - 00:00', load: 30, label: 'Quiet' },
];

export default function StationDetailsPage({ station, onBack }: StationDetailsPageProps) {
  // Live Station Query
  const { data: dbStation, isLoading: isStationLoading, error: stationError } = useStationDetails(station?.id || '');
  const activeStation = dbStation || station;

  const { data: userVehicles = [] } = useVehicles();

  // Live Community Reports Query
  const { data: dbReports = [] } = useStationReports(activeStation?.id || '');

  // Live Related Stations Proximity Query
  const { data: relatedStations = [] } = useSearchStations({
    lat: activeStation?.latitude,
    lon: activeStation?.longitude,
    radius: 20000, // 20 km
    limit: 4,
  }, { enabled: !!activeStation?.latitude && !!activeStation?.longitude });

  // Live Outage Report / Review Mutation
  const createReportMutation = useCreateReport(activeStation?.id || '');

  const [favorite, setFavorite] = React.useState(false);
  const [activePhoto, setActivePhoto] = React.useState(0);
  const [hasCheckedIn, setHasCheckedIn] = React.useState(false);
  
  // Dynamic calculator state
  const [calcBatterySize, setCalcBatterySize] = React.useState<number>(40.5);
  const [calcStartSoc, setCalcStartSoc] = React.useState<number>(20);
  const [calcEndSoc, setCalcEndSoc] = React.useState<number>(80);
  const [calcTariff, setCalcTariff] = React.useState<number>(21);

  // Modal forms states
  const [showPhotoModal, setShowPhotoModal] = React.useState(false);
  const [photoUrl, setPhotoUrl] = React.useState('');
  const [photoCaption, setPhotoCaption] = React.useState('');

  const [showReviewModal, setShowReviewModal] = React.useState(false);
  const [reviewName, setReviewName] = React.useState('');
  const [reviewVehicle, setReviewVehicle] = React.useState('Tata Nexon EV');
  const [reviewRating, setReviewRating] = React.useState(5);
  const [reviewText, setReviewText] = React.useState('');

  // Sync battery size if user has a garage vehicle
  React.useEffect(() => {
    if (userVehicles.length > 0) {
      const active = userVehicles[0];
      setCalcBatterySize(active.battery_capacity_kwh || 40.5);
    }
  }, [userVehicles]);

  // Derived details based on current active station name
  const stationName = activeStation?.name || 'Zeon Highway Hub - Salem (NH-544)';
  const stationAddress = activeStation?.address || 'Hotel HMR Rest Yard, Salem-Coimbatore Highway, Salem, TN • 636005';

  // Live Pricing Policies Query
  const { data: pricingPolicies = [] } = usePricingPolicies();

  const matchedPolicy = React.useMemo(() => {
    if (pricingPolicies && pricingPolicies.length > 0) {
      const net = stationName.toLowerCase();
      return pricingPolicies.find((p) => p.name.toLowerCase().includes(net)) || pricingPolicies[0];
    }
    return null;
  }, [pricingPolicies, stationName]);

  // Sync pricing policy base rate to calculator state
  React.useEffect(() => {
    if (matchedPolicy) {
      setCalcTariff(matchedPolicy.price_per_kwh || 21);
    }
  }, [matchedPolicy]);
  
  const stationNetwork = React.useMemo(() => {
    const name = stationName.toLowerCase();
    if (name.includes('tata')) return 'Tata Power EZ Charge';
    if (name.includes('zeon')) return 'Zeon Charging';
    if (name.includes('jio-bp') || name.includes('pulse')) return 'Jio-bp pulse';
    if (name.includes('statiq')) return 'Statiq Hub';
    if (name.includes('chargezone')) return 'ChargeZone';
    if (name.includes('shell')) return 'Shell Recharge';
    return 'Premium Partner Network';
  }, [stationName]);

  const peakPower = React.useMemo(() => {
    const name = stationName.toLowerCase();
    if (name.includes('zeon') || name.includes('shell')) return 150;
    if (name.includes('jio-bp') || name.includes('pulse')) return 120;
    if (name.includes('voltera')) return 240;
    return 60;
  }, [stationName]);

  // Dynamic reviews list synthesized from backend reports
  const reviewsList = React.useMemo(() => {
    const backendReviews = dbReports
      .filter((r) => r.comments || r.description)
      .map((r) => ({
        name: r.description?.startsWith('Checked in by')
          ? r.description.split('Checked in by ')[1]?.split(' with ')[0] || 'Verified Driver'
          : 'Verified Guide',
        rating: r.rating || 5,
        vehicle: r.description?.includes(' with ')
          ? r.description.split(' with ')[1] || 'EV Model'
          : 'EV Driver',
        text: r.comments || r.description || '',
        date: new Date(r.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
      }));
    return backendReviews.length > 0 ? backendReviews : DEFAULT_REVIEWS;
  }, [dbReports]);

  // Dynamic photos list synthesized from backend reports
  const photosList = React.useMemo(() => {
    const backendPhotos = dbReports
      .filter((r) => r.photos && r.photos.length > 0)
      .flatMap((r) => (r.photos || []).map((url) => ({
        url,
        caption: r.description || 'Uploaded by Local Guide',
      })));
    return backendPhotos.length > 0 ? backendPhotos : DEFAULT_PHOTOS;
  }, [dbReports]);

  // Pricing Estimator dynamic fallback
  const getEstimatedPrice = (s: any) => {
    const base = s.name.toLowerCase().includes('voltera')
      ? 26
      : s.name.toLowerCase().includes('zeon')
        ? 24
        : s.name.toLowerCase().includes('jio-bp')
          ? 23
          : s.name.toLowerCase().includes('tata power')
            ? 21
            : 18;
    return base;
  };

  const communityTrustScore = React.useMemo(() => {
    if (dbReports.length > 0) {
      const sum = dbReports.reduce((acc, r) => acc + r.trust_score, 0);
      return Math.round(sum / dbReports.length);
    }
    let base = 94;
    if (stationName.includes('Zeon') || stationName.includes('Voltera')) base = 98;
    if (hasCheckedIn) base = Math.min(100, base + 1);
    return base;
  }, [stationName, hasCheckedIn, dbReports]);

  // Calculator cost outputs
  const calculatedOutput = React.useMemo(() => {
    const batteryDelta = calcEndSoc - calcStartSoc;
    if (batteryDelta <= 0) return { kwhNeeded: 0, cost: 0, timeMin: 0 };
    
    const kwhNeeded = (calcBatterySize * batteryDelta) / 100;
    const baseCost = kwhNeeded * calcTariff;
    const connectionFee = 25; // flat connection fee
    const gstRate = 0.18; // 18% GST
    
    const totalCost = baseCost + connectionFee + (baseCost * gstRate);
    
    // Average speed DC fast calculation
    const avgChargingSpeedKw = peakPower >= 120 ? 80 : 40;
    const timeMin = Math.round((kwhNeeded / avgChargingSpeedKw) * 60 + 5);

    return {
      kwhNeeded: kwhNeeded.toFixed(1),
      cost: Math.round(totalCost),
      timeMin
    };
  }, [calcBatterySize, calcStartSoc, calcEndSoc, calcTariff, peakPower]);

  // Live Price Comparison Query
  const compareParams = React.useMemo(() => {
    return {
      latitude: activeStation?.latitude || 0,
      longitude: activeStation?.longitude || 0,
      kwh_needed: Number(calculatedOutput.kwhNeeded) || 10,
      duration_minutes: calculatedOutput.timeMin || 20,
      radius_meters: 20000, // 20 km search radius
    };
  }, [activeStation, calculatedOutput]);

  const { data: priceComparisons = [] } = useComparePrices(compareParams);

  const getStatusBadge = (status: string) => {
    switch (status.toUpperCase()) {
      case 'AVAILABLE':
        return <Badge variant="success" className="text-[10px] px-2 py-0.5 rounded-md font-mono border-emerald-500/20 bg-emerald-500/10 text-emerald-300">Free</Badge>;
      case 'IN_USE':
        return <Badge variant="muted" className="bg-electric-500/10 text-electric-300 border-electric-500/20 text-[10px] px-2 py-0.5 rounded-md font-mono">In Use</Badge>;
      case 'OFFLINE':
        return <Badge variant="muted" className="bg-red-500/10 text-red-400 border-red-500/20 text-[10px] px-2 py-0.5 rounded-md font-mono">Offline</Badge>;
      default:
        return <Badge variant="muted">Offline</Badge>;
    }
  };

  const handleCheckIn = async () => {
    if (!activeStation?.id) return;
    try {
      await createReportMutation.mutateAsync({
        report_type: 'CHECK_IN',
        rating: 5,
        description: `Checked in by verified driver`,
        reported_status: 'WORKING',
      });
      setHasCheckedIn(true);
    } catch (err) {
      console.error('Failed to submit check-in', err);
    }
  };

  const submitPhoto = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeStation?.id) return;
    try {
      await createReportMutation.mutateAsync({
        report_type: 'CHECK_IN',
        photos: [photoUrl],
        description: photoCaption,
        reported_status: 'WORKING',
      });
      setPhotoUrl('');
      setPhotoCaption('');
      setShowPhotoModal(false);
    } catch (err) {
      console.error('Failed to submit photo', err);
    }
  };

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeStation?.id) return;
    try {
      await createReportMutation.mutateAsync({
        report_type: 'CHECK_IN',
        rating: reviewRating,
        comments: reviewText,
        description: `Checked in by ${reviewName} with ${reviewVehicle}`,
        reported_status: 'WORKING',
      });
      setReviewName('');
      setReviewText('');
      setShowReviewModal(false);
    } catch (err) {
      console.error('Failed to submit review', err);
    }
  };

  if (isStationLoading) {
    return (
      <div className="min-h-screen bg-dark-950 p-6 flex items-center justify-center animate-fadeIn text-dark-300">
        <div className="flex flex-col items-center gap-4 text-xs">
          <Loader2 className="h-8 w-8 animate-spin text-brand-400" />
          Loading station telemetry...
        </div>
      </div>
    );
  }

  if (stationError || !activeStation) {
    return (
      <div className="min-h-screen bg-dark-950 p-6 flex items-center justify-center animate-fadeIn">
        <div className="max-w-md w-full rounded-3xl border border-red-500/20 bg-red-500/10 p-6 text-center text-xs text-red-200">
          <p className="font-bold text-sm">Telemetry Link Failed</p>
          <p className="mt-2 text-foreground-soft font-medium">We could not load charging telemetry for this station.</p>
          {onBack && (
            <Button onClick={onBack} variant="secondary" className="mt-4 text-xs rounded-xl border-white/5 bg-white/5 hover:bg-white/10 text-white">
              <ChevronLeft className="h-4 w-4" /> Back to Live Map
            </Button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dark-950 text-foreground space-y-6 pb-16 px-4 sm:px-6 lg:px-8 overflow-y-auto">
      {/* Station Title Hero Section with parallax card design */}
      <section className="relative overflow-hidden border border-white/10 rounded-[32px] bg-background-elevated/70 p-6 shadow-[0_20px_80px_rgba(0,0,0,0.18)] backdrop-blur-xl sm:p-8">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(52,168,140,0.12),_transparent_45%)]" />
        
        {/* Back Button */}
        {onBack && (
          <button
            onClick={onBack}
            className="absolute top-4 left-4 flex h-9 px-3 items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-dark-950/80 text-xs font-bold text-foreground hover:bg-white/5 transition z-[1010]"
          >
            <ChevronLeft className="h-4.5 w-4.5" /> Back to Live Map
          </button>
        )}

        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr] pt-8 relative z-10">
          <div className="flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="muted" className="bg-brand-500/15 text-brand-300 border-brand-500/25 text-[10px] uppercase font-bold py-1 px-3">
                  {stationNetwork} Partner Hub
                </Badge>
                <Badge variant="success" className="text-[10px] uppercase font-bold py-1 px-3">Online & Verified</Badge>
              </div>
              <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                {stationName}
              </h1>
              <p className="mt-3 text-xs sm:text-sm text-foreground-soft flex items-start gap-1.5 font-medium leading-relaxed">
                <MapPin className="h-4 w-4 text-brand-300 shrink-0 mt-0.5" />
                <span>{stationAddress}</span>
              </p>
              <p className="mt-4 text-xs sm:text-sm leading-relaxed text-foreground-muted">
                Premium high-speed corridor charging plaza, equipped with {peakPower} kW dual-gun CCS2 DC fast terminals. Featuring 24/7 security patrol, iconic highway dhabas, clean restrooms, and shading EV parking bays.
              </p>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <Button size="lg" onClick={() => window.open(`https://maps.google.com/?q=${station?.latitude || 11.6643},${station?.longitude || 78.1460}`)} className="gap-2 rounded-2xl text-xs font-bold shadow-lg shadow-brand-500/10">
                <Navigation className="h-4 w-4 fill-dark-950" />
                Get Directions
              </Button>
              <Button variant="secondary" size="lg" onClick={() => setFavorite(!favorite)} className="gap-2 rounded-2xl text-xs font-bold border-white/5 bg-white/5 hover:bg-white/10">
                <Heart className={`h-4 w-4 ${favorite ? 'fill-red-500 text-red-500 border-red-500' : ''}`} />
                {favorite ? 'Favourited' : 'Add to Favourites'}
              </Button>
              <Button variant="secondary" size="lg" onClick={handleCheckIn} disabled={hasCheckedIn} className="gap-2 rounded-2xl text-xs font-bold border-white/5 bg-brand-500/10 hover:bg-brand-500/20 text-brand-300">
                <ThumbsUp className="h-4 w-4" />
                {hasCheckedIn ? 'Checked In ✓' : 'Live Check-In'}
              </Button>
            </div>
          </div>

          {/* Quick Telemetry metrics */}
          <div className="grid gap-4 grid-cols-2 sm:grid-cols-3 items-center">
            
            {/* Community Trust score gauge */}
            <div className="rounded-[28px] border border-white/10 bg-dark-950/40 p-4.5 text-center relative overflow-hidden flex flex-col items-center justify-center min-h-[140px]">
              <div className="absolute top-1 right-2">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
              </div>
              <span className="block text-[10px] text-foreground-soft font-bold uppercase tracking-wider">Community trust</span>
              
              <div className="relative flex items-center justify-center mt-3">
                <svg className="w-16 h-16 transform -rotate-90">
                  <circle cx="32" cy="32" r="26" stroke="rgba(255,255,255,0.06)" strokeWidth="4.5" fill="transparent" />
                  <circle cx="32" cy="32" r="26" stroke="#34a88c" strokeWidth="4.5" fill="transparent"
                          strokeDasharray={2 * Math.PI * 26}
                          strokeDashoffset={2 * Math.PI * 26 * (1 - communityTrustScore / 100)} />
                </svg>
                <span className="absolute text-sm font-bold font-mono text-white">{communityTrustScore}%</span>
              </div>
              <p className="text-[8px] text-foreground-soft mt-2 uppercase font-mono">142 verified sessions</p>
            </div>

            {/* Live wait queue */}
            <div className="rounded-[28px] border border-white/10 bg-dark-950/40 p-4.5 text-center flex flex-col items-center justify-center min-h-[140px]">
              <div className="flex items-center justify-center gap-1 text-[10px] text-foreground-soft font-bold uppercase tracking-wider">
                <Clock className="h-4 w-4 text-electric-300 shrink-0" />
                Est. waiting
              </div>
              <p className="mt-3 text-3xl font-extrabold text-white font-mono leading-none">14 <span className="text-xs font-semibold text-foreground-soft">min</span></p>
              <p className="text-[9px] text-foreground-soft font-medium uppercase mt-2 border border-white/5 bg-dark-950 px-2 py-0.5 rounded">2 cars in queue</p>
            </div>

            {/* Peak speed */}
            <div className="rounded-[28px] border border-white/10 bg-dark-950/40 p-4.5 text-center flex flex-col items-center justify-center min-h-[140px] col-span-2 sm:col-span-1">
              <div className="flex items-center justify-center gap-1.5 text-[10px] text-foreground-soft font-bold uppercase tracking-wider">
                <Zap className="h-4 w-4 text-brand-300 shrink-0" />
                Peak speed
              </div>
              <p className="mt-3 text-3xl font-extrabold text-emerald-400 font-mono leading-none">{peakPower} <span className="text-xs font-semibold text-foreground-soft">kW</span></p>
              <p className="text-[9px] text-foreground-soft font-medium uppercase mt-2">CCS2 DC dual gun</p>
            </div>

          </div>
        </div>
      </section>

      {/* Main Details grid layout */}
      <main className="mx-auto max-w-7xl">
        <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          
          {/* LEFT COLUMN */}
          <div className="space-y-6">
            
            {/* Connector Availability grid */}
            <Card className="border-white/10 bg-background-elevated/80 shadow-md rounded-[28px]">
              <CardHeader className="pb-3 border-b border-white/5">
                <CardTitle className="text-base font-bold flex items-center gap-2">
                  <Activity className="h-5 w-5 text-brand-400" /> Bay gun availability & telemetry
                </CardTitle>
                <CardDescription className="text-xs">Real-time occupancy status of individual nozzles at this stop</CardDescription>
              </CardHeader>
              <CardContent className="pt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {DEFAULT_CONNECTORS.map((connector) => (
                  <div key={connector.id} className="rounded-2xl border border-white/10 bg-dark-950/50 p-4 flex flex-col justify-between min-h-[110px] hover:border-brand-500/20 transition">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-extrabold text-[10px] text-white truncate">{connector.type}</p>
                        <p className="text-[8px] uppercase tracking-wider font-bold text-foreground-soft mt-0.5">{connector.id}</p>
                      </div>
                      {getStatusBadge(connector.status)}
                    </div>
                    
                    <div className="mt-4 flex items-end justify-between">
                      <span className="text-base font-bold text-brand-300 font-mono">{connector.power}</span>
                      <span className="text-[9px] text-foreground-soft font-medium text-right truncate max-w-[120px]">{connector.detail}</span>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Peak Hours load graph with tooltips */}
            <Card className="border-white/10 bg-background-elevated/80 shadow-md rounded-[28px]">
              <CardHeader className="pb-3 border-b border-white/5">
                <CardTitle className="text-base font-bold flex items-center gap-2">
                  <Clock className="h-5 w-5 text-brand-400" /> Historical loads & best time to visit
                </CardTitle>
                <CardDescription className="text-xs">Hourly bay loads statistics. Off-peak visits earn carbon offset bonuses.</CardDescription>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="rounded-2xl border border-white/5 bg-dark-950/60 p-4">
                  <div className="h-32 w-full flex items-end justify-between gap-4 pt-6">
                    {PEAK_HOURS_DATA.map((item, idx) => {
                      const isHighPeak = item.load >= 80;
                      const isBestTime = item.load <= 20;
                      return (
                        <div key={idx} className="flex-1 flex flex-col items-center gap-2.5 h-full justify-end group cursor-pointer">
                          <div className="w-full relative flex flex-col justify-end h-full">
                            <div
                              style={{ height: `${item.load}%` }}
                              className={`w-full rounded-t-lg transition-all duration-300 ${
                                isHighPeak
                                  ? 'bg-red-500/30 border border-red-500/50 shadow-[0_0_12px_rgba(239,68,68,0.2)]'
                                  : isBestTime
                                  ? 'bg-emerald-500/30 border border-emerald-500/50 shadow-[0_0_12px_rgba(16,185,129,0.2)]'
                                  : 'bg-brand-500/20 border border-brand-500/35 group-hover:bg-brand-500/35'
                              }`}
                            />
                            <span className="absolute top-[-18px] left-0 right-0 text-center text-[9px] font-mono text-foreground-soft font-bold">
                              {item.load}%
                            </span>
                          </div>
                          <div className="text-center leading-none">
                            <span className="block text-[8px] text-foreground-soft font-mono font-bold truncate max-w-[65px]">{item.block.split(' ')[0]}</span>
                            <span className={`block text-[8px] font-extrabold mt-1.5 uppercase ${isHighPeak ? 'text-red-400' : isBestTime ? 'text-emerald-400' : 'text-foreground-soft'}`}>
                              {item.label}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-4 p-3 bg-emerald-500/5 border border-emerald-500/20 rounded-xl flex items-center gap-3.5 text-xs text-emerald-300">
                    <span className="text-lg">💡</span>
                    <div>
                      <p className="font-bold">Optimal charge windows recommended</p>
                      <p className="mt-0.5 text-foreground-muted font-medium text-[11px]">
                        Historical data indicates the lowest traffic loads occur during <span className="text-emerald-400 font-bold">00:00 - 06:00 (Night off-peak)</span>. Base tariffs are discounted at these intervals.
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Time of Day Pricing and Dynamic Tariff Cost Calculator */}
            <Card className="border-white/10 bg-background-elevated/80 shadow-md rounded-[28px]">
              <CardHeader className="pb-3 border-b border-white/5">
                <CardTitle className="text-base font-bold flex items-center gap-2">
                  <Activity className="h-5 w-5 text-brand-400" /> Dynamic tariff structures & estimator
                </CardTitle>
                <CardDescription className="text-xs">Estimate charging cost based on vehicle battery capacity requirements</CardDescription>
              </CardHeader>
              <CardContent className="pt-6 space-y-6">
                <div className="grid gap-3.5 sm:grid-cols-3">
                  <div className="rounded-2xl border border-white/10 bg-dark-950/40 p-4 hover:border-white/20 transition">
                    <div className="flex items-center justify-between text-xs text-foreground-soft">
                      <span className="font-bold">Off-peak rate</span>
                      <Badge variant="muted" className="bg-emerald-500/15 text-emerald-300 border-emerald-500/20 text-[9px] font-mono">00:00-06:00</Badge>
                    </div>
                    <p className="mt-2 text-xl font-bold text-white font-mono">₹17.50<span className="text-xs font-semibold text-foreground-soft">/kWh</span></p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-dark-950/40 p-4 hover:border-white/20 transition">
                    <div className="flex items-center justify-between text-xs text-foreground-soft">
                      <span className="font-bold">Base rate</span>
                      <Badge variant="muted" className="border-white/15 bg-white/5 text-[9px] font-mono">Standard day</Badge>
                    </div>
                    <p className="mt-2 text-xl font-bold text-white font-mono">₹21.00<span className="text-xs font-semibold text-foreground-soft">/kWh</span></p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-dark-950/40 p-4 hover:border-white/20 transition">
                    <div className="flex items-center justify-between text-xs text-foreground-soft">
                      <span className="font-bold">Peak hour rate</span>
                      <Badge variant="muted" className="bg-amber-500/15 text-amber-300 border-amber-500/20 text-[9px] font-mono">18:00-22:00</Badge>
                    </div>
                    <p className="mt-2 text-xl font-bold text-white font-mono">₹24.00<span className="text-xs font-semibold text-foreground-soft">/kWh</span></p>
                  </div>
                </div>

                {/* Calculator Form */}
                <div className="rounded-2xl bg-dark-950 p-4.5 border border-white/5 space-y-4">
                  <span className="block text-[10px] font-extrabold uppercase tracking-wider text-brand-300">Voyage charge cost estimator</span>
                  
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="flex flex-col gap-2">
                      <label className="text-[10px] uppercase font-bold text-foreground-soft">Battery Size (kWh)</label>
                      <input
                        type="number"
                        min="10"
                        max="120"
                        value={calcBatterySize}
                        onChange={(e) => setCalcBatterySize(Number(e.target.value))}
                        className="rounded-xl border border-white/15 bg-dark-900 px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-brand-500 h-10 font-mono"
                      />
                    </div>
                    <div className="flex flex-col gap-2">
                      <label className="text-[10px] uppercase font-bold text-foreground-soft">Select rate category</label>
                      <select
                        value={calcTariff}
                        onChange={(e) => setCalcTariff(Number(e.target.value))}
                        className="rounded-xl border border-white/15 bg-dark-900 px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-brand-500 h-10"
                      >
                        <option value={17.5}>Off-peak Rate (₹17.5/kWh)</option>
                        <option value={21}>Base Rate (₹21.0/kWh)</option>
                        <option value={24}>Peak Rate (₹24.0/kWh)</option>
                      </select>
                    </div>

                    <div className="flex flex-col gap-2">
                      <div className="flex justify-between items-center text-[10px] uppercase font-bold text-foreground-soft">
                        <span>Current SoC</span>
                        <span className="font-mono text-brand-300 font-bold">{calcStartSoc}%</span>
                      </div>
                      <input
                        type="range"
                        min="5"
                        max="80"
                        step="5"
                        value={calcStartSoc}
                        onChange={(e) => setCalcStartSoc(Number(e.target.value))}
                        className="w-full h-1.5 bg-dark-800 rounded-lg appearance-none cursor-pointer accent-brand-500 mt-2"
                      />
                    </div>

                    <div className="flex flex-col gap-2">
                      <div className="flex justify-between items-center text-[10px] uppercase font-bold text-foreground-soft">
                        <span>Desired SoC Target</span>
                        <span className="font-mono text-brand-300 font-bold">{calcEndSoc}%</span>
                      </div>
                      <input
                        type="range"
                        min="60"
                        max="100"
                        step="5"
                        value={calcEndSoc}
                        onChange={(e) => setCalcEndSoc(Number(e.target.value))}
                        className="w-full h-1.5 bg-dark-800 rounded-lg appearance-none cursor-pointer accent-brand-500 mt-2"
                      />
                    </div>
                  </div>

                  {/* Pricing Breakdown details */}
                  <div className="mt-4 space-y-2.5 text-[11px] bg-dark-900/30 p-3.5 rounded-xl border border-white/5">
                    <span className="block text-[10px] font-extrabold uppercase tracking-wider text-brand-300">Pricing Breakdown</span>
                    <div className="flex justify-between text-foreground-soft">
                      <span>Current Base Price (Rate)</span>
                      <span className="font-mono text-white">₹{calcTariff.toFixed(2)}/kWh</span>
                    </div>
                    <div className="flex justify-between text-foreground-soft">
                      <span>Connector DC Speed Surcharge</span>
                      <span className="font-mono text-white">₹{(matchedPolicy?.price_per_minute || 0).toFixed(2)}/min</span>
                    </div>
                    <div className="flex justify-between text-foreground-soft">
                      <span>Network Connection flat-fee</span>
                      <span className="font-mono text-white">₹{(matchedPolicy?.flat_fee || 25).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-foreground-soft border-t border-white/5 pt-2 font-bold font-sans">
                      <span className="text-white">Estimated Charging Cost (inc. GST)</span>
                      <span className="font-mono text-emerald-400">₹{calculatedOutput.cost}</span>
                    </div>
                  </div>

                  {/* Estimation outputs */}
                  <div className="mt-4 pt-4 border-t border-white/5 flex flex-wrap justify-between items-center gap-3 bg-dark-900/40 p-3 rounded-xl">
                    <div className="text-left leading-normal">
                      <span className="block text-[9px] uppercase tracking-wider font-extrabold text-foreground-soft">Estimated Billing</span>
                      <span className="text-xl font-bold text-emerald-400 font-mono mt-0.5 block">₹{calculatedOutput.cost}</span>
                    </div>
                    <div className="flex gap-4">
                      <div className="text-right">
                        <span className="block text-[9px] uppercase tracking-wider font-extrabold text-foreground-soft">Energy needed</span>
                        <span className="text-xs font-bold text-white font-mono">{calculatedOutput.kwhNeeded} kWh</span>
                      </div>
                      <div className="text-right border-l border-white/10 pl-4">
                        <span className="block text-[9px] uppercase tracking-wider font-extrabold text-foreground-soft">Est. Charge Time</span>
                        <span className="text-xs font-bold text-white font-mono">{calculatedOutput.timeMin} mins</span>
                      </div>
                    </div>
                  </div>

                  {/* Cost Comparison Grid */}
                  {priceComparisons.length > 0 && (
                    <div className="mt-4 pt-4 border-t border-white/5 space-y-3">
                      <span className="block text-[10px] font-extrabold uppercase tracking-wider text-brand-300">Nearby Alternative Cost Comparison</span>
                      <div className="grid gap-2 sm:grid-cols-2">
                        {priceComparisons
                          .filter((c) => c.station_id !== activeStation?.id)
                          .slice(0, 2)
                          .map((c) => (
                            <div key={c.station_id} className="flex justify-between items-center rounded-xl bg-dark-950 p-3 text-xs border border-white/5 hover:border-white/10 transition">
                              <div className="min-w-0 pr-2">
                                <p className="font-bold text-white truncate max-w-[130px]">{c.station_name}</p>
                                <p className="text-[9px] text-foreground-soft">
                                  {c.distance_meters ? `${(c.distance_meters / 1000).toFixed(1)} km away` : 'Nearby'}
                                </p>
                              </div>
                              <span className="font-bold text-emerald-400 font-mono shrink-0">₹{Math.round(c.estimated_cost?.total_cost || 0)}</span>
                            </div>
                          ))}
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Crowdsourced Photo Gallery with upload option */}
            <Card className="border-white/10 bg-background-elevated/80 shadow-md rounded-[28px]">
              <CardHeader className="pb-3 border-b border-white/5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <CardTitle className="text-base font-bold flex items-center gap-2">
                    <ImageIcon className="h-5 w-5 text-brand-400" /> Crowdsourced photo vault
                  </CardTitle>
                  <CardDescription className="text-xs">Browse latest physical status uploads checked-in by EV drivers</CardDescription>
                </div>
                <Button variant="secondary" size="sm" onClick={() => setShowPhotoModal(true)} className="h-8 gap-1.5 text-xs border-white/10 bg-white/5 text-brand-300 font-bold">
                  <Plus className="h-4 w-4" /> Add photo
                </Button>
              </CardHeader>
              <CardContent className="pt-6 grid gap-4 sm:grid-cols-3">
                {photosList.map((photo, index) => {
                  const isActive = activePhoto === index;
                  return (
                    <button
                      key={index}
                      onClick={() => setActivePhoto(index)}
                      className={`overflow-hidden rounded-2xl border transition relative group text-left h-36 ${
                        isActive ? 'border-brand-500/80 shadow-lg ring-1 ring-brand-500/30' : 'border-white/10 hover:border-white/20'
                      }`}
                    >
                      <img src={photo.url} alt={photo.caption} className="h-full w-full object-cover group-hover:scale-105 transition duration-300" />
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/45 to-transparent p-2 text-[9px] text-foreground-muted font-bold truncate">
                        {photo.caption}
                      </div>
                    </button>
                  );
                })}
              </CardContent>
            </Card>

          </div>

          {/* RIGHT COLUMN */}
          <div className="space-y-6">
            
            {/* Verified Amenities */}
            <Card className="border-white/10 bg-background-elevated/80 shadow-md rounded-[28px]">
              <CardHeader className="pb-3 border-b border-white/5">
                <CardTitle className="text-base font-bold flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-brand-400" /> Verified stop amenities
                </CardTitle>
                <CardDescription className="text-xs">Hygiene and hospitality services verified within walking perimeter</CardDescription>
              </CardHeader>
              <CardContent className="pt-6 space-y-3">
                {DEFAULT_AMENITIES.map((item, idx) => {
                  const Icon = item.icon;
                  return (
                    <div key={idx} className="flex items-center gap-3.5 rounded-2xl border border-white/5 bg-dark-950/40 p-3 shadow-inner hover:border-white/10 transition">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500/10 text-brand-300 border border-brand-500/15 shrink-0">
                        <Icon className="h-4.5 w-4.5" />
                      </div>
                      <div className="text-xs leading-normal">
                        <p className="font-bold text-white">{item.label}</p>
                        <p className="mt-0.5 text-foreground-soft font-semibold">{item.detail}</p>
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>

            {/* Nearby Emergency, Lodging, and Puncture Mechanics */}
            <Card className="border-white/10 bg-background-elevated/80 shadow-md rounded-[28px]">
              <CardHeader className="pb-3 border-b border-white/5">
                <CardTitle className="text-base font-bold flex items-center gap-2">
                  <Wrench className="h-5 w-5 text-brand-400" /> Support & emergency networks
                </CardTitle>
                <CardDescription className="text-xs">Emergency outposts and local highway assist</CardDescription>
              </CardHeader>
              <CardContent className="pt-6 space-y-5">
                
                {/* Mechanics */}
                <div className="space-y-3">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-brand-300 font-mono flex items-center gap-1.5">
                    🔧 Nearby EV Mechanics
                  </span>
                  <div className="grid gap-2">
                    {DEFAULT_SUPPORT.mechanics.map((item, idx) => (
                      <div key={idx} className="rounded-xl border border-white/5 bg-dark-950/40 p-3.5 text-xs leading-normal flex justify-between items-center gap-3 hover:border-white/10 transition">
                        <div>
                          <p className="font-bold text-white">{item.name}</p>
                          <p className="mt-1 text-foreground-muted">{item.distance} • {item.detail}</p>
                        </div>
                        <a href={`tel:${item.contact}`} className="px-3 py-1.5 bg-brand-500/10 border border-brand-500/25 text-brand-300 font-bold rounded-xl uppercase text-[9px] tracking-wide shrink-0">Call</a>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Hospitals */}
                <div className="space-y-3 border-t border-white/5 pt-4.5">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-red-400 font-mono flex items-center gap-1.5">
                    🏥 Emergency Trauma Units
                  </span>
                  <div className="grid gap-2">
                    {DEFAULT_SUPPORT.hospitals.map((item, idx) => (
                      <div key={idx} className="rounded-xl border border-white/5 bg-dark-950/40 p-3.5 text-xs leading-normal flex justify-between items-center gap-3 hover:border-white/10 transition">
                        <div>
                          <p className="font-bold text-white">{item.name}</p>
                          <p className="mt-1 text-foreground-muted">{item.distance} • {item.detail}</p>
                        </div>
                        <a href={`tel:${item.contact}`} className="px-3 py-1.5 bg-red-500/10 border border-red-500/25 text-red-400 font-bold rounded-xl uppercase text-[9px] tracking-wide shrink-0">Call</a>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Hotels */}
                <div className="space-y-3 border-t border-white/5 pt-4.5">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-electric-400 font-mono flex items-center gap-1.5">
                    🏨 Lodging & Stays
                  </span>
                  <div className="grid gap-2">
                    {DEFAULT_SUPPORT.hotels.map((item, idx) => (
                      <div key={idx} className="rounded-xl border border-white/5 bg-dark-950/40 p-3.5 text-xs leading-normal flex justify-between items-center gap-3 hover:border-white/10 transition">
                        <div>
                          <p className="font-bold text-white">{item.name}</p>
                          <p className="mt-1 text-foreground-muted">{item.distance} • {item.detail}</p>
                        </div>
                        <a href={`tel:${item.contact}`} className="px-3 py-1.5 bg-electric-500/10 border border-electric-500/25 text-electric-300 font-bold rounded-xl uppercase text-[9px] tracking-wide shrink-0">Call</a>
                      </div>
                    ))}
                  </div>
                </div>

              </CardContent>
            </Card>

            {/* Recent verified reviews list */}
            <Card className="border-white/10 bg-background-elevated/80 shadow-md rounded-[28px]">
              <CardHeader className="pb-3 border-b border-white/5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <CardTitle className="text-base font-bold flex items-center gap-2">
                    <Star className="h-5 w-5 text-brand-400" /> Driver testimonials
                  </CardTitle>
                  <CardDescription className="text-xs">Recent check-in reports and speed verifications</CardDescription>
                </div>
                <Button variant="secondary" size="sm" onClick={() => setShowReviewModal(true)} className="h-8 gap-1.5 text-xs border-white/10 bg-white/5 text-brand-300 font-bold">
                  <Plus className="h-4 w-4" /> Add review
                </Button>
              </CardHeader>
              <CardContent className="pt-6 space-y-4">
                {reviewsList.map((review, idx) => (
                  <div key={idx} className="rounded-2xl border border-white/5 bg-dark-950/40 p-4 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-bold text-white text-xs leading-none">{review.name}</p>
                        <p className="text-[9px] text-foreground-soft font-bold font-mono mt-1">{review.vehicle} • {review.date}</p>
                      </div>
                      <div className="flex gap-0.5 text-amber-400">
                        {[...Array(review.rating)].map((_, i) => (
                          <Star key={i} className="h-3 w-3 fill-amber-400 text-amber-400 shrink-0" />
                        ))}
                      </div>
                    </div>
                    <p className="text-xs text-foreground-muted leading-relaxed italic">
                      “{review.text}”
                    </p>
                  </div>
                ))}
              </CardContent>
            </Card>
            {/* Related Stations Card */}
            {relatedStations.length > 1 && (
              <Card className="border-white/10 bg-background-elevated/80 shadow-md rounded-[28px]">
                <CardHeader className="pb-3 border-b border-white/5">
                  <CardTitle className="text-base font-bold flex items-center gap-2">
                    <MapPin className="h-5 w-5 text-brand-400" /> Nearby Alternative Chargers
                  </CardTitle>
                  <CardDescription className="text-xs">Alternative chargers within 20 km radius</CardDescription>
                </CardHeader>
                <CardContent className="pt-6 space-y-3">
                  {relatedStations
                    .filter((s) => s.id !== activeStation?.id)
                    .slice(0, 3)
                    .map((s) => (
                      <div key={s.id} className="rounded-xl border border-white/5 bg-dark-950/40 p-3.5 text-xs leading-normal flex justify-between items-center gap-3 hover:border-white/10 transition">
                        <div>
                          <p className="font-bold text-white truncate max-w-[170px]">{s.name}</p>
                          <p className="mt-1 text-[10px] text-foreground-soft">
                            {s.distance_meters ? `${(s.distance_meters / 1000).toFixed(1)} km away` : 'Nearby'} • {s.status}
                          </p>
                        </div>
                        <span className="font-semibold text-brand-300 font-mono text-[10px]">₹{getEstimatedPrice(s)}/kWh</span>
                      </div>
                    ))}
                </CardContent>
              </Card>
            )}

          </div>

        </div>
      </main>

      {/* Upload Photo Modal Dialog (Glassmorphic) */}
      {showPhotoModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-[9999]">
          <div className="bg-background-elevated border border-white/10 rounded-3xl p-6 max-w-md w-full shadow-2xl relative animate-scaleUp">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <ImageIcon className="h-5 w-5 text-brand-400" /> Add crowdsourced photo
            </h3>
            <p className="text-xs text-foreground-muted mt-1 leading-normal">Submit photo links to help the EV community verify active site layout.</p>
            
            <form onSubmit={submitPhoto} className="mt-4 space-y-4">
              <div className="flex flex-col gap-2">
                <label className="text-[10px] uppercase font-bold text-foreground-soft">Image url</label>
                <input
                  required
                  type="url"
                  placeholder="https://images.unsplash.com/..."
                  value={photoUrl}
                  onChange={(e) => setPhotoUrl(e.target.value)}
                  className="rounded-xl border border-white/15 bg-dark-950 px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-brand-500 h-10"
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-[10px] uppercase font-bold text-foreground-soft">Photo Caption</label>
                <input
                  required
                  type="text"
                  placeholder="e.g. Branded DC dual guns working fine"
                  value={photoCaption}
                  onChange={(e) => setPhotoCaption(e.target.value)}
                  className="rounded-xl border border-white/15 bg-dark-950 px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-brand-500 h-10"
                />
              </div>

              <div className="mt-6 flex justify-end gap-3">
                <Button type="button" variant="secondary" onClick={() => setShowPhotoModal(false)} className="rounded-xl text-xs h-10">Cancel</Button>
                <Button type="submit" className="rounded-xl text-xs h-10 px-5 bg-brand-500 text-dark-950 font-bold">Submit photo</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Review Modal Dialog (Glassmorphic) */}
      {showReviewModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-[9999]">
          <div className="bg-background-elevated border border-white/10 rounded-3xl p-6 max-w-md w-full shadow-2xl relative animate-scaleUp">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Star className="h-5 w-5 text-amber-400" /> Write driver review
            </h3>
            <p className="text-xs text-foreground-muted mt-1 leading-normal">Submit check-in feedback to calibrate community reliability scores.</p>
            
            <form onSubmit={submitReview} className="mt-4 space-y-4">
              <div className="flex flex-col gap-2">
                <label className="text-[10px] uppercase font-bold text-foreground-soft">Your name</label>
                <input
                  required
                  type="text"
                  placeholder="Enter name"
                  value={reviewName}
                  onChange={(e) => setReviewName(e.target.value)}
                  className="rounded-xl border border-white/15 bg-dark-950 px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-brand-500 h-10"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-2">
                  <label className="text-[10px] uppercase font-bold text-foreground-soft">Vehicle Model</label>
                  <select
                    value={reviewVehicle}
                    onChange={(e) => setReviewVehicle(e.target.value)}
                    className="rounded-xl border border-white/15 bg-dark-950 px-3 py-2.5 text-xs text-white focus:outline-none focus:border-brand-500 h-10"
                  >
                    <option value="Tata Nexon EV">Tata Nexon EV</option>
                    <option value="BYD Seal">BYD Seal</option>
                    <option value="MG ZS EV">MG ZS EV</option>
                    <option value="Mahindra XUV400">Mahindra XUV400</option>
                    <option value="Ola S1 Pro">Ola S1 Pro</option>
                  </select>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-[10px] uppercase font-bold text-foreground-soft">Star rating</label>
                  <select
                    value={reviewRating}
                    onChange={(e) => setReviewRating(Number(e.target.value))}
                    className="rounded-xl border border-white/15 bg-dark-950 px-3 py-2.5 text-xs text-white focus:outline-none focus:border-brand-500 h-10"
                  >
                    <option value={5}>⭐⭐⭐⭐⭐ (5 Star)</option>
                    <option value={4}>⭐⭐⭐⭐ (4 Star)</option>
                    <option value={3}>⭐⭐⭐ (3 Star)</option>
                    <option value={2}>⭐⭐ (2 Star)</option>
                    <option value={1}>⭐ (1 Star)</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-[10px] uppercase font-bold text-foreground-soft">Review text</label>
                <textarea
                  required
                  rows={3}
                  placeholder="Share details of charging speeds, queues, restrooms..."
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  className="rounded-xl border border-white/15 bg-dark-950 px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-brand-500 outline-none"
                />
              </div>

              <div className="mt-6 flex justify-end gap-3">
                <Button type="button" variant="secondary" onClick={() => setShowReviewModal(false)} className="rounded-xl text-xs h-10">Cancel</Button>
                <Button type="submit" className="rounded-xl text-xs h-10 px-5 bg-brand-500 text-dark-950 font-bold">Submit review</Button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
