import React from 'react';
import {
  Search,
  SlidersHorizontal,
  MapPin,
  Zap,
  RefreshCw,
  ArrowLeft,
  ThumbsUp,
  XCircle,
  Hourglass,
  Image,
  Send,
  MessageSquare,
  Calendar,
  User,
  Award,
  AlertCircle,
} from 'lucide-react';
import { Station, getNetworkMetadata } from '../types/station';

interface SearchPanelProps {
  stations: Station[];
  isLoading: boolean;
  selectedStation: Station | null;
  onSelectStation: (station: Station | null) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  statusFilter: string;
  setStatusFilter: (status: string) => void;
  connectorFilter: string;
  setConnectorFilter: (connector: string) => void;
  speedFilter: number;
  setSpeedFilter: (speed: number) => void;
  onRefresh: () => void;
  token: string | null;
  user: { id: string; email: string; role: string; is_verified: boolean } | null;
  onLoginClick: () => void;
}

export default function SearchPanel({
  stations,
  isLoading,
  selectedStation,
  onSelectStation,
  searchQuery,
  setSearchQuery,
  statusFilter,
  setStatusFilter,
  connectorFilter,
  setConnectorFilter,
  speedFilter,
  setSpeedFilter,
  onRefresh,
  token,
  user,
  onLoginClick,
}: SearchPanelProps) {
  const [showFilters, setShowFilters] = React.useState(false);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [reports, setReports] = React.useState<any[]>([]);
  const [loadingReports, setLoadingReports] = React.useState(false);
  const [showReportForm, setShowReportForm] = React.useState(false);

  // Form states
  const [reportType, setReportType] = React.useState('CHECK_IN');
  const [reportedStatus, setReportedStatus] = React.useState('WORKING');
  const [description, setDescription] = React.useState('');
  const [rating] = React.useState(5);
  const [queueLength, setQueueLength] = React.useState(0);
  const [commentText, setCommentText] = React.useState('');
  const [photoUrls, setPhotoUrls] = React.useState('');
  const [errorMsg, setErrorMsg] = React.useState('');
  const [successMsg, setSuccessMsg] = React.useState('');
  const [submittingReport, setSubmittingReport] = React.useState(false);

  // Moderation text state per report ID
  const [modComments, setModComments] = React.useState<Record<string, string>>({});
  const [modifying, setModifying] = React.useState<Record<string, boolean>>({});

  const fetchReports = React.useCallback(async () => {
    if (!selectedStation) return;
    setLoadingReports(true);
    try {
      const headers: Record<string, string> = {};
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      const res = await fetch(`/api/v1/reports/stations/${selectedStation.id}/reports`, { headers });
      if (res.ok) {
        const data = await res.json();
        setReports(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingReports(false);
    }
  }, [selectedStation, token]);

  React.useEffect(() => {
    fetchReports();
    setShowReportForm(false);
    setErrorMsg('');
    setSuccessMsg('');
  }, [selectedStation, fetchReports]);

  // Statistics Computations
  const stats = React.useMemo(() => {
    if (reports.length === 0) return { working: 0, broken: 0, busy: 0, total: 0, confidence: 100 };
    
    const validReports = reports.filter(r => !r.is_duplicate && r.moderation_status !== 'REJECTED');
    let working = 0;
    let broken = 0;
    let busy = 0;

    validReports.forEach(r => {
      if (r.reported_status === 'WORKING') working++;
      else if (r.reported_status === 'BROKEN') broken++;
      else if (r.reported_status === 'BUSY') busy++;
    });

    const total = working + broken + busy;
    const confidence = total > 0 ? Math.round((working / total) * 100) : 100;

    return { working, broken, busy, total, confidence };
  }, [reports]);

  const avgQueueLength = React.useMemo(() => {
    const validWithQueue = reports.filter(
      r => !r.is_duplicate && r.moderation_status !== 'REJECTED' && r.queue_length !== null
    );
    if (validWithQueue.length === 0) return null;
    const sum = validWithQueue.reduce((acc, r) => acc + (r.queue_length || 0), 0);
    return Math.round(sum / validWithQueue.length);
  }, [reports]);

  const handleCreateReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) {
      setErrorMsg('Please sign in to submit a report.');
      return;
    }
    setErrorMsg('');
    setSuccessMsg('');
    setSubmittingReport(true);

    try {
      const photosArray = photoUrls
        .split(',')
        .map((p) => p.trim())
        .filter((p) => p.length > 0);

      const payload = {
        report_type: reportType,
        description: description || null,
        rating: rating,
        reported_status: reportedStatus,
        queue_length: queueLength,
        photos: photosArray,
        comments: commentText || null,
      };

      const res = await fetch(`/api/v1/reports/stations/${selectedStation?.id}/reports`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setSuccessMsg('Status reported successfully!');
        setDescription('');
        setCommentText('');
        setPhotoUrls('');
        setQueueLength(0);
        
        await fetchReports();
        onRefresh();

        setTimeout(() => {
          setShowReportForm(false);
          setSuccessMsg('');
        }, 1200);
      } else {
        const errData = await res.json();
        setErrorMsg(errData.detail || 'Failed to submit report.');
      }
    } catch {
      setErrorMsg('Network error. Please try again.');
    } finally {
      setSubmittingReport(false);
    }
  };

  const handleModerate = async (reportId: string, status: string) => {
    setModifying(prev => ({ ...prev, [reportId]: true }));
    try {
      const payload = {
        moderation_status: status,
        moderation_comment: modComments[reportId] || null,
      };

      const res = await fetch(`/api/v1/reports/${reportId}/moderate`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        // Clear moderation comment
        setModComments(prev => {
          const updated = { ...prev };
          delete updated[reportId];
          return updated;
        });
        await fetchReports();
        onRefresh();
      } else {
        alert('Failed to moderate report.');
      }
    } catch {
      alert('Network error.');
    } finally {
      setModifying(prev => ({ ...prev, [reportId]: false }));
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toUpperCase()) {
      case 'AVAILABLE':
        return 'bg-brand-500 text-dark-950';
      case 'IN_USE':
        return 'bg-electric-500 text-white';
      case 'OFFLINE':
        return 'bg-dark-600 text-dark-200';
      case 'PLANNED':
        return 'bg-amber-500 text-dark-950';
      default:
        return 'bg-dark-700 text-dark-300';
    }
  };

  const formatDistance = (meters: number | null) => {
    if (meters === null) return null;
    const km = meters / 1000;
    return `${km.toFixed(1)} km`;
  };

  // 1. RENDERING SELECTED STATION DETAIL DRAWER VIEW
  if (selectedStation) {
    const isModerator = user && (user.role === 'ADMIN' || user.role === 'OPERATOR');

    return (
      <div className="flex flex-col h-full bg-dark-900/40 border-r border-dark-800 backdrop-blur-md text-dark-100 overflow-y-auto scrollbar">
        {/* Detail Panel Header */}
        <div className="p-4 border-b border-dark-800/80 sticky top-0 bg-dark-900/90 z-20 backdrop-blur flex items-center justify-between">
          <button 
            onClick={() => onSelectStation(null)}
            className="flex items-center gap-2 text-xs font-semibold text-dark-300 hover:text-brand-400 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to search</span>
          </button>
          
          <span className={`px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-md ${getStatusColor(selectedStation.status)}`}>
            {selectedStation.status}
          </span>
        </div>

        {/* Station Details */}
        <div className="p-5 flex flex-col gap-4 border-b border-dark-800/60">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              {selectedStation.network && (
                <span className={`px-2 py-0.5 rounded-[6px] text-[10px] font-bold border ${getNetworkMetadata(selectedStation.network).color}`}>
                  {getNetworkMetadata(selectedStation.network).shortName}
                </span>
              )}
              {selectedStation.rating && (
                <span className="text-xs text-amber-400 font-bold flex items-center gap-0.5">
                  ★ {selectedStation.rating.toFixed(1)} ({selectedStation.reviews_count || 10} reviews)
                </span>
              )}
            </div>
            <h2 className="text-lg font-bold text-white tracking-wide leading-tight mb-1.5">{selectedStation.name}</h2>
            <p className="text-xs text-dark-400 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 shrink-0 text-brand-500" />
              <span>{selectedStation.address}, {selectedStation.city}, {selectedStation.state}</span>
            </p>
          </div>

          {/* Pricing, Speed, Plugs Row */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className="bg-dark-950/40 border border-dark-850 p-2.5 rounded-xl text-center">
              <span className="block text-[10px] text-dark-400 font-semibold uppercase tracking-wider">Speed</span>
              <span className="text-xs font-bold text-white font-mono">{selectedStation.charging_speed_kw || 60} kW</span>
            </div>
            <div className="bg-dark-950/40 border border-dark-850 p-2.5 rounded-xl text-center">
              <span className="block text-[10px] text-dark-400 font-semibold uppercase tracking-wider">Rate</span>
              <span className="text-xs font-bold text-brand-400 font-mono">₹{selectedStation.price_per_kwh || 18}/kWh</span>
            </div>
            <div className="bg-dark-950/40 border border-dark-850 p-2.5 rounded-xl text-center">
              <span className="block text-[10px] text-dark-400 font-semibold uppercase tracking-wider">Plugs</span>
              <span className="text-xs font-bold text-electric-300 font-mono">{selectedStation.plug_count || 4} Bays</span>
            </div>
          </div>

          {/* Amenities and Reliability */}
          <div className="flex flex-col gap-2 bg-dark-950/20 border border-dark-850 p-4 rounded-2xl">
            <div className="flex justify-between items-center text-xs">
              <span className="text-dark-400 font-semibold">Reliability Index</span>
              <span className="font-bold text-emerald-400 font-mono">{selectedStation.reliability_score || 95}%</span>
            </div>
            {selectedStation.amenities && selectedStation.amenities.length > 0 && (
              <div className="mt-2.5 pt-2.5 border-t border-dark-850/80">
                <span className="block text-[9px] uppercase tracking-wider font-bold text-dark-400 mb-2">Station Amenities</span>
                <div className="flex flex-wrap gap-1.5">
                  {selectedStation.amenities.map((item, idx) => (
                    <span key={idx} className="bg-dark-950 px-2.5 py-1 text-[10px] text-dark-300 rounded-lg border border-dark-850">
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Crowdsourced statistics card */}
          <div className="bg-dark-950/60 p-4 border border-dark-800 rounded-2xl">
            <h3 className="text-[10px] font-bold tracking-wider text-dark-400 uppercase mb-3">Live Crowdsourced Feed</h3>
            
            <div className="grid grid-cols-3 gap-2 text-center mb-4">
              <div className="bg-brand-950/15 border border-brand-500/20 p-2 rounded-xl">
                <span className="block text-lg font-bold text-brand-400">{stats.working}</span>
                <span className="text-[9px] uppercase tracking-wider font-semibold text-dark-400">Working</span>
              </div>
              <div className="bg-red-950/15 border border-red-500/20 p-2 rounded-xl">
                <span className="block text-lg font-bold text-red-400">{stats.broken}</span>
                <span className="text-[9px] uppercase tracking-wider font-semibold text-dark-400">Broken</span>
              </div>
              <div className="bg-electric-950/15 border border-electric-500/20 p-2 rounded-xl">
                <span className="block text-lg font-bold text-electric-400">{stats.busy}</span>
                <span className="text-[9px] uppercase tracking-wider font-semibold text-dark-400">Busy</span>
              </div>
            </div>

            {/* Confidence progress bar */}
            <div className="flex flex-col gap-1.5 mb-3">
              <div className="flex justify-between items-center text-[10px] font-semibold text-dark-400 uppercase tracking-wider">
                <span>Confidence score</span>
                <span className="font-mono text-brand-400">{stats.confidence}%</span>
              </div>
              <div className="w-full bg-dark-850 h-2 rounded-full overflow-hidden border border-dark-800">
                <div 
                  className="bg-brand-500 h-full transition-all duration-300"
                  style={{ width: `${stats.confidence}%` }}
                ></div>
              </div>
            </div>

            {/* Queue Length indicator */}
            <div className="flex justify-between items-center text-xs text-dark-300 pt-2 border-t border-dark-850">
              <span className="flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-brand-500" />
                <span>Estimated Wait Line:</span>
              </span>
              <span className="font-mono font-bold text-white">
                {avgQueueLength !== null ? `${avgQueueLength} cars` : 'No line reported'}
              </span>
            </div>
          </div>

          {/* Create check-in trigger button */}
          {!showReportForm ? (
            <button 
              onClick={() => {
                if (!token) {
                  onLoginClick();
                } else {
                  setShowReportForm(true);
                }
              }}
              className="w-full py-2.5 bg-brand-500 hover:bg-brand-400 text-dark-950 text-xs font-bold tracking-wider rounded-xl shadow-lg shadow-brand-500/10 hover:shadow-brand-500/20 transition flex items-center justify-center gap-1.5"
            >
              <ThumbsUp className="w-4 h-4" />
              <span>Report Station Status</span>
            </button>
          ) : (
            /* Crowdsourced Check-in Form Card */
            <form onSubmit={handleCreateReport} className="bg-dark-950/80 p-5 border border-dark-800 rounded-2xl flex flex-col gap-3.5 animate-fadeIn">
              <div className="flex justify-between items-center pb-2 border-b border-dark-800">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">New Status Report</h4>
                <button 
                  type="button"
                  onClick={() => setShowReportForm(false)}
                  className="text-xs text-dark-400 hover:text-white"
                >
                  Cancel
                </button>
              </div>

              {/* Status Selector */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] uppercase font-bold text-dark-400 tracking-wider">Report Status</label>
                <div className="grid grid-cols-3 gap-1 bg-dark-900 border border-dark-850 p-1 rounded-xl">
                  {[
                    { value: 'WORKING', label: 'Working', color: 'text-brand-400 hover:bg-brand-950/20 border-brand-500/10' },
                    { value: 'BROKEN', label: 'Broken', color: 'text-red-400 hover:bg-red-950/20 border-red-500/10' },
                    { value: 'BUSY', label: 'Busy', color: 'text-electric-400 hover:bg-electric-950/20 border-electric-500/10' }
                  ].map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setReportedStatus(opt.value)}
                      className={`py-1.5 text-xs font-bold rounded-lg transition ${
                        reportedStatus === opt.value
                          ? opt.value === 'WORKING' ? 'bg-brand-500 text-dark-950'
                            : opt.value === 'BROKEN' ? 'bg-red-500 text-white'
                            : 'bg-electric-500 text-white'
                          : `${opt.color} hover:bg-dark-800`
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Report Type */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] uppercase font-bold text-dark-400 tracking-wider">Report Category</label>
                <select
                  value={reportType}
                  onChange={(e) => setReportType(e.target.value)}
                  className="w-full bg-dark-900 border border-dark-850 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
                >
                  <option value="CHECK_IN">Standard Check-In</option>
                  <option value="BROKEN_CONNECTOR">Broken Connector / Plug</option>
                  <option value="STATION_OFFLINE">Station Completely Offline</option>
                  <option value="INCORRECT_PRICING">Incorrect Pricing/Tariff</option>
                  <option value="ACCESS_BLOCKED">Station Access Blocked</option>
                </select>
              </div>

              {/* Queue Length */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] uppercase font-bold text-dark-400 tracking-wider">Cars Waiting in Line</label>
                <input
                  type="number"
                  min="0"
                  value={queueLength}
                  onChange={(e) => setQueueLength(Number(e.target.value))}
                  className="w-full bg-dark-900 border border-dark-850 rounded-xl px-4 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
                />
              </div>

              {/* Photo URLs */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] uppercase font-bold text-dark-400 tracking-wider">Photo URLs (comma separated)</label>
                <input
                  type="text"
                  value={photoUrls}
                  onChange={(e) => setPhotoUrls(e.target.value)}
                  placeholder="https://example.com/plug.jpg"
                  className="w-full bg-dark-900 border border-dark-850 rounded-xl px-4 py-2 text-xs text-white placeholder-dark-600 focus:outline-none focus:border-brand-500"
                />
              </div>

              {/* Comments Text */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] uppercase font-bold text-dark-400 tracking-wider">Comments</label>
                <textarea
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Tell us what is happening..."
                  rows={3}
                  className="w-full bg-dark-900 border border-dark-850 rounded-xl px-4 py-2 text-xs text-white placeholder-dark-600 focus:outline-none focus:border-brand-500 resize-none"
                />
              </div>

              {errorMsg && <span className="text-[10px] text-red-400 font-semibold">{errorMsg}</span>}
              {successMsg && <span className="text-[10px] text-brand-400 font-semibold">{successMsg}</span>}

              <button
                type="submit"
                disabled={submittingReport}
                className="w-full py-2 bg-brand-500 hover:bg-brand-400 disabled:bg-dark-850 disabled:text-dark-600 text-dark-950 font-bold text-xs rounded-xl shadow-lg shadow-brand-500/5 hover:shadow-brand-500/15 transition flex items-center justify-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{submittingReport ? 'Submitting...' : 'Submit Report'}</span>
              </button>
            </form>
          )}
        </div>

        {/* Check-In History list */}
        <div className="p-5 flex-1 flex flex-col gap-3">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-1 flex items-center gap-1">
            <MessageSquare className="w-4 h-4 text-brand-500" />
            <span>Check-In History</span>
          </h3>

          {loadingReports ? (
            <div className="flex flex-col items-center justify-center py-10 text-dark-400 gap-2">
              <RefreshCw className="w-6 h-6 animate-spin text-brand-500" />
              <span className="text-xs">Loading logs...</span>
            </div>
          ) : reports.length === 0 ? (
            <div className="text-center py-10 bg-dark-950/20 border border-dashed border-dark-800/80 rounded-2xl p-4 text-dark-500">
              <AlertCircle className="w-8 h-8 mx-auto mb-2 text-dark-700" />
              <p className="text-xs">No check-ins logged for this station.</p>
            </div>
          ) : (
            reports.map((report) => (
              <div 
                key={report.id}
                className={`p-4 border rounded-2xl flex flex-col gap-2.5 transition relative ${
                  report.is_duplicate 
                    ? 'bg-dark-950/20 border-dark-850 opacity-60' 
                    : report.moderation_status === 'REJECTED'
                      ? 'bg-red-950/5 border-red-950/30'
                      : 'bg-dark-950/40 border-dark-800/60 hover:border-dark-700'
                }`}
              >
                {/* Header row: User Profile & Rating Badge */}
                <div className="flex justify-between items-start gap-2">
                  <div className="flex items-center gap-2">
                    <div className="bg-dark-800 p-1.5 rounded-lg border border-dark-700 text-dark-400 flex items-center justify-center">
                      <User className="w-3.5 h-3.5" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[11px] font-bold text-white leading-none flex items-center gap-1">
                        Anonymous Driver
                        {report.is_verified && (
                          <Award className="w-3 h-3 text-brand-400" />
                        )}
                      </span>
                      <span className="text-[9px] text-dark-500 font-mono flex items-center gap-1 mt-0.5">
                        <Calendar className="w-3 h-3 shrink-0" />
                        {new Date(report.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  {/* Trust score badge */}
                  <div className="flex flex-col items-end gap-1.5">
                    <span className={`px-1.5 py-0.5 text-[8px] font-mono font-bold rounded-md ${
                      report.trust_score >= 70 ? 'bg-brand-950/20 text-brand-400 border border-brand-500/20'
                        : report.trust_score >= 40 ? 'bg-amber-950/20 text-amber-400 border border-amber-500/20'
                        : 'bg-red-950/20 text-red-400 border border-red-500/20'
                    }`}>
                      Score: {Math.round(report.trust_score)}
                    </span>
                    {report.is_duplicate && (
                      <span className="text-[8px] uppercase tracking-wider font-bold bg-dark-900 text-dark-400 px-1 py-0.5 rounded border border-dark-800">
                        Duplicate
                      </span>
                    )}
                  </div>
                </div>

                {/* Subheader: Status and Type */}
                <div className="flex items-center gap-2">
                  {report.reported_status && (
                    <span className={`px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider rounded-md ${
                      report.reported_status === 'WORKING' ? 'bg-brand-500 text-dark-950'
                        : report.reported_status === 'BROKEN' ? 'bg-red-500 text-white'
                        : 'bg-electric-500 text-white'
                    }`}>
                      {report.reported_status}
                    </span>
                  )}
                  <span className="text-[10px] text-dark-400 font-semibold uppercase tracking-wider">
                    {report.report_type.replace('_', ' ')}
                  </span>
                </div>

                {/* Comments & description */}
                {report.comments && (
                  <p className="text-xs text-dark-300 leading-relaxed bg-dark-900/30 p-2.5 rounded-xl border border-dark-850">
                    {report.comments}
                  </p>
                )}

                {/* Queue length info */}
                {report.queue_length !== null && report.queue_length !== undefined && (
                  <span className="text-[10px] font-semibold text-dark-400">
                    Queue logged: <span className="text-white font-mono">{report.queue_length} cars</span>
                  </span>
                )}

                {/* Photo Gallery Row */}
                {report.photos && report.photos.length > 0 && (
                  <div className="flex gap-1.5 overflow-x-auto py-1">
                    {report.photos.map((photo: string, index: number) => (
                      <a 
                        key={index} 
                        href={photo} 
                        target="_blank" 
                        rel="noreferrer"
                        className="w-14 h-14 rounded-lg overflow-hidden border border-dark-850 shrink-0 hover:border-brand-500 transition duration-150 relative group"
                      >
                        <img 
                          src={photo} 
                          alt="reported status evidence" 
                          className="w-full h-full object-cover" 
                          onError={(e) => {
                            // Fallback if image fails to load
                            (e.target as HTMLElement).style.display = 'none';
                          }}
                        />
                        <div className="absolute inset-0 bg-dark-950/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition">
                          <Image className="w-3.5 h-3.5 text-white" />
                        </div>
                      </a>
                    ))}
                  </div>
                )}

                {/* Moderation Status Display */}
                {report.moderation_status !== 'APPROVED' && (
                  <div className="flex items-center gap-1.5 text-[9px] uppercase tracking-wider font-bold">
                    {report.moderation_status === 'PENDING' && (
                      <span className="text-amber-400 flex items-center gap-1">
                        <Hourglass className="w-3 h-3" /> Pending Moderation
                      </span>
                    )}
                    {report.moderation_status === 'REJECTED' && (
                      <span className="text-red-400 flex items-center gap-1">
                        <XCircle className="w-3 h-3" /> Rejected Report
                      </span>
                    )}
                    {report.moderation_status === 'FLAGGED' && (
                      <span className="text-orange-400 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" /> Flagged
                      </span>
                    )}
                  </div>
                )}
                
                {report.moderation_comment && (
                  <p className="text-[10px] text-dark-500 italic">
                    Mod comment: {report.moderation_comment}
                  </p>
                )}

                {/* MODERATOR CONTROLS */}
                {isModerator && (
                  <div className="border-t border-dark-850/80 pt-3 mt-1 flex flex-col gap-2">
                    <input
                      type="text"
                      placeholder="Add moderation notes..."
                      value={modComments[report.id] || ''}
                      onChange={(e) => setModComments({ ...modComments, [report.id]: e.target.value })}
                      className="w-full bg-dark-900 border border-dark-800 rounded-lg px-2.5 py-1 text-[10px] text-white focus:outline-none focus:border-brand-500"
                    />
                    <div className="flex gap-1.5 justify-end">
                      <button
                        onClick={() => handleModerate(report.id, 'APPROVED')}
                        disabled={modifying[report.id]}
                        className="px-2.5 py-1 bg-brand-500/10 hover:bg-brand-500 text-brand-400 hover:text-dark-950 border border-brand-500/25 disabled:opacity-50 text-[10px] font-bold tracking-wider rounded-lg transition uppercase duration-150"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => handleModerate(report.id, 'FLAGGED')}
                        disabled={modifying[report.id]}
                        className="px-2.5 py-1 bg-amber-500/10 hover:bg-amber-500 text-amber-400 hover:text-dark-950 border border-amber-500/25 disabled:opacity-50 text-[10px] font-bold tracking-wider rounded-lg transition uppercase duration-150"
                      >
                        Flag
                      </button>
                      <button
                        onClick={() => handleModerate(report.id, 'REJECTED')}
                        disabled={modifying[report.id]}
                        className="px-2.5 py-1 bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white border border-red-500/25 disabled:opacity-50 text-[10px] font-bold tracking-wider rounded-lg transition uppercase duration-150"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    );
  }

  // 2. RENDERING STATION LIST (DEFAULT SEARCH VIEW)
  return (
    <div className="flex flex-col h-full bg-dark-900/40 border-r border-dark-800 backdrop-blur-md text-dark-100 select-none">
      {/* Search Input Bar */}
      <div className="p-4 flex flex-col gap-3 border-b border-dark-800/80">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-3 w-4 h-4 text-dark-400" />
            <input
              type="text"
              placeholder="Search station or city..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-dark-950/80 border border-dark-800 hover:border-dark-700 focus:border-brand-500 rounded-xl py-2.5 pl-10 pr-4 text-sm text-white placeholder-dark-500 focus:outline-none transition"
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`p-2.5 border rounded-xl flex items-center justify-center transition ${
              showFilters
                ? 'bg-brand-500/10 border-brand-500/40 text-brand-400'
                : 'bg-dark-950/80 border-dark-800 hover:border-dark-700 text-dark-300'
            }`}
            title="Filter Settings"
          >
            <SlidersHorizontal className="w-5 h-5" />
          </button>
          <button
            onClick={onRefresh}
            className="p-2.5 bg-dark-950/80 border border-dark-800 hover:border-dark-700 rounded-xl flex items-center justify-center text-dark-300 transition"
            title="Reload Stations"
          >
            <RefreshCw className="w-5 h-5" />
          </button>
        </div>

        {/* Collapsible Filter Panel */}
        {showFilters && (
          <div className="bg-dark-950/50 p-4 border border-dark-800/50 rounded-xl flex flex-col gap-4 animate-fadeIn">
            {/* Status Filter */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-dark-400">Availability</label>
              <div className="grid grid-cols-4 gap-1 bg-dark-950/80 p-1 rounded-lg border border-dark-800">
                {['ALL', 'AVAILABLE', 'IN_USE', 'OFFLINE'].map((statusOption) => (
                  <button
                    key={statusOption}
                    onClick={() => setStatusFilter(statusOption)}
                    className={`py-1 text-[10px] font-bold rounded transition ${
                      statusFilter === statusOption
                        ? 'bg-brand-500 text-dark-950'
                        : 'text-dark-300 hover:bg-dark-800/50'
                    }`}
                  >
                    {statusOption === 'ALL' ? 'ALL' : statusOption.split('_')[0]}
                  </button>
                ))}
              </div>
            </div>

            {/* Connector Type */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-dark-400">Connector Type</label>
              <select
                value={connectorFilter}
                onChange={(e) => setConnectorFilter(e.target.value)}
                className="w-full bg-dark-950 border border-dark-800 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-brand-500"
              >
                <option value="ALL">All Connectors</option>
                <option value="CCS2">CCS2 (Standard DC Fast)</option>
                <option value="TYPE2">Type 2 (Standard AC)</option>
                <option value="15A AC Socket">15A AC Socket (2W/3W)</option>
                <option value="GB/T">GB/T (DC Fast Charging)</option>
              </select>
            </div>

            {/* Speed / Power Filter */}
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between items-center text-xs">
                <span className="font-semibold uppercase tracking-wider text-dark-400">Min Charging Speed</span>
                <span className="font-mono text-brand-400 font-semibold">{speedFilter === 0 ? 'All speeds' : `${speedFilter} kW+`}</span>
              </div>
              <input
                type="range"
                min="0"
                max="350"
                step="50"
                value={speedFilter}
                onChange={(e) => setSpeedFilter(Number(e.target.value))}
                className="w-full h-1.5 bg-dark-800 rounded-lg appearance-none cursor-pointer accent-brand-500"
              />
              <div className="flex justify-between text-[10px] text-dark-500 font-mono">
                <span>0 kW</span>
                <span>150 kW</span>
                <span>350 kW</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Station List */}
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3 scrollbar">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center h-full gap-3 text-dark-400">
            <RefreshCw className="w-8 h-8 animate-spin text-brand-500" />
            <span className="text-sm font-medium">Scanning charging networks...</span>
          </div>
        ) : stations.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center p-6">
            <MapPin className="w-12 h-12 text-dark-700 mb-3" />
            <h3 className="text-sm font-bold text-white mb-1">No stations found</h3>
            <p className="text-xs text-dark-400 leading-relaxed">
              Try adjusting your map region, search query, or connector filters.
            </p>
          </div>
        ) : (
          stations.map((station) => {
            const stationId = (station as Station).id;
            const selectedStationId = (selectedStation as Station | null)?.id ?? null;
            const isSelected = selectedStationId === stationId;

            return (
              <div
                key={stationId}
                onClick={() => onSelectStation(station)}
                className={`p-4 rounded-2xl cursor-pointer transition-all duration-200 border ${
                  isSelected
                    ? 'bg-brand-950/20 border-brand-500/60 shadow-lg shadow-brand-500/5'
                    : 'bg-dark-950/40 border-dark-800/80 hover:bg-dark-900/30 hover:border-dark-700'
                }`}
              >
                <div className="flex justify-between items-start gap-2 mb-2">
                  <h3 className="font-bold text-sm text-white tracking-wide leading-snug line-clamp-1">
                    {station.name}
                  </h3>
                  <span className={`px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider rounded-md shrink-0 ${getStatusColor(station.status)}`}>
                    {station.status}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2 mb-2.5">
                  {station.network && (
                    <span className={`px-2 py-0.5 rounded-[6px] text-[9px] font-bold border ${getNetworkMetadata(station.network).color}`}>
                      {getNetworkMetadata(station.network).shortName}
                    </span>
                  )}
                  {station.rating && (
                    <span className="text-[10px] text-amber-400 font-bold flex items-center gap-0.5">
                      ★ {station.rating.toFixed(1)}
                    </span>
                  )}
                  {station.charging_speed_kw && (
                    <span className="text-[10px] text-electric-300 font-bold font-mono">
                      ⚡ {station.charging_speed_kw} kW
                    </span>
                  )}
                  {station.price_per_kwh && (
                    <span className="text-[10px] text-foreground-soft font-semibold font-mono">
                      ₹{station.price_per_kwh}/kWh
                    </span>
                  )}
                </div>

                <p className="text-xs text-dark-400 line-clamp-1 mb-3 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 shrink-0 text-dark-500" />
                  {station.address}, {station.city}
                </p>

                <div className="flex items-center justify-between text-[11px] text-dark-400 border-t border-t-dark-950 pt-2.5 font-medium">
                  <span className="flex items-center gap-1">
                    <Zap className="w-3.5 h-3.5 text-brand-500" />
                    {station.access_hours || '24/7 Access'}
                  </span>

                  {station.distance_meters !== null && (
                    <span className="font-mono text-dark-300 font-bold flex items-center gap-1 bg-dark-950 px-2 py-0.5 rounded-lg border border-dark-800">
                      {formatDistance(station.distance_meters)}
                    </span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
