import * as React from 'react';
import {
  Clock,
  AlertTriangle,
  TrendingDown,
  Power,
  CheckCircle2,
  ThumbsUp,
  ThumbsDown,
  Medal,
  PlusCircle,
  Award,
  Flame,
  ShieldAlert,
  Camera,
  Users,
  Edit,
  Trash2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useStationSearch, useCreateReport } from '@/hooks/useStations';

// Types for community reports
interface IncidentReport {
  id: string;
  station: string;
  type: 'Queue' | 'Broken Charger' | 'Slow Charging' | 'Unsafe Area' | 'Power Failure' | 'Parking Blocked';
  detail: string;
  author: string;
  rank: string;
  points: number;
  votes: number;
  disputes: number;
  time: string;
  photoUrl?: string;
  userVoted?: 'up' | 'down' | null;
  waitingTime: string;
  severity: 'Critical' | 'Moderate' | 'Low';
  verifiedGuides: string[];
  trustScore?: number;
}

interface Slot {
  time: string;
  status: 'AVAILABLE' | 'BOOKED' | 'MAINTENANCE';
  user?: string;
  chargerId: string;
}

interface Charger {
  id: string;
  name: string;
  type: string;
  speed: string;
  status: string;
}

const APARTMENT_CHARGERS: Charger[] = [
  { id: 'ch-1', name: 'Wallbox AC - Slot A (Basement 1)', type: 'Type 2 AC', speed: '7.4 kW', status: 'Online' },
  { id: 'ch-2', name: 'Wallbox AC - Slot B (Basement 1)', type: 'Type 2 AC', speed: '7.4 kW', status: 'Online' },
  { id: 'ch-3', name: 'High Load Socket (Basement 2)', type: '15A AC Socket', speed: '3.3 kW', status: 'In Use' },
];

const INITIAL_SLOTS: Slot[] = [
  { time: '00:00 - 02:00', status: 'AVAILABLE', chargerId: 'ch-1' },
  { time: '02:00 - 04:00', status: 'AVAILABLE', chargerId: 'ch-1' },
  { time: '04:00 - 06:00', status: 'AVAILABLE', chargerId: 'ch-1' },
  { time: '06:00 - 08:00', status: 'BOOKED', user: 'Flat 402 - Punch.ev', chargerId: 'ch-1' },
  { time: '20:00 - 22:00', status: 'BOOKED', user: 'Flat 1205 - Ather 450X', chargerId: 'ch-1' },
  { time: '22:00 - 00:00', status: 'BOOKED', user: 'Flat 801 - Nexon.ev', chargerId: 'ch-1' },

  { time: '00:00 - 02:00', status: 'AVAILABLE', chargerId: 'ch-2' },
  { time: '02:00 - 04:00', status: 'BOOKED', user: 'Flat 304 - Comet EV', chargerId: 'ch-2' },
  { time: '04:00 - 06:00', status: 'AVAILABLE', chargerId: 'ch-2' },
  { time: '06:00 - 08:00', status: 'AVAILABLE', chargerId: 'ch-2' },
  { time: '20:00 - 22:00', status: 'AVAILABLE', chargerId: 'ch-2' },
  { time: '22:00 - 00:00', status: 'MAINTENANCE', chargerId: 'ch-2' },
];

const STATION_LIST = [
  'Zeon Plaza - Salem Highway (NH-544)',
  'Tata Power EZ Charge - MG Road Metro',
  'Jio-bp Pulse - Indiranagar 100 Feet Rd',
  'Statiq Hub - Hebbal Outer Ring Road',
  'ChargeZone - Electronic City Phase 2',
  'GLIDA Plaza - Kempegowda Airport',
];

const MOCK_INCIDENTS: IncidentReport[] = [];

