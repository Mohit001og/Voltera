/**
 * Community — Voltera
 * Route: /community
 * Stitch source: "Community — Voltera" (eb81bc377c374d439fda6daf5a3b6426)
 *
 * Apartment/society EV charging coordination:
 * slot booking, grid load, community billing.
 */

import * as React from 'react';
import {
  Building2, Zap, Clock, Users, CheckCircle2, AlertTriangle,
  Plus, ChevronRight, Calendar, BarChart3,
} from 'lucide-react';

interface Slot {
  id: string;
  bay: string;
  time: string;
  status: 'available' | 'booked' | 'mine' | 'charging';
  user?: string;
}

interface Post {
  id: string;
  author: string;
  initials: string;
  time: string;
  body: string;
  likes: number;
  replies: number;
  liked: boolean;
}

type IconComponent = React.ComponentType<{ className?: string; style?: React.CSSProperties }>;

const SLOTS: Slot[] = [
  { id: 'sl1', bay: 'Bay A-1', time: '6:00 PM – 8:00 PM', status: 'mine',      user: 'You' },
  { id: 'sl2', bay: 'Bay A-2', time: '6:00 PM – 8:00 PM', status: 'booked',    user: 'Ravi K.' },
  { id: 'sl3', bay: 'Bay A-3', time: '6:00 PM – 8:00 PM', status: 'available' },
  { id: 'sl4', bay: 'Bay B-1', time: '6:00 PM – 8:00 PM', status: 'charging',  user: 'Priya S.' },
  { id: 'sl5', bay: 'Bay B-2', time: '6:00 PM – 8:00 PM', status: 'available' },
  { id: 'sl6', bay: 'Bay B-3', time: '8:00 PM – 10:00 PM', status: 'available' },
];

const POSTS: Post[] = [
  { id: 'p1', author: 'Arjun Mehta', initials: 'AM', time: '2h ago',  body: 'Grid load was unusually high last night at 10 PM. Anyone know why Bay B-1 was pulling 22 kW? CC @admin', likes: 5,  replies: 3, liked: false },
  { id: 'p2', author: 'Priya Sharma',initials: 'PS', time: '5h ago',  body: 'Reminder: the 8–10 PM slot is now extended to 11 PM on weekdays. Update your bookings accordingly!', likes: 12, replies: 1, liked: true  },
  { id: 'p3', author: 'Kiran Nair',  initials: 'KN', time: 'Yesterday', body: 'Monthly bill came in — ₹340 average per vehicle. Much better than expected with the smart charging schedule.', likes: 8,  replies: 2, liked: false },
];

const slotColor: Record<Slot['status'], { bg: string; border: string; label: string; labelColor: string; icon: IconComponent }> = {
  available: { bg: 'rgba(255,255,255,0.04)',  border: 'rgba(255,255,255,0.10)',  label: 'Available',  labelColor: 'var(--ev-text-muted)', icon: CheckCircle2 },
  booked:    { bg: 'rgba(255,255,255,0.04)',  border: 'rgba(132,148,149,0.30)',  label: 'Booked',     labelColor: 'var(--ev-text-muted)', icon: Clock },
  mine:      { bg: 'rgba(0,240,255,0.08)',    border: 'rgba(0,240,255,0.25)',    label: 'Your Slot',  labelColor: 'var(--ev-primary)',    icon: CheckCircle2 },
  charging:  { bg: 'rgba(195,244,0,0.07)',    border: 'rgba(195,244,0,0.25)',    label: 'Charging',   labelColor: 'var(--ev-lime)',       icon: Zap },
};

