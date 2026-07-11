import * as React from 'react';
import {
  ArrowRight,
  ChevronRight,
  Compass,
  Layers3,
  Sparkles,
  Zap,
  Navigation,
  CloudSun
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

// ─── India Highway Corridors ──────────────────────────────────────────────────

interface StationStop {
  name: string;
  network: string;
  distance: string;
  speed: string;
  eta: string;
  x: number;
  y: number;
}

interface HighwayCorridor {
  id: string;
  name: string;
  highway: string;
  from: string;
  to: string;
  distanceKm: number;
  duration: string;
  petrolCost: number;
  evCost: number;
  savingPercent: number;
  stops: StationStop[];
  routePath: string; // SVG path command matching relative map coordinates
  weather: string;
  avgQueue: string;
}

const INDIAN_HIGHWAYS: HighwayCorridor[] = [
  {
    id: 'blr-maa',
    name: 'Bengaluru ➔ Chennai',
    highway: 'NH-48 Corridor',
    from: 'Bengaluru',
    to: 'Chennai',
    distanceKm: 345,
    duration: '6h 15m',
    petrolCost: 3800,
    evCost: 650,
    savingPercent: 83,
    weather: 'Passing Clouds, 29°C',
    avgQueue: 'Low (1-2 mins)',
    routePath: 'M 150 410 Q 170 415 190 420',
    stops: [
      { name: 'Kolar Highway Plaza', network: 'Tata Power EZ', distance: '68 km', speed: '60 kW', eta: '50m', x: 162, y: 412 },
      { name: 'Vellore Bypass Hub', network: 'Zeon Charging', distance: '190 km', speed: '150 kW', eta: '2h 15m', x: 177, y: 416 }
    ]
  },
  {
    id: 'mum-pnq',
    name: 'Mumbai ➔ Pune',
    highway: 'Mumbai-Pune Expressway',
    from: 'Mumbai',
    to: 'Pune',
    distanceKm: 148,
    duration: '2h 45m',
    petrolCost: 1650,
    evCost: 280,
    savingPercent: 83,
    weather: 'Clear Sky, 26°C',
    avgQueue: 'Moderate (5-8 mins)',
    routePath: 'M 100 320 Q 107 330 115 340',
    stops: [
      { name: 'Lonavala Express Stop', network: 'ChargeZone', distance: '82 km', speed: '120 kW', eta: '1h 10m', x: 107, y: 330 }
    ]
  },
  {
    id: 'del-jpr',
    name: 'Delhi ➔ Jaipur',
    highway: 'NH-48 Expressway',
    from: 'Delhi',
    to: 'Jaipur',
    distanceKm: 270,
    duration: '4h 45m',
    petrolCost: 3100,
    evCost: 520,
    savingPercent: 83,
    weather: 'Haze, 32°C',
    avgQueue: 'Minimal (0-2 mins)',
    routePath: 'M 160 140 Q 145 150 130 160',
    stops: [
      { name: 'Neemrana Statiq Hub', network: 'Statiq Hub', distance: '120 km', speed: '50 kW', eta: '1h 50m', x: 145, y: 150 }
    ]
  },
  {
    id: 'hyd-vga',
    name: 'Hyderabad ➔ Vijayawada',
    highway: 'NH-65 Corridor',
    from: 'Hyderabad',
    to: 'Vijayawada',
    distanceKm: 275,
    duration: '5h 10m',
    petrolCost: 3050,
    evCost: 490,
    savingPercent: 84,
    weather: 'Sunny, 34°C',
    avgQueue: 'Low (2-4 mins)',
    routePath: 'M 170 340 Q 190 345 210 350',
    stops: [
      { name: 'Suryapet Pulse Grid', network: 'Jio-bp Pulse', distance: '135 km', speed: '60 kW', eta: '2h 10m', x: 190, y: 345 }
    ]
  }
];

const indianEvs = [
  { model: 'Tata Nexon.ev Max', battery: 40.5, peakSpeed: 50, efficiency: 140 },
  { model: 'Mahindra XUV400', battery: 39.4, peakSpeed: 50, efficiency: 145 },
  { model: 'BYD Atto 3', battery: 60.4, peakSpeed: 80, efficiency: 150 },
  { model: 'Hyundai IONIQ 5', battery: 72.6, peakSpeed: 350, efficiency: 160 }
];

export function LandingPage({ onLaunch }: { onLaunch: () => void }) {
  const [activeFaq, setActiveFaq] = React.useState<number | null>(0);
  const [selectedHighway, setSelectedHighway] = React.useState<HighwayCorridor>(INDIAN_HIGHWAYS[0]);
  const [selectedEv, setSelectedEv] = React.useState(indianEvs[0]);
  const [socSlider, setSocSlider] = React.useState(80);

  // SVG route path animation effect trigger
  const [routeProgress, setRouteProgress] = React.useState(0);
  React.useEffect(() => {
    const timer = setInterval(() => {
      setRouteProgress((prev) => (prev + 1) % 100);
    }, 200);
    return () => clearInterval(timer);
  }, []);

  // Compute dynamic fuel savings comparison
  const calculatedSavings = React.useMemo(() => {
    const energyNeededKwh = (selectedHighway.distanceKm * selectedEv.efficiency) / 1000;
    const evPrice = energyNeededKwh * 19.5; // Average Indian commercial charging rate per unit
    const saving = selectedHighway.petrolCost - evPrice;
    return {
      evPrice: Math.round(evPrice),
      saving: Math.round(saving),
      percent: Math.round((saving / selectedHighway.petrolCost) * 100)
    };
  }, [selectedHighway, selectedEv]);

  const features = [
    {
      title: 'Live station intelligence',
      description: 'See availability, pricing, and charger health in one premium view.',
      icon: Layers3,
    },
    {
      title: 'Battery-aware routing',
      description: 'Plan routes that protect range and minimize charging friction.',
      icon: Compass,
    },
    {
      title: 'Crowdsourced confidence',
      description: 'Leverage real-time driver reports to improve every recommendation.',
      icon: Sparkles,
    },
  ];

  const steps = [
    'Discover nearby stations with live status and transparent pricing.',
    'Receive AI-guided recommendations tuned to your vehicle and route.',
    'Drive with confidence using forecasted availability and smart charging plans.',
  ];

  const faqs = [
    {
      question: 'Who is Voltera for?',
      answer: 'Drivers, fleet operators, and charging networks who want a premium, intelligent EV experience.',
    },
    {
      question: 'Is it real-time?',
      answer: 'Yes. Voltera combines live charging data, network telemetry, and crowdsourced reports.',
    },
    {
      question: 'Does it work across devices?',
      answer: 'The interface is built to scale across mobile, tablet, and desktop experiences.',
    },
  ];

  return (
    <div className="min-h-screen bg-dark-950 text-dark-100 relative overflow-hidden font-sans">
      
      {/* ─── Premium Living background ─────────────────────────────────────── */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute top-0 left-[20%] w-[60vw] h-[60vw] rounded-full bg-brand-500/8 blur-[130px] animate-pulse" />
        <div className="absolute bottom-0 right-[10%] w-[50vw] h-[50vw] rounded-full bg-electric-500/6 blur-[150px] animate-pulse" style={{ animationDelay: '-4s' }} />
        <div className="absolute top-[40%] left-[-10%] w-[45vw] h-[45vw] rounded-full bg-indigo-500/5 blur-[120px] animate-pulse" style={{ animationDelay: '-8s' }} />
        
        {/* Futuristic cyber grid overlay */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.015)_1px,_transparent_1px),_linear-gradient(90deg,_rgba(255,255,255,0.015)_1px,_transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_at_center,_white,_transparent_70%)] opacity-70" />
        
        {/* Soft Noise Overlay */}
        <div className="absolute inset-0 bg-noise opacity-[0.015]" />
      </div>

      {/* ─── Top Header Navigation ─────────────────────────────────────────── */}
      <header className="relative z-50 border-b border-white/8 bg-dark-950/55 backdrop-blur-2xl shrink-0">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-500 text-lg font-bold text-brand-950 shadow-lg shadow-brand-500/25">
              <Zap className="h-5 w-5 fill-brand-950 text-brand-950" />
            </div>
            <div>
              <p className="text-sm font-semibold tracking-[0.14em] uppercase text-white font-display">Voltera</p>
              <p className="text-[10px] uppercase font-medium tracking-[0.28em] text-brand-400">Mobility Intelligence</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Badge variant="muted" className="hidden sm:inline-flex border-white/5 bg-white/4 text-foreground-soft font-mono">
              v1.0.4 Production
            </Badge>
            <Button size="sm" onClick={onLaunch}>
              Enter Platform
              <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </header>

      {/* ─── Hero Section ──────────────────────────────────────────────────── */}
      <section className="relative z-10 mx-auto max-w-7xl px-4 pt-10 pb-20 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          
          {/* Left Hero Pitch */}
          <div className="max-w-2xl text-left">
            <Badge className="mb-6 border-brand-500/30 bg-brand-500/10 text-brand-300 text-[10px] uppercase tracking-wider py-1 px-3">
              India's Premier EV Operating System
            </Badge>
            <h1 className="max-w-xl text-4xl font-semibold tracking-[-0.05em] text-white sm:text-6xl leading-[1.06] font-display">
              The operating system for <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-300 via-electric-400 to-indigo-400">EV Ownership</span> in India.
            </h1>
            <p className="mt-6 text-base leading-relaxed text-dark-350 sm:text-lg">
              Voltera transforms electric driving across major Indian highway corridors. Real-time PostGIS charger mapping, predictive physics-based route planning, and crowdsourced community telemetry wrapped in an investor-demo level UI.
            </p>
            
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button size="lg" className="bg-brand-500 text-dark-950 hover:bg-brand-400 font-bold px-8" onClick={onLaunch}>
                Launch Console
                <ChevronRight className="ml-1.5 h-4 w-4" />
              </Button>
              <Button variant="secondary" size="lg" className="border-white/10 hover:bg-white/5 text-white font-medium" onClick={onLaunch}>
                Explore Live Stations
              </Button>
            </div>

            <div className="mt-12 grid grid-cols-2 gap-4 border-t border-dark-800 pt-8">
              <div>
                <p className="text-2xl font-bold text-white tracking-tight">₹19.50/kWh</p>
                <p className="text-xs text-dark-500 mt-1">Average Indian charge rate</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-white tracking-tight">80%+ Savings</p>
                <p className="text-xs text-dark-500 mt-1">Vs commercial petrol vehicles</p>
              </div>
            </div>
          </div>

          {/* Right Hero Interactive Simulator Box */}
          <div className="w-full relative">
            <div className="absolute inset-0 bg-gradient-to-r from-brand-500/10 to-electric-500/10 rounded-[32px] blur-xl opacity-30" />
            <Card className="relative overflow-hidden border-dark-800 bg-dark-900/80 p-0 shadow-2xl backdrop-blur-md rounded-[32px] border">
              
              {/* Simulator Header Tabs */}
              <div className="flex border-b border-dark-800 bg-dark-950/60 p-2.5 overflow-x-auto gap-1">
                {INDIAN_HIGHWAYS.map((hw) => (
                  <button
                    key={hw.id}
                    onClick={() => {
                      setSelectedHighway(hw);
                      setRouteProgress(0);
                    }}
                    type="button"
                    aria-pressed={selectedHighway.id === hw.id}
                    className={cn(
                      "min-h-11 py-1 px-3 text-[10px] font-bold rounded-xl transition-colors whitespace-nowrap shrink-0 motion-reduce:transition-none",
                      selectedHighway.id === hw.id
                        ? "bg-brand-500/15 text-brand-300 border border-brand-500/25"
                        : "text-dark-400 hover:bg-white/5"
                    )}
                  >
                    {hw.name.split(' ➔ ')[1] || hw.name}
                  </button>
                ))}
              </div>

              {/* Simulation Visuals */}
              <div className="grid sm:grid-cols-[1.1fr_0.9fr] min-h-[400px]">
                
                {/* Visual Map Render */}
                <div className="relative border-r border-dark-800/60 bg-dark-950/40 p-4 flex flex-col justify-between overflow-hidden">
                  <div className="absolute top-2 left-3 flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-[9px] font-bold tracking-widest uppercase text-emerald-400 font-mono">Live Route Simulator</span>
                  </div>

                  {/* Geometric Map of India Outline and Corridors */}
                  <div className="w-full h-[260px] relative mt-4 flex items-center justify-center">
                    <svg viewBox="0 0 320 480" className="w-full h-full text-dark-800 stroke-[1.5] stroke-linecap-round fill-none">
                      
                      {/* Stylized geometric grid outline of Indian Peninsula */}
                      <path d="M 120 40 L 160 30 L 190 60 L 220 120 L 260 180 L 280 220 L 260 270 L 210 350 L 190 420 L 175 460 L 165 470 L 155 460 L 140 410 L 100 320 L 70 260 L 50 200 L 70 140 L 90 90 Z" 
                            className="stroke-dark-800/30 fill-dark-900/10 stroke-[1] border-dashed" />
                      
                      {/* Active Highway Route Line */}
                      <path d={selectedHighway.routePath} className="stroke-dark-700 stroke-[3] opacity-30" />
                      <path d={selectedHighway.routePath} 
                            className="stroke-brand-400 stroke-[2.5]" 
                            strokeDasharray="8 6"
                            strokeDashoffset={-routeProgress * 2} />

                      {/* Major City Nodes */}
                      <circle cx="160" cy="140" r="4.5" className="fill-dark-950 stroke-white stroke-2" />
                      <text x="160" y="130" className="fill-dark-400 text-[8px] font-bold text-center" textAnchor="middle">Delhi</text>
                      
                      <circle cx="100" cy="320" r="4.5" className="fill-dark-950 stroke-white stroke-2" />
                      <text x="90" y="323" className="fill-dark-400 text-[8px] font-bold" textAnchor="end">Mumbai</text>

                      <circle cx="170" cy="340" r="4.5" className="fill-dark-950 stroke-white stroke-2" />
                      <text x="178" y="343" className="fill-dark-400 text-[8px] font-bold">Hyderabad</text>

                      <circle cx="150" cy="410" r="4.5" className="fill-dark-950 stroke-white stroke-2" />
                      <text x="140" y="414" className="fill-dark-400 text-[8px] font-bold" textAnchor="end">Bengaluru</text>

                      <circle cx="190" cy="420" r="4.5" className="fill-dark-950 stroke-white stroke-2" />
                      <text x="198" y="424" className="fill-dark-400 text-[8px] font-bold">Chennai</text>

                      {/* Active Route Waypoints / Stop Nodes */}
                      {selectedHighway.stops.map((stop, idx) => (
                        <g key={idx}>
                          <circle cx={stop.x} cy={stop.y} r="6" className="fill-dark-950 stroke-brand-500 stroke-[2] animate-pulse" />
                          <circle cx={stop.x} cy={stop.y} r="2.5" className="fill-brand-400" />
                        </g>
                      ))}
                    </svg>
                  </div>

                  {/* Weather & Queue predicted indices */}
                  <div className="flex justify-between items-center bg-dark-950/60 p-2.5 border border-white/5 rounded-2xl">
                    <div className="flex items-center gap-2">
                      <CloudSun className="h-4 w-4 text-amber-300" />
                      <div className="text-[10px] leading-tight">
                        <p className="text-dark-500 uppercase font-mono tracking-wider">Highway Weather</p>
                        <p className="font-semibold text-white">{selectedHighway.weather}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] text-dark-500 uppercase font-mono tracking-wider">Queue Forecast</p>
                      <p className="text-[10px] font-bold text-brand-300">{selectedHighway.avgQueue}</p>
                    </div>
                  </div>
                </div>

                {/* Simulation Control Panel */}
                <div className="p-4 flex flex-col justify-between bg-dark-900">
                  <div className="space-y-4">
                    
                    {/* Selected EV Profile Selector */}
                    <div>
                      <label className="text-[9px] uppercase tracking-widest text-dark-400 font-bold block mb-2">Select Active EV Profile</label>
                      <div className="grid grid-cols-2 gap-1">
                        {indianEvs.map((ev) => (
                          <button
                            key={ev.model}
                            onClick={() => setSelectedEv(ev)}
                            type="button"
                            aria-pressed={selectedEv.model === ev.model}
                            className={cn(
                              "min-h-11 p-1.5 rounded-lg border text-[10px] text-left transition-colors motion-reduce:transition-none",
                              selectedEv.model === ev.model
                                ? "bg-brand-500/10 border-brand-500/40 text-brand-300 font-bold"
                                : "bg-dark-950/60 border-white/5 text-dark-400 hover:border-white/10"
                            )}
                          >
                            <p className="truncate">{ev.model}</p>
                            <p className="text-[8px] text-dark-500">{ev.battery} kWh · {ev.peakSpeed}kW</p>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Target State of Charge (SoC) Slider */}
                    <div>
                      <div className="flex justify-between text-[9px] uppercase tracking-widest text-dark-400 font-bold block mb-1">
                        <span>Target SoC Threshold</span>
                        <span className="text-brand-300 font-bold">{socSlider}%</span>
                      </div>
                      <input
                        type="range"
                        min="50"
                        max="100"
                        value={socSlider}
                        onChange={(e) => setSocSlider(Number(e.target.value))}
                        aria-label="Target state of charge"
                        className="w-full accent-brand-500 bg-dark-950 h-2 rounded-lg outline-none cursor-pointer"
                      />
                      <div className="flex justify-between text-[8px] text-dark-500 mt-1">
                        <span>50% (Eco Draw)</span>
                        <span>100% (Full Trip)</span>
                      </div>
                    </div>

                    {/* Predictor calculation metrics card */}
                    <div className="rounded-2xl border border-white/5 bg-dark-950/70 p-3 space-y-2">
                      <div className="flex justify-between text-xs">
                        <span className="text-dark-400">Total Corridor Voyage</span>
                        <span className="text-white font-semibold font-mono">{selectedHighway.distanceKm} km</span>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-dark-400">Estimated Travel Time</span>
                        <span className="text-white font-semibold font-mono">{selectedHighway.duration}</span>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-dark-400">Petrol Cost (Equivalent)</span>
                        <span className="text-red-400 font-mono line-through">₹{selectedHighway.petrolCost}</span>
                      </div>
                      <div className="flex justify-between text-xs pt-1.5 border-t border-white/5">
                        <span className="text-brand-300 font-semibold">EV Pricing (Estimated)</span>
                        <span className="text-brand-300 font-bold font-mono">₹{calculatedSavings.evPrice}</span>
                      </div>
                    </div>
                  </div>

                  {/* Interactive Save action */}
                  <div className="mt-4">
                    <Button onClick={onLaunch} className="w-full bg-gradient-to-r from-brand-500 to-electric-500 text-dark-950 font-bold rounded-2xl py-5 shadow-lg shadow-brand-500/10 animate-pulse">
                      <Navigation className="h-4 w-4 mr-2" />
                      Plan This Route
                    </Button>
                  </div>
                </div>

              </div>
            </Card>
          </div>

        </div>
      </section>

      {/* ─── Highlights / Features Grid ───────────────────────────────────── */}
      <section className="relative z-10 mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 border-t border-dark-800 bg-dark-900/10">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <Badge variant="muted" className="mb-4">Ecosystem Architecture</Badge>
          <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Designed for high performance. Engineered for Indian highways.
          </h2>
          <p className="mt-4 text-dark-400">
            Every feature is custom-calibrated around PostGIS geospatial algorithms, dynamic tariff sheets, and driver trust telemetry.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {features.map(({ title, description, icon: Icon }) => (
            <Card key={title} className="group border-dark-800 bg-dark-900/40 backdrop-blur hover:bg-dark-900/60 transition-all duration-350 hover:border-brand-500/20 rounded-[24px]">
              <CardContent className="p-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-brand-500/15 bg-brand-500/10 text-brand-300 transition-all group-hover:scale-105">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-white">{title}</h3>
                <p className="mt-2 text-sm text-dark-400 leading-relaxed">{description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* ─── Step Flow Walkthrough ─────────────────────────────────────────── */}
      <section className="relative z-10 mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-[32px] border border-white/8 bg-dark-900/50 p-8 lg:p-12 backdrop-blur-2xl shadow-[0_20px_80px_rgba(0,0,0,0.2)]">
          <div className="max-w-2xl text-left">
            <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-brand-400">Driver Experience Flow</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              From low battery warning to high-speed connection.
            </h2>
          </div>
          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {steps.map((step, index) => (
              <div key={step} className="rounded-[24px] border border-white/8 bg-dark-950/60 p-6 flex flex-col justify-between min-h-[160px] shadow-[0_12px_30px_rgba(0,0,0,0.14)]">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-500/12 text-xs font-bold text-brand-300 border border-brand-500/20">
                  0{index + 1}
                </div>
                <p className="mt-4 text-sm text-dark-350 leading-7">{step}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── FAQ Section ───────────────────────────────────────────────────── */}
      <section className="relative z-10 mx-auto max-w-5xl px-4 py-16 sm:px-6">
        <div className="text-center mb-12">
          <Badge variant="muted" className="mb-4">Common Questions</Badge>
          <h2 className="text-3xl font-semibold tracking-[-0.04em] text-white sm:text-4xl">
            Everything you need to know.
          </h2>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, index) => (
            <div key={faq.question} className="rounded-2xl border border-white/8 bg-dark-900/40 backdrop-blur overflow-hidden transition-colors hover:border-white/12">
                <button 
                type="button"
                className="flex w-full min-h-11 items-center justify-between px-5 py-4 text-left font-semibold text-white text-sm focus-visible:ring-2 focus-visible:ring-brand-300 focus-visible:ring-offset-2 focus-visible:ring-offset-background" 
                onClick={() => setActiveFaq(activeFaq === index ? null : index)}
                aria-expanded={activeFaq === index}
                aria-controls={`faq-panel-${index}`}
              >
                <span>{faq.question}</span>
                <ChevronRight className={cn('h-4 w-4 transition text-dark-500', activeFaq === index && 'rotate-90 text-brand-400')} />
              </button>
              {activeFaq === index ? (
                <div id={`faq-panel-${index}`} className="px-5 pb-5 pt-1 text-xs leading-7 text-dark-400 border-t border-white/6 bg-dark-950/20">
                  {faq.answer}
                </div>
              ) : null}
            </div>
          ))}
        </div>
      </section>

      {/* ─── Footer ────────────────────────────────────────────────────────── */}
      <footer className="relative z-10 border-t border-dark-800 bg-dark-950/80 backdrop-blur py-12">
        <div className="mx-auto flex flex-col gap-6 text-xs text-dark-500 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8 max-w-7xl px-4">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-500 text-dark-950 font-bold">
              <Zap className="h-4 w-4 fill-dark-950 text-dark-950" />
            </div>
            <div>
              <p className="font-bold text-white tracking-wide uppercase">Voltera</p>
              <p className="text-[9px] text-dark-600">Mobility Intelligence for India</p>
            </div>
          </div>
          
          <p>© 2026 Voltera. Engineered with active PostGIS query structures and React Query state managers.</p>
          
          <div className="flex items-center gap-4 text-dark-400">
            <a href="#" className="transition hover:text-white">API Documentation</a>
            <a href="#" className="transition hover:text-white">Terms of Service</a>
            <a href="#" className="transition hover:text-white">Grid Security</a>
          </div>
        </div>
      </footer>

    </div>
  );
}
