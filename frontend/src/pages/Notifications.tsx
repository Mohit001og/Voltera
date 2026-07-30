/**
 * Notifications — Voltera
 * Route: /notifications
 * Stitch source: Notifications — Voltera
 */

import * as React from 'react';
import { Bell, Zap, BatteryCharging, MapPin, AlertTriangle, CheckCircle2, ChevronRight, X } from 'lucide-react';

type NotifType = 'charge' | 'alert' | 'info' | 'success';

type IconComponent = React.ComponentType<{ className?: string; style?: React.CSSProperties }>;

interface Notif {
  id: string;
  type: NotifType;
  title: string;
  body: string;
  time: string;
  read: boolean;
}

const INITIAL: Notif[] = [
  { id: 'n1', type: 'charge',  title: 'Charging Complete',       body: 'Tata Nexon EV reached 100%. Session cost ₹142.', time: '2m ago',  read: false },
  { id: 'n2', type: 'alert',   title: 'Battery Low',             body: 'Ather 450X battery at 12%. Find a charger soon.', time: '18m ago', read: false },
  { id: 'n3', type: 'info',    title: 'New Charger Nearby',      body: 'Tata Power EZ Charge added at Koramangala 5th Block.', time: '1h ago', read: false },
  { id: 'n4', type: 'success', title: 'Trip Completed',          body: 'Bengaluru → Mysuru — 148 km, avg 14.2 kWh/100km.', time: '3h ago', read: true },
  { id: 'n5', type: 'info',    title: 'Slot Booked',             body: 'Community slot at Prestige Shantiniketan confirmed for 8 PM.', time: '5h ago', read: true },
  { id: 'n6', type: 'charge',  title: 'Charging Started',        body: 'Nexon EV plugged in at Mantri Square DCFC.', time: 'Yesterday', read: true },
  { id: 'n7', type: 'alert',   title: 'Grid Outage Alert',       body: 'Ulsoor road chargers offline. Check Indiranagar hub.', time: 'Yesterday', read: true },
  { id: 'n8', type: 'success', title: 'Wallet Topped Up',        body: '₹500 added to Voltera wallet. Balance: ₹1,240.', time: '2 days ago', read: true },
];

const typeConfig: Record<NotifType, { icon: IconComponent; color: string; bg: string }> = {
  charge:  { icon: BatteryCharging, color: 'var(--ev-primary)', bg: 'rgba(0,240,255,0.10)' },
  alert:   { icon: AlertTriangle,   color: 'var(--ev-error)',   bg: 'rgba(255,180,171,0.10)' },
  info:    { icon: MapPin,          color: 'var(--ev-text-muted)', bg: 'rgba(255,255,255,0.06)' },
  success: { icon: CheckCircle2,    color: 'var(--ev-lime)',    bg: 'rgba(195,244,0,0.10)' },
};

export default function Notifications() {
  const [notifs, setNotifs] = React.useState(INITIAL);
  const [filter, setFilter] = React.useState<'all' | 'unread'>('all');

  const markAllRead = () => setNotifs(n => n.map(x => ({ ...x, read: true })));
  const dismiss = (id: string) => setNotifs(n => n.filter(x => x.id !== id));
  const markRead = (id: string) => setNotifs(n => n.map(x => x.id === id ? { ...x, read: true } : x));

  const unreadCount = notifs.filter(n => !n.read).length;
  const visible = filter === 'unread' ? notifs.filter(n => !n.read) : notifs;

  return (
    <div className="space-y-6 max-w-2xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <p className="ev-label-caps text-[11px] mb-1" style={{ color: 'var(--ev-primary)' }}>Activity</p>
          <h1 className="font-inter font-bold text-3xl flex items-center gap-3" style={{ letterSpacing: '-0.02em', color: 'var(--ev-text)' }}>
            Notifications
            {unreadCount > 0 && (
              <span
                className="ev-label-caps text-[10px] px-2.5 py-1 rounded-full"
                style={{ background: 'var(--ev-primary)', color: 'var(--ev-on-primary)' }}
              >
                {unreadCount} new
              </span>
            )}
          </h1>
        </div>
        {unreadCount > 0 && (
          <button
            onClick={markAllRead}
            className="text-sm font-semibold transition-colors"
            style={{ color: 'var(--ev-primary)' }}
          >
            Mark all read
          </button>
        )}
      </div>

      {/* Filter tabs */}
      <div
        className="inline-flex rounded-xl p-1 gap-1"
        style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
      >
        {(['all', 'unread'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className="px-4 py-1.5 rounded-lg text-sm font-semibold transition-all ev-label-caps text-[11px]"
            style={
              filter === tab
                ? { background: 'rgba(0,240,255,0.12)', color: 'var(--ev-primary)', border: '1px solid rgba(0,240,255,0.20)' }
                : { color: 'var(--ev-text-muted)', border: '1px solid transparent' }
            }
          >
            {tab === 'all' ? `All (${notifs.length})` : `Unread (${unreadCount})`}
          </button>
        ))}
      </div>

      {/* Notification list */}
      <div className="space-y-2">
        {visible.length === 0 && (
          <div className="ev-glass flex flex-col items-center justify-center py-16 gap-4">
            <Bell className="h-10 w-10 opacity-20" style={{ color: 'var(--ev-text-muted)' }} />
            <p className="text-sm" style={{ color: 'var(--ev-text-muted)' }}>No notifications here</p>
          </div>
        )}

        {visible.map(n => {
          const { icon: Icon, color, bg } = typeConfig[n.type];
          return (
            <div
              key={n.id}
              className="ev-glass flex items-start gap-4 p-4 transition-all cursor-pointer"
              style={!n.read ? { borderColor: 'rgba(0,240,255,0.15)', background: 'rgba(0,240,255,0.03)' } : undefined}
              onClick={() => markRead(n.id)}
            >
              <div
                className="flex h-10 w-10 items-center justify-center rounded-xl flex-shrink-0"
                style={{ background: bg }}
              >
                <Icon className="h-4.5 w-4.5" style={{ color }} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-sm font-semibold" style={{ color: 'var(--ev-text)' }}>{n.title}</p>
                  {!n.read && (
                    <span className="h-1.5 w-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ev-primary)' }} />
                  )}
                </div>
                <p className="text-xs mt-0.5 leading-5" style={{ color: 'var(--ev-text-muted)' }}>{n.body}</p>
                <p className="ev-label-caps text-[10px] mt-1.5" style={{ color: 'var(--ev-outline)' }}>{n.time}</p>
              </div>
              <button
                onClick={e => { e.stopPropagation(); dismiss(n.id); }}
                className="flex-shrink-0 rounded-lg p-1.5 transition-colors hover:bg-white/8"
                style={{ color: 'var(--ev-text-muted)' }}
                aria-label="Dismiss"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          );
        })}
      </div>

      {/* Bottom CTA */}
      {visible.length > 0 && (
        <div className="ev-glass p-4 flex items-center justify-between">
          <p className="text-sm" style={{ color: 'var(--ev-text-muted)' }}>
            Notification preferences
          </p>
          <button className="flex items-center gap-1.5 text-sm font-semibold" style={{ color: 'var(--ev-primary)' }}>
            Configure <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