export default function Community() {
  const [posts, setPosts] = React.useState(POSTS);
  const [activeTab, setActiveTab] = React.useState<'slots' | 'feed' | 'billing'>('slots');

  const toggleLike = (id: string) =>
    setPosts(p => p.map(x => x.id === id ? { ...x, liked: !x.liked, likes: x.liked ? x.likes - 1 : x.likes + 1 } : x));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <p className="ev-label-caps text-[11px] mb-1" style={{ color: 'var(--ev-primary)' }}>Society Grid</p>
          <h1 className="font-inter font-bold text-3xl" style={{ letterSpacing: '-0.02em', color: 'var(--ev-text)' }}>
            Community Charging
          </h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--ev-text-muted)' }}>Prestige Shantiniketan · 6 bays</p>
        </div>
        <button className="ev-btn-primary flex items-center gap-2 px-4 py-2.5 text-sm">
          <Plus className="h-4 w-4" /> Book Slot
        </button>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Available Bays', value: `${SLOTS.filter(s => s.status === 'available').length}`, color: 'var(--ev-lime)' },
          { label: 'Active Charging', value: `${SLOTS.filter(s => s.status === 'charging').length}`, color: 'var(--ev-primary)' },
          { label: 'Residents',       value: '42',       color: 'var(--ev-text)' },
          { label: 'Grid Load (kW)',  value: '34.5',     color: 'var(--ev-lime)' },
        ].map(({ label, value, color }) => (
          <div key={label} className="ev-glass p-4 text-center">
            <p className="ev-data-mono text-xl font-bold" style={{ color }}>{value}</p>
            <p className="ev-label-caps text-[10px] mt-1" style={{ color: 'var(--ev-text-muted)' }}>{label}</p>
          </div>
        ))}
      </div>

      {/* Tab bar */}
      <div
        className="inline-flex rounded-xl p-1 gap-1"
        style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
      >
        {([
          { id: 'slots', label: 'Slot Booking', icon: Calendar },
          { id: 'feed',  label: 'Community Feed', icon: Users },
          { id: 'billing', label: 'Billing', icon: BarChart3 },
        ] as const).map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all"
            style={
              activeTab === id
                ? { background: 'rgba(0,240,255,0.12)', color: 'var(--ev-primary)', border: '1px solid rgba(0,240,255,0.20)' }
                : { color: 'var(--ev-text-muted)', border: '1px solid transparent' }
            }
          >
            <Icon className="h-4 w-4" />
            <span className="hidden sm:inline">{label}</span>
          </button>
        ))}
      </div>

      {/* Slot Booking */}
      {activeTab === 'slots' && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {SLOTS.map(slot => {
            const cfg = slotColor[slot.status];
            const Icon = cfg.icon;
            return (
              <div
                key={slot.id}
                className="rounded-2xl p-4 flex flex-col gap-3 transition-all"
                style={{ background: cfg.bg, border: `1px solid ${cfg.border}` }}
              >
                <div className="flex items-center justify-between">
                  <p className="font-inter font-semibold text-sm" style={{ color: 'var(--ev-text)' }}>{slot.bay}</p>
                  <span
                    className="ev-label-caps text-[10px] px-2 py-0.5 rounded-full flex items-center gap-1"
                    style={{ color: cfg.labelColor, background: 'rgba(255,255,255,0.05)' }}
                  >
                    <Icon className="h-2.5 w-2.5" />
                    {cfg.label}
                  </span>
                </div>
                <div>
                  <p className="text-xs" style={{ color: 'var(--ev-text-muted)' }}>{slot.time}</p>
                  {slot.user && (
                    <p className="text-xs mt-0.5 font-semibold" style={{ color: cfg.labelColor }}>→ {slot.user}</p>
                  )}
                </div>
                {slot.status === 'available' && (
                  <button
                    className="ev-btn-primary w-full py-2 text-xs"
                  >
                    Book This Slot
                  </button>
                )}
                {slot.status === 'mine' && (
                  <button
                    className="w-full py-2 rounded-lg text-xs font-semibold transition-colors"
                    style={{ background: 'rgba(255,180,171,0.10)', color: 'var(--ev-error)', border: '1px solid rgba(255,180,171,0.18)' }}
                  >
                    Cancel Booking
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Community Feed */}
      {activeTab === 'feed' && (
        <div className="space-y-4">
          {posts.map(post => (
            <div key={post.id} className="ev-glass p-5">
              <div className="flex items-start gap-3">
                <div
                  className="h-9 w-9 flex items-center justify-center rounded-full flex-shrink-0 text-xs font-bold"
                  style={{ background: 'rgba(0,240,255,0.12)', border: '1px solid rgba(0,240,255,0.20)', color: 'var(--ev-primary)' }}
                >
                  {post.initials}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold" style={{ color: 'var(--ev-text)' }}>{post.author}</p>
                    <span className="ev-label-caps text-[9px]" style={{ color: 'var(--ev-outline)' }}>{post.time}</span>
                  </div>
                  <p className="text-sm mt-1.5 leading-6" style={{ color: 'var(--ev-text-muted)' }}>{post.body}</p>
                  <div className="flex items-center gap-4 mt-3">
                    <button
                      onClick={() => toggleLike(post.id)}
                      className="flex items-center gap-1.5 text-xs font-semibold transition-colors"
                      style={{ color: post.liked ? 'var(--ev-primary)' : 'var(--ev-text-muted)' }}
                    >
                      <Zap className="h-3.5 w-3.5" /> {post.likes}
                    </button>
                    <button className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--ev-text-muted)' }}>
                      <Users className="h-3.5 w-3.5" /> {post.replies} replies
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}

          <button className="w-full ev-btn-ghost py-3 text-sm flex items-center justify-center gap-2">
            <Plus className="h-4 w-4" /> New Post
          </button>
        </div>
      )}

      {/* Billing */}
      {activeTab === 'billing' && (
        <div className="space-y-4">
          {/* Monthly summary */}
          <div className="ev-glass p-6" style={{ borderColor: 'rgba(195,244,0,0.20)' }}>
            <p className="ev-label-caps text-[11px] mb-1" style={{ color: 'var(--ev-text-muted)' }}>Your Bill — July 2026</p>
            <p className="font-inter font-bold text-4xl" style={{ letterSpacing: '-0.04em', color: 'var(--ev-text)' }}>₹340</p>
            <p className="text-sm mt-1" style={{ color: 'var(--ev-text-muted)' }}>28.3 kWh · 12 sessions · ₹12/kWh avg</p>
            <button className="ev-btn-primary mt-4 px-5 py-2.5 text-sm flex items-center gap-2">
              Pay Now <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {/* Grid load chart */}
          <div className="ev-glass p-5">
            <p className="ev-label-caps text-[11px] mb-4" style={{ color: 'var(--ev-text-muted)' }}>Society Grid Load — Today (kW)</p>
            <div className="flex items-end gap-1.5" style={{ height: 80 }}>
              {[12, 8, 5, 22, 34, 30, 28, 15, 10, 18, 24, 34].map((v, i) => (
                <div key={i} className="flex-1 rounded-sm ev-battery-active" style={{ height: `${(v / 35) * 100}%`, opacity: 0.85 }} />
              ))}
            </div>
            <div className="flex justify-between mt-2">
              <span className="ev-label-caps text-[9px]" style={{ color: 'var(--ev-outline)' }}>6 AM</span>
              <span className="ev-label-caps text-[9px]" style={{ color: 'var(--ev-outline)' }}>6 PM</span>
            </div>
          </div>

          {/* Per-resident breakdown */}
          <div className="ev-glass overflow-hidden">
            <div className="px-5 py-3.5" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
              <p className="ev-label-caps text-[11px]" style={{ color: 'var(--ev-text-muted)' }}>Resident Breakdown</p>
            </div>
            {[
              { name: 'Arjun Mehta', flat: 'A-204', kWh: 28.3, cost: 340 },
              { name: 'Priya Sharma',flat: 'B-102', kWh: 41.2, cost: 494 },
              { name: 'Ravi Kumar', flat: 'A-301', kWh: 19.8, cost: 238 },
              { name: 'Kiran Nair', flat: 'C-405', kWh: 35.1, cost: 421 },
            ].map((r, idx, arr) => (
              <div
                key={r.name}
                className="flex items-center gap-4 px-5 py-3.5"
                style={{ borderBottom: idx < arr.length - 1 ? '1px solid rgba(255,255,255,0.04)' : undefined }}
              >
                <div
                  className="h-8 w-8 flex items-center justify-center rounded-full text-xs font-bold flex-shrink-0"
                  style={{ background: 'rgba(0,240,255,0.10)', color: 'var(--ev-primary)' }}
                >
                  {r.name.split(' ').map(w => w[0]).join('')}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold" style={{ color: 'var(--ev-text)' }}>{r.name}</p>
                  <p className="text-xs" style={{ color: 'var(--ev-text-muted)' }}>Flat {r.flat} · {r.kWh} kWh</p>
                </div>
                <p className="ev-data-mono text-sm font-bold" style={{ color: 'var(--ev-lime)' }}>₹{r.cost}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