export default function CommunityCharging() {
  const [activeTab, setActiveTab] = React.useState<'guide' | 'apartment'>('guide');
  
  // Fetch live stations to bind to dropdown
  const { data: liveStations = [] } = useStationSearch({ limit: 15 });

  const activeStationList = React.useMemo(() => {
    if (liveStations && liveStations.length > 0) {
      return liveStations.map((s) => s.name);
    }
    return STATION_LIST;
  }, [liveStations]);

  // Incident guide state persisted in localStorage
  const [reports, setReports] = React.useState<IncidentReport[]>(() => {
    const saved = localStorage.getItem('voltera_community_reports');
    return saved ? JSON.parse(saved) : MOCK_INCIDENTS;
  });

  React.useEffect(() => {
    localStorage.setItem('voltera_community_reports', JSON.stringify(reports));
  }, [reports]);

  // Submit report fields
  const [reportStation, setReportStation] = React.useState(activeStationList[0] || STATION_LIST[0]);
  const [reportType, setReportType] = React.useState<IncidentReport['type']>('Queue');
  const [reportDetail, setReportDetail] = React.useState('');
  const [reportWaitTime, setReportWaitTime] = React.useState('5-15 Mins');
  const [reportSeverity, setReportSeverity] = React.useState<'Critical' | 'Moderate' | 'Low'>('Moderate');
  const [uploadedPhotoUrl, setUploadedPhotoUrl] = React.useState('');
  const [submitFeedback, setSubmitFeedback] = React.useState(false);

  // Sync default select
  React.useEffect(() => {
    if (activeStationList.length > 0 && !activeStationList.includes(reportStation)) {
      setReportStation(activeStationList[0]);
    }
  }, [activeStationList, reportStation]);

  const selectedStationObj = React.useMemo(() => {
    return liveStations.find((s) => s.name === reportStation);
  }, [liveStations, reportStation]);

  const createReportMutation = useCreateReport(selectedStationObj?.id || '');
  
  // Local Guide Gamification state
  const [userReputationXP, setUserReputationXP] = React.useState(380);
  const [guideLevel, setGuideLevel] = React.useState(2);
  const [unlockedScout, setUnlockedScout] = React.useState(false);

  // Edit Own Reports states
  const [editingReportId, setEditingReportId] = React.useState<string | null>(null);
  const [editDetail, setEditDetail] = React.useState('');
  const [editSeverity, setEditSeverity] = React.useState<'Critical' | 'Moderate' | 'Low'>('Moderate');
  const [editWaitTime, setEditWaitTime] = React.useState('5-15 Mins');

  // Filter feed state
  const [feedFilter, setFeedFilter] = React.useState<'all' | 'critical' | 'verified'>('all');

  // Apartment Scheduler state
  const [selectedChargerId, setSelectedChargerId] = React.useState('ch-1');
  const [slots, setSlots] = React.useState<Slot[]>(INITIAL_SLOTS);
  const [isSmartSchedulerActive, setIsSmartSchedulerActive] = React.useState(true);
  const [bookingSuccess, setBookingSuccess] = React.useState(false);

  const filteredSlots = slots.filter((slot) => slot.chargerId === selectedChargerId);
  const selectedCharger = APARTMENT_CHARGERS.find((c) => c.id === selectedChargerId) ?? APARTMENT_CHARGERS[0];

  // XP Checker for dynamic level progression
  React.useEffect(() => {
    if (userReputationXP >= 500 && !unlockedScout) {
      setGuideLevel(3);
      setUnlockedScout(true);
    }
  }, [userReputationXP, unlockedScout]);

  const handleBookSlot = (time: string) => {
    setSlots((current) =>
      current.map((slot) =>
        slot.chargerId === selectedChargerId && slot.time === time
          ? { ...slot, status: 'BOOKED', user: 'You (Flat 604 - Nexon.ev)' }
          : slot,
      ),
    );
    setBookingSuccess(true);
    setTimeout(() => setBookingSuccess(false), 3000);
  };

  // Upvote/Verify report
  const handleVerifyReport = (id: string) => {
    setReports((current) =>
      current.map((rep) => {
        if (rep.id === id) {
          if (rep.userVoted === 'up') return rep; // already voted
          
          let xpEarned = 10;
          let votesDiff = 1;
          let disputesDiff = 0;
          
          if (rep.userVoted === 'down') {
            disputesDiff = -1;
            xpEarned = 15; // extra points for conversion
          }
          
          setUserReputationXP((xp) => xp + xpEarned);
          
          const updatedGuides = rep.verifiedGuides.includes('Amit Patel (You)') 
            ? rep.verifiedGuides 
            : [...rep.verifiedGuides, 'Amit Patel (You)'];

          const nextVotes = rep.votes + votesDiff;
          const nextDisputes = rep.disputes + disputesDiff;
          const nextTrust = Math.max(0, Math.min(100, Math.round(50 + (nextVotes * 10) - (nextDisputes * 15))));

          return { 
            ...rep, 
            votes: nextVotes, 
            disputes: nextDisputes,
            userVoted: 'up' as const,
            verifiedGuides: updatedGuides,
            trustScore: nextTrust
          };
        }
        return rep;
      })
    );
  };

  // Downvote/Dispute report
  const handleDisputeReport = (id: string) => {
    setReports((current) =>
      current.map((rep) => {
        if (rep.id === id) {
          if (rep.userVoted === 'down') return rep; // already voted
          
          let votesDiff = 0;
          let disputesDiff = 1;
          
          if (rep.userVoted === 'up') {
            votesDiff = -1;
          }
          
          setUserReputationXP((xp) => Math.max(0, xp - 5)); // disputing flags a validation log
          
          const updatedGuides = rep.verifiedGuides.filter(g => g !== 'Amit Patel (You)');
          const nextVotes = rep.votes + votesDiff;
          const nextDisputes = rep.disputes + disputesDiff;
          const nextTrust = Math.max(0, Math.min(100, Math.round(50 + (nextVotes * 10) - (nextDisputes * 15))));

          return { 
            ...rep, 
            votes: nextVotes, 
            disputes: nextDisputes,
            userVoted: 'down' as const,
            verifiedGuides: updatedGuides,
            trustScore: nextTrust
          };
        }
        return rep;
      })
    );
  };

  const handleStartEdit = (rep: IncidentReport) => {
    setEditingReportId(rep.id);
    setEditDetail(rep.detail);
    setEditSeverity(rep.severity);
    setEditWaitTime(rep.waitingTime);
  };

  const handleSaveEdit = (id: string) => {
    setReports((current) =>
      current.map((rep) =>
        rep.id === id
          ? {
              ...rep,
              detail: editDetail,
              severity: editSeverity,
              waitingTime: editWaitTime,
            }
          : rep
      )
    );
    setEditingReportId(null);
  };

  const handleDeleteReport = (id: string) => {
    setReports((current) => current.filter((rep) => rep.id !== id));
  };

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportDetail.trim()) return;

    // Use placeholder Unsplash photos based on report category if no url is given
    let placeholderImg = uploadedPhotoUrl;
    if (!placeholderImg) {
      if (reportType === 'Broken Charger') placeholderImg = 'https://images.unsplash.com/photo-1563720223185-11003d516935?auto=format&fit=crop&w=400&q=80';
      if (reportType === 'Queue' || reportType === 'Parking Blocked') placeholderImg = 'https://images.unsplash.com/photo-1558441719-ff34b0524a24?auto=format&fit=crop&w=400&q=80';
    }

    const newReport: IncidentReport = {
      id: `rep-${Date.now()}`,
      station: reportStation,
      type: reportType,
      detail: reportDetail.trim(),
      author: 'Amit Patel (You)',
      rank: `Level ${guideLevel} Grid Guide`,
      points: userReputationXP,
      votes: 1,
      disputes: 0,
      time: 'Just now',
      photoUrl: placeholderImg || undefined,
      waitingTime: reportWaitTime,
      severity: reportSeverity,
      verifiedGuides: [],
      trustScore: 70,
    };

    setReports((prev) => [newReport, ...prev]);
    setUserReputationXP((xp) => xp + 35); // +35 XP for posting a verified incident report
    setReportDetail('');
    setUploadedPhotoUrl('');
    setSubmitFeedback(true);
    setTimeout(() => setSubmitFeedback(false), 4000);

    if (selectedStationObj?.id) {
      try {
        await createReportMutation.mutateAsync({
          report_type: reportType === 'Broken Charger' ? 'BROKEN_CONNECTOR' : 'CHECK_IN',
          comments: reportDetail.trim(),
          description: `Checked in by Amit Patel (You) with ${reportWaitTime} wait and ${reportSeverity} severity`,
          reported_status: reportSeverity === 'Critical' ? 'BROKEN' : 'WORKING',
          queue_length: reportType === 'Queue' ? 2 : 0,
          photos: placeholderImg ? [placeholderImg] : [],
        });
      } catch (err) {
        console.warn('Backend report creation failed, falling back to local simulation.', err);
      }
    }
  };

  const filteredReports = React.useMemo(() => {
    return reports.filter((rep) => {
      if (feedFilter === 'critical') return rep.severity === 'Critical';
      if (feedFilter === 'verified') return rep.votes >= 5;
      return true;
    });
  }, [reports, feedFilter]);

  // Society grid stats
  const gridCapacityKw = 150;
  const currentSocietyDrawKw = 118; 
  const evSubmeterDrawKw = 18.1;
  const peakLoadLimit = 135;
  const currentPercentage = Math.round((currentSocietyDrawKw / gridCapacityKw) * 100);
  const isGridNearLimit = currentSocietyDrawKw >= peakLoadLimit;

  return (
    <div className="space-y-6 pb-12 px-4 sm:px-6 lg:px-8">
      
      {/* Flagship Header */}
      <section className="rounded-[32px] border border-white/10 bg-background-elevated/70 p-6 shadow-[0_20px_80px_rgba(0,0,0,0.18)] backdrop-blur-xl sm:p-8 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(52,168,140,0.12),_transparent_45%)]" />
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between relative z-10">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.28em] text-brand-300">Voltera Community Experience</p>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Grid Guides Trust Network
            </h1>
            <p className="mt-2 text-xs sm:text-sm text-foreground-muted leading-relaxed max-w-2xl">
              India's first crowdsourced EV trust ecosystem. Report congestion, blackouts, or blocked bays. Earn reputation levels, verify reports, and join localized RWA micro-grids.
            </p>
          </div>
          
          {/* Tabs Switcher */}
          <div className="flex items-center gap-1.5 bg-dark-950 p-1 border border-white/10 rounded-2xl shrink-0">
            <button
              onClick={() => setActiveTab('guide')}
              className={`py-1.5 px-4 text-xs font-bold rounded-xl transition-all duration-150 ${
                activeTab === 'guide'
                  ? 'bg-brand-500 text-dark-950 shadow-md'
                  : 'text-foreground-soft hover:bg-white/5 hover:text-white'
              }`}
            >
              Grid Guides Feed
            </button>
            <button
              onClick={() => setActiveTab('apartment')}
              className={`py-1.5 px-4 text-xs font-bold rounded-xl transition-all duration-150 ${
                activeTab === 'apartment'
                  ? 'bg-brand-500 text-dark-950 shadow-md'
                  : 'text-foreground-soft hover:bg-white/5 hover:text-white'
              }`}
            >
              RWA Apartment Grid
            </button>
          </div>
        </div>
      </section>

      {/* Main Tab Rendering */}
      {activeTab === 'guide' ? (
        <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr] animate-fadeIn">
          
          {/* Left Column: Create report form & Live guides incident feed */}
          <div className="space-y-6">
            
            {/* Local Guide Guidebook & Gamified Progress */}
            <Card className="border-white/10 bg-background-elevated/75 shadow-md rounded-[28px] overflow-hidden relative">
              <div className="absolute top-0 right-0 w-32 h-32 bg-[radial-gradient(circle_at_center,_rgba(52,168,140,0.1),_transparent_70%)] pointer-events-none" />
              <CardContent className="p-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                  
                  <div className="flex items-center gap-4">
                    <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-brand-400 to-emerald-500 text-dark-950 font-black text-xl flex items-center justify-center shadow-lg shadow-brand-500/10 shrink-0">
                      AP
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h3 className="font-extrabold text-lg text-white">Amit Patel</h3>
                        <Badge variant="muted" className="text-[9px] uppercase tracking-wide border-brand-500/30 text-brand-300 font-mono py-0.5 px-2 bg-brand-500/10">
                          Level {guideLevel} Guide
                        </Badge>
                      </div>
                      <p className="text-xs text-foreground-soft font-semibold mt-1">Voltera Local Guide • Hyderabad Region</p>
                    </div>
                  </div>

                  {/* Level Progress Bar */}
                  <div className="flex-1 max-w-sm space-y-2">
                    <div className="flex justify-between items-center text-[10px] font-mono font-bold uppercase tracking-wide text-foreground-soft">
                      <span>Guide Level Progress</span>
                      <span className="text-brand-300 font-mono">{userReputationXP} / 500 XP</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-dark-950 overflow-hidden border border-white/10">
                      <div
                        style={{ width: `${Math.min(100, (userReputationXP / 500) * 100)}%` }}
                        className="bg-gradient-to-r from-brand-400 to-emerald-500 h-full transition-all duration-500 shadow-[0_0_8px_rgba(52,168,140,0.3)]"
                      />
                    </div>
                    <p className="text-[9px] text-foreground-soft font-bold">
                      {userReputationXP >= 500 
                        ? '🎉 Level 3 Grid Scout Unlocked! You can now verify reports with double weight.'
                        : `⭐ Earn ${500 - userReputationXP} more XP to reach Level 3 Grid Scout.`
                      }
                    </p>
                  </div>
                  
                  {/* Quick stats list */}
                  <div className="grid grid-cols-2 gap-3.5 border-t md:border-t-0 md:border-l border-white/10 pt-4 md:pt-0 md:pl-6 text-center md:text-left">
                    <div>
                      <span className="block text-[8px] uppercase tracking-wider font-extrabold text-foreground-soft">XP Points</span>
                      <span className="text-lg font-bold font-mono text-white">{userReputationXP}</span>
                    </div>
                    <div>
                      <span className="block text-[8px] uppercase tracking-wider font-extrabold text-foreground-soft">Trust Accuracy</span>
                      <span className="text-lg font-bold font-mono text-emerald-400">99.8%</span>
                    </div>
                  </div>

                </div>

                {/* Achievements grid */}
                <div className="mt-6 pt-4 border-t border-white/5 flex flex-wrap gap-2.5">
                  <Badge variant="muted" className="border-brand-500/20 bg-brand-500/5 text-brand-300 text-[10px] py-1 px-3 rounded-xl flex items-center gap-1.5">
                    <Medal className="h-3.5 w-3.5" /> Plugs Pathfinder
                  </Badge>
                  <Badge variant="muted" className="border-electric-500/20 bg-electric-500/5 text-electric-300 text-[10px] py-1 px-3 rounded-xl flex items-center gap-1.5">
                    <Camera className="h-3.5 w-3.5" /> Visual Reporter
                  </Badge>
                  <Badge variant="muted" className="border-amber-500/20 bg-amber-500/5 text-amber-300 text-[10px] py-1 px-3 rounded-xl flex items-center gap-1.5">
                    <Flame className="h-3.5 w-3.5" /> High Streak Validator
                  </Badge>
                </div>
              </CardContent>
            </Card>

            {/* Create Report Form */}
            <Card className="border-white/10 bg-background-elevated/85 shadow-md rounded-[28px]">
              <CardHeader className="pb-3 border-b border-white/5">
                <CardTitle className="text-base font-bold flex items-center gap-2">
                  <PlusCircle className="h-5 w-5 text-brand-300" /> Report live station incident
                </CardTitle>
                <CardDescription className="text-xs">Publish crowdsourced telemetry updates. Earn +35 XP points on verification.</CardDescription>
              </CardHeader>
              <CardContent className="pt-6">
                <form onSubmit={handleSubmitReport} className="space-y-4">
                  {submitFeedback && (
                    <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3.5 flex items-center gap-2 text-xs text-emerald-300 font-semibold font-mono animate-fadeIn">
                      <span>✓ Advisory Published! +35 XP Added to your Guides Profile card.</span>
                    </div>
                  )}

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] uppercase font-bold text-foreground-soft tracking-wider">Select Station</label>
                      <select
                        value={reportStation}
                        onChange={(e) => setReportStation(e.target.value)}
                        className="rounded-xl border border-white/15 bg-dark-950 px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-brand-500 h-11"
                      >
                        {activeStationList.map((name) => (
                          <option key={name} value={name}>{name}</option>
                        ))}
                      </select>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] uppercase font-bold text-foreground-soft tracking-wider">Report Category</label>
                      <select
                        value={reportType}
                        onChange={(e) => setReportType(e.target.value as IncidentReport['type'])}
                        className="rounded-xl border border-white/15 bg-dark-950 px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-brand-500 h-11"
                      >
                        <option value="Queue">🛑 Queue / High Waiting Line</option>
                        <option value="Broken Charger">🔌 Broken Charger / Offline Gun</option>
                        <option value="Slow Charging">🐢 Slow Charging Speed / Load share</option>
                        <option value="Unsafe Area">⚠️ Unsafe Area / Dark Yard</option>
                        <option value="Power Failure">⚡ Complete Power Failure</option>
                        <option value="Parking Blocked">🚗 Parking Blocked / ICE vehicles</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-3">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] uppercase font-bold text-foreground-soft tracking-wider">Estimated Waiting Time</label>
                      <select
                        value={reportWaitTime}
                        onChange={(e) => setReportWaitTime(e.target.value)}
                        className="rounded-xl border border-white/15 bg-dark-950 px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-brand-500 h-11"
                      >
                        <option value="None">No waiting / Free bays</option>
                        <option value="5-15 Mins">Short (5-15 Mins)</option>
                        <option value="15-30 Mins">Moderate (15-30 Mins)</option>
                        <option value="30-60 Mins">Heavy (30-60 Mins)</option>
                        <option value="60+ Mins">Severe (60+ Mins)</option>
                      </select>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] uppercase font-bold text-foreground-soft tracking-wider">Severity Level</label>
                      <select
                        value={reportSeverity}
                        onChange={(e) => setReportSeverity(e.target.value as 'Critical' | 'Moderate' | 'Low')}
                        className="rounded-xl border border-white/15 bg-dark-950 px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-brand-500 h-11"
                      >
                        <option value="Low">Low - Informational</option>
                        <option value="Moderate">Moderate - Intermittent</option>
                        <option value="Critical">Critical - Hard Offline / Avoid</option>
                      </select>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] uppercase font-bold text-foreground-soft tracking-wider">Upload Photo Link</label>
                      <input
                        type="url"
                        placeholder="https://unsplash.com/..."
                        value={uploadedPhotoUrl}
                        onChange={(e) => setUploadedPhotoUrl(e.target.value)}
                        className="rounded-xl border border-white/15 bg-dark-950 px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-brand-500 h-11 placeholder:text-foreground-soft"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] uppercase font-bold text-foreground-soft tracking-wider">Incident details & logs</label>
                    <textarea
                      placeholder="Specify gun numbers offline, charging speeds encountered, or safety advisories..."
                      value={reportDetail}
                      onChange={(e) => setReportDetail(e.target.value)}
                      rows={2}
                      className="rounded-xl border border-white/15 bg-dark-950 p-3.5 text-xs text-white focus:outline-none focus:border-brand-500 resize-none placeholder:text-foreground-soft"
                    />
                  </div>

                  <div className="flex justify-between items-center pt-2">
                    <span className="text-[10px] font-bold text-foreground-soft">
                      💡 Uploaded images verify physical validation directly
                    </span>
                    <Button type="submit" size="sm" className="h-9 px-6 rounded-xl font-bold bg-brand-500 hover:bg-brand-400 text-dark-950">
                      Publish Live Advisory
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>

            {/* Live Feed Timeline */}
            <div className="space-y-4">
              <div className="flex items-center justify-between px-2">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-foreground-soft">Live Highway Incident Feed</h3>
                
                {/* Filter tabs */}
                <div className="flex gap-1.5 bg-dark-950 border border-white/5 p-1 rounded-xl">
                  {['all', 'critical', 'verified'].map((filt) => (
                    <button
                      key={filt}
                      onClick={() => setFeedFilter(filt as any)}
                      className={`text-[9px] font-bold uppercase tracking-wider py-1 px-2.5 rounded-lg transition-all duration-150 ${
                        feedFilter === filt
                          ? 'bg-white/10 text-white'
                          : 'text-foreground-soft hover:text-white'
                      }`}
                    >
                      {filt}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-4">

                {filteredReports.length === 0 ? (
                  <div className="rounded-[28px] border border-dashed border-white/10 p-12 text-center text-xs text-foreground-soft bg-background-elevated/40">
                    No active incident reports in this sector. Grid parameters are functioning within standard bounds.
                  </div>
                ) : (
                  filteredReports.map((item) => (
                    <Card key={item.id} className="border-white/10 bg-background-elevated/70 rounded-[28px] shadow-sm hover:border-white/15 transition overflow-hidden">
                      <div className="grid gap-4 md:grid-cols-[1fr_250px]">
                        
                        <div className="p-5 flex flex-col justify-between space-y-4">
                          <div className="space-y-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className={`px-2 py-0.5 rounded-full text-[9px] font-mono font-bold uppercase tracking-wide border ${
                                item.type === 'Broken Charger' || item.type === 'Power Failure'
                                  ? 'border-red-500/25 bg-red-500/10 text-red-300'
                                  : item.type === 'Slow Charging' || item.type === 'Queue'
                                  ? 'border-amber-500/25 bg-amber-500/10 text-amber-300'
                                  : 'border-white/10 bg-white/5 text-foreground-soft'
                              }`}>
                                {item.type}
                              </span>
                              
                              {item.severity === 'Critical' && (
                                <Badge className="bg-red-500/10 border border-red-500/25 text-red-400 text-[8px] font-bold uppercase py-0 px-2 rounded-full flex items-center gap-1">
                                  <ShieldAlert className="h-3 w-3" /> Critical Advisory
                                </Badge>
                              )}

                              <span className="text-[10px] text-foreground-soft font-medium flex items-center gap-1">
                                • 🕒 Wait time: <span className="text-white font-bold">{item.waitingTime}</span>
                              </span>
                              
                              <span className="text-[10px] text-foreground-soft font-medium flex items-center gap-1">
                                • 🛡️ Trust Score: <span className="text-brand-300 font-bold font-mono">{item.trustScore ?? Math.max(20, Math.min(100, Math.round(50 + (item.votes * 10) - (item.disputes * 15))))}%</span>
                              </span>
                            </div>

                            <h4 className="font-extrabold text-base text-white">{item.station}</h4>
                            {editingReportId === item.id ? (
                              <div className="space-y-3 p-1">
                                <textarea
                                  value={editDetail}
                                  onChange={(e) => setEditDetail(e.target.value)}
                                  className="w-full rounded-xl border border-white/15 bg-dark-950 p-2.5 text-xs text-white focus:outline-none focus:border-brand-500 resize-none h-16"
                                />
                                <div className="flex flex-wrap gap-2 justify-between items-center">
                                  <div className="flex gap-2">
                                    <select
                                      value={editSeverity}
                                      onChange={(e) => setEditSeverity(e.target.value as any)}
                                      className="rounded-lg border border-white/15 bg-dark-950 px-2 py-1 text-[10px] text-white focus:outline-none"
                                    >
                                      <option value="Low">Low Severity</option>
                                      <option value="Moderate">Moderate Severity</option>
                                      <option value="Critical">Critical Severity</option>
                                    </select>
                                    <select
                                      value={editWaitTime}
                                      onChange={(e) => setEditWaitTime(e.target.value)}
                                      className="rounded-lg border border-white/15 bg-dark-950 px-2 py-1 text-[10px] text-white focus:outline-none"
                                    >
                                      <option value="None">No waiting</option>
                                      <option value="5-15 Mins">Short (5-15 Mins)</option>
                                      <option value="15-30 Mins">Moderate (15-30 Mins)</option>
                                      <option value="30-60 Mins">Heavy (30-60 Mins)</option>
                                      <option value="60+ Mins">Severe (60+ Mins)</option>
                                    </select>
                                  </div>
                                  <div className="flex gap-1.5">
                                    <Button
                                      size="sm"
                                      onClick={() => handleSaveEdit(item.id)}
                                      className="h-7 px-3 text-[10px] font-bold rounded-lg bg-brand-500 text-dark-950 hover:bg-brand-400"
                                    >
                                      Save
                                    </Button>
                                    <Button
                                      size="sm"
                                      variant="secondary"
                                      onClick={() => setEditingReportId(null)}
                                      className="h-7 px-3 text-[10px] font-bold rounded-lg border-white/10 bg-white/5 text-white"
                                    >
                                      Cancel
                                    </Button>
                                  </div>
                                </div>
                              </div>
                            ) : (
                              <p className="text-xs text-foreground-muted leading-relaxed">
                                “{item.detail}”
                              </p>
                            )}
                          </div>

                          {/* Verification & Contributors bar */}
                          <div className="border-t border-white/5 pt-4 flex flex-wrap justify-between items-center gap-4">
                            <div className="flex items-center gap-2">
                              <div className="h-8 w-8 rounded-xl bg-brand-500/10 text-brand-300 font-bold border border-brand-500/15 flex items-center justify-center text-xs shrink-0">
                                👤
                              </div>
                              <div className="text-left">
                                <p className="font-bold text-white text-[11px] leading-none">{item.author}</p>
                                <p className="text-[9px] font-mono text-foreground-soft mt-1 font-bold">{item.rank} • {item.points} XP</p>
                              </div>
                            </div>

                            {/* Verification Log */}
                            {item.verifiedGuides.length > 0 && (
                              <div className="text-[9px] font-medium text-foreground-soft flex items-center gap-1.5 border border-white/5 bg-dark-950 px-2.5 py-1 rounded-xl">
                                <Users className="h-3.5 w-3.5 text-brand-300" />
                                <span>Verified by {item.verifiedGuides.join(', ')}</span>
                              </div>
                            )}

                            {/* Upvote & Dispute buttons */}
                            <div className="flex items-center gap-2">
                              {item.author === 'Amit Patel (You)' && (
                                <>
                                  <Button
                                    onClick={() => handleStartEdit(item)}
                                    className="h-7 px-2.5 text-[9px] font-extrabold rounded-lg border border-white/10 bg-white/5 hover:bg-brand-500/10 hover:text-brand-300 transition-all duration-150 uppercase tracking-wider text-white gap-1"
                                  >
                                    <Edit className="h-3 w-3 shrink-0" />
                                    Edit
                                  </Button>
                                  <Button
                                    onClick={() => handleDeleteReport(item.id)}
                                    className="h-7 px-2.5 text-[9px] font-extrabold rounded-lg border border-red-500/20 bg-red-500/5 hover:bg-red-500/15 text-red-400 transition-all duration-150 uppercase tracking-wider gap-1"
                                  >
                                    <Trash2 className="h-3 w-3 shrink-0" />
                                    Delete
                                  </Button>
                                </>
                              )}

                              <Button
                                onClick={() => handleVerifyReport(item.id)}
                                disabled={item.userVoted === 'up'}
                                variant="secondary"
                                className={`h-7 px-2.5 text-[9px] font-extrabold rounded-lg border gap-1 transition-all duration-150 uppercase tracking-wider ${
                                  item.userVoted === 'up'
                                    ? 'border-emerald-500/20 bg-emerald-500/15 text-emerald-300'
                                    : 'border-white/10 bg-white/5 hover:bg-emerald-500/10 hover:text-emerald-300'
                                }`}
                              >
                                <ThumbsUp className="h-3 w-3 shrink-0" />
                                {item.userVoted === 'up' ? `Verified (${item.votes})` : `Verify (${item.votes})`}
                              </Button>
                              
                              <Button
                                onClick={() => handleDisputeReport(item.id)}
                                disabled={item.userVoted === 'down'}
                                variant="secondary"
                                className={`h-7 px-2.5 text-[9px] font-extrabold rounded-lg border gap-1 transition-all duration-150 uppercase tracking-wider ${
                                  item.userVoted === 'down'
                                    ? 'border-red-500/20 bg-red-500/15 text-red-400'
                                    : 'border-white/10 bg-white/5 hover:bg-red-500/10 hover:text-red-400'
                                }`}
                              >
                                <ThumbsDown className="h-3 w-3 shrink-0" />
                                Dispute
                              </Button>
                            </div>
                          </div>
                        </div>

                        {/* Photo Section */}
                        {item.photoUrl ? (
                          <div className="relative overflow-hidden h-48 md:h-full min-h-[160px] border-t md:border-t-0 md:border-l border-white/10">
                            <img src={item.photoUrl} alt="Advisory yard view" className="h-full w-full object-cover" />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none" />
                            <div className="absolute bottom-2.5 left-2.5 flex items-center gap-1 text-[9px] text-white font-bold bg-dark-950/80 px-2 py-0.5 rounded-lg border border-white/5">
                              <Camera className="h-3 w-3" /> Live Yard View
                            </div>
                          </div>
                        ) : (
                          <div className="hidden md:flex flex-col items-center justify-center border-l border-white/10 bg-dark-950/20 p-5 text-center text-foreground-soft font-bold text-[10px]">
                            <span>No physical photo uploaded</span>
                          </div>
                        )}

                      </div>
                    </Card>
                  ))
                )}
              </div>
            </div>

          </div>

          {/* Right Column: Contributor Leaderboard & Rewards Details */}
          <div className="space-y-6">
            
            {/* Trust Ranking system details */}
            <Card className="border-white/10 bg-background-elevated/85 shadow-md rounded-[28px]">
              <CardHeader className="pb-3 border-b border-white/5">
                <CardTitle className="text-base font-bold flex items-center gap-2">
                  <Award className="h-5 w-5 text-brand-300" /> Contributor Rewards System
                </CardTitle>
                <CardDescription className="text-xs">Gamified ranks and utility points breakdown</CardDescription>
              </CardHeader>
              <CardContent className="pt-6 space-y-4">
                
                <div className="space-y-3.5">
                  <div className="flex items-start gap-3 text-xs leading-normal">
                    <span className="text-lg">📢</span>
                    <div>
                      <p className="font-bold text-white">Advisory Submission (+35 XP)</p>
                      <p className="mt-0.5 text-foreground-soft font-semibold">Publish updates on power cuts, long queues, or blocked bays.</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-3 text-xs leading-normal border-t border-white/5 pt-3">
                    <span className="text-lg">📷</span>
                    <div>
                      <p className="font-bold text-white">Visual Proofs (+20 XP)</p>
                      <p className="mt-0.5 text-foreground-soft font-semibold">Upload photos of offline screens or dhabas menus.</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 text-xs leading-normal border-t border-white/5 pt-3">
                    <span className="text-lg">⚡</span>
                    <div>
                      <p className="font-bold text-white">Live Verification (+10 XP)</p>
                      <p className="mt-0.5 text-foreground-soft font-semibold">Vote on other drivers reports to increase their trust rating index.</p>
                    </div>
                  </div>
                </div>

                <div className="mt-4 p-4.5 bg-brand-500/5 border border-brand-500/25 rounded-2xl">
                  <span className="block text-[9px] font-extrabold uppercase tracking-wider text-brand-300 font-mono">Guide Privileges Unlocked</span>
                  <div className="mt-3.5 space-y-2.5 text-xs">
                    <div className="flex items-center gap-2 text-foreground-soft font-semibold">
                      <CheckCircle2 className="h-4 w-4 text-brand-300 shrink-0" />
                      <span>Double voting weight in conflict resolution</span>
                    </div>
                    <div className="flex items-center gap-2 text-foreground-soft font-semibold">
                      <CheckCircle2 className="h-4 w-4 text-brand-300 shrink-0" />
                      <span>Verified Badge visible on all corridor hubs</span>
                    </div>
                  </div>
                </div>

              </CardContent>
            </Card>

            {/* Local Guides Leaderboard */}
            <Card className="border-white/10 bg-background-elevated/80 shadow-md rounded-[28px]">
              <CardHeader className="pb-3 border-b border-white/5">
                <CardTitle className="text-base font-bold flex items-center gap-2">
                  <Users className="h-5 w-5 text-brand-400" /> Verified Contributors
                </CardTitle>
                <CardDescription className="text-xs">Top verified guides in the local charging network</CardDescription>
              </CardHeader>
              <CardContent className="pt-6 space-y-3.5">
                {[
                  { name: 'Aarav Sharma', rank: '🥇 Gold Grid Guide', points: '2,840 XP', trust: '99.4%', color: 'from-amber-400 to-yellow-500' },
                  { name: 'Neha Patel', rank: '🥈 Elite Pathfinder', points: '1,950 XP', trust: '98.8%', color: 'from-slate-300 to-slate-400' },
                  { name: 'Vikram Singh', rank: '🥉 Voltera Pioneer', points: '1,420 XP', trust: '98.1%', color: 'from-amber-600 to-amber-700' },
                  { name: 'Amit Patel (You)', rank: `🎖️ Level ${guideLevel} Guide`, points: `${userReputationXP} XP`, trust: '99.8%', color: 'from-brand-400 to-emerald-500', isSelf: true },
                ].map((item, idx) => (
                  <div
                    key={idx}
                    className={`flex items-center justify-between p-3.5 rounded-2xl border transition duration-150 ${
                      item.isSelf
                        ? 'border-brand-500/25 bg-brand-500/5 shadow-inner'
                        : 'border-white/5 bg-dark-950/30 hover:bg-white/5'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`h-9 w-9 rounded-xl bg-gradient-to-br ${item.color} text-dark-950 font-black text-xs flex items-center justify-center shrink-0`}>
                        {item.name.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div>
                        <p className={`font-bold text-xs ${item.isSelf ? 'text-brand-300' : 'text-white'}`}>{item.name}</p>
                        <p className="text-[10px] text-foreground-soft font-semibold font-mono mt-0.5">{item.rank}</p>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <span className="block text-xs font-bold text-white font-mono">{item.points}</span>
                      <span className="block text-[9px] text-emerald-400 font-bold font-mono mt-0.5">{item.trust} Trust</span>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

          </div>

        </div>
      ) : (
        /* Society Grid Tab Onboarding */
        <div className="flex flex-col items-center justify-center p-8 text-center rounded-[32px] border border-white/10 bg-background-elevated/70 min-h-[400px]">
          <div className="h-16 w-16 rounded-full bg-brand-500/10 text-brand-300 border border-brand-500/15 flex items-center justify-center mb-6 animate-pulseGlow">
            <Users className="h-8 w-8 text-brand-400" />
          </div>
          <h2 className="text-xl font-bold text-white">Unlock RWA Society Charging Grid</h2>
          <p className="mt-2 text-sm text-foreground-muted max-w-md leading-relaxed">
            Connect your Resident Welfare Association (RWA) micro-grid to schedule overnight slots, track shared billing, and negotiate apartment load factors.
          </p>
          <Button
            className="mt-6 gap-2 rounded-2xl bg-brand-500 font-bold text-dark-950 hover:bg-brand-400 px-6 py-2.5 text-xs shadow-md shadow-brand-500/10"
            onClick={() => alert("Voltera RWA Integration is coming soon to your residential block!")}
          >
            Connect Society Charger Network
          </Button>
        </div>
      )}
    </div>
  );
}
