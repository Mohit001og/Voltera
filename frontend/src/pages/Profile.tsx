/**
 * Profile — Voltera
 * Route: /profile
 * Stitch source: "Profile — Voltera" (e92314aa73034a49893472dda018c1a0)
 *
 * Merges premium Voltera Profile UI with dynamic backend integrations.
 */

import * as React from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useVehicles } from '@/hooks/useVehicles';
import {
  User, Mail, ShieldCheck, Car, Zap, ChevronRight,
  Edit2, Camera, Badge as BadgeIcon, Loader2
} from 'lucide-react';

export default function Profile() {
  const { user } = useAuth();
  const { data: dbVehicles = [], isLoading: isVehiclesLoading } = useVehicles();

  const displayName = user
    ? [user.first_name, user.last_name].filter(Boolean).join(' ') || user.email.split('@')[0]
    : 'Voltera User';
  const initials = user
    ? ([user.first_name?.[0], user.last_name?.[0]].filter(Boolean).join('').toUpperCase() || user.email[0].toUpperCase())
    : 'V';

  const stats = [
    { label: 'Trips',          value: '142' },
    { label: 'kWh Charged',    value: '2.4k' },
    { label: 'km Driven',      value: '18.2k' },
    { label: 'CO₂ Saved (kg)', value: '1.2k' },
  ];

  const sections = [
    {
      title: 'Account',
      items: [
        { icon: User,  label: 'Personal Information', sub: 'Name, date of birth, gender' },
        { icon: Mail,  label: 'Contact Details',      sub: user?.email ?? 'Not set' },
        { icon: ShieldCheck, label: 'Security',       sub: 'Password, 2FA, sessions' },
      ],
    },
    {
      title: 'EV & Charging',
      items: [
        {
          icon: Car,
          label: 'My Vehicles',
          sub: isVehiclesLoading
            ? 'Loading sync...'
            : `${dbVehicles.length} ${dbVehicles.length === 1 ? 'vehicle' : 'vehicles'} registered`
        },
        { icon: Zap,  label: 'Charging Preferences', sub: 'Default connector, max rate' },
        { icon: BadgeIcon, label: 'Membership',  sub: 'Voltera Premium — Active' },
      ],
    },
  ];

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Page header */}
      <div>
        <p className="ev-label-caps text-[11px] mb-1" style={{ color: 'var(--ev-primary)' }}>Your Account</p>
        <h1 className="font-inter font-bold text-3xl" style={{ letterSpacing: '-0.02em', color: 'var(--ev-text)' }}>
          Profile
        </h1>
      </div>

      {/* Hero card */}
      <div
        className="ev-glass p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center gap-6"
        style={{ borderColor: 'rgba(0,240,255,0.18)' }}
      >
        {/* Avatar */}
        <div className="relative flex-shrink-0">
          <div
            className="h-20 w-20 flex items-center justify-center rounded-2xl text-2xl font-bold"
            style={{
              background: 'rgba(0,240,255,0.12)',
              border: '2px solid rgba(0,240,255,0.30)',
              color: 'var(--ev-primary)',
              boxShadow: '0 0 24px rgba(0,240,255,0.15)',
            }}
          >
            {initials}
          </div>
          <button
            className="absolute -bottom-1.5 -right-1.5 flex h-7 w-7 items-center justify-center rounded-full"
            style={{ background: 'var(--ev-surface-high)', border: '1px solid rgba(255,255,255,0.14)' }}
            aria-label="Change avatar"
          >
            <Camera className="h-3.5 w-3.5" style={{ color: 'var(--ev-text-muted)' }} />
          </button>
        </div>

        <div className="flex-1">
          <div className="flex items-center gap-3 flex-wrap">
            <h2 className="font-inter font-semibold text-xl" style={{ color: 'var(--ev-text)' }}>{displayName}</h2>
            {user?.is_verified && (
              <span
                className="ev-label-caps text-[10px] px-2.5 py-1 rounded-full flex items-center gap-1"
                style={{ background: 'rgba(0,240,255,0.10)', color: 'var(--ev-primary)', border: '1px solid rgba(0,240,255,0.20)' }}
              >
                <ShieldCheck className="h-3 w-3" /> Verified
              </span>
            )}
          </div>
          <p className="mt-1 text-sm" style={{ color: 'var(--ev-text-muted)' }}>{user?.email}</p>
          <p className="mt-0.5 ev-label-caps text-[10px]" style={{ color: 'var(--ev-lime)' }}>
            {user?.role?.toLowerCase() ?? 'driver'} · Premium member
          </p>
        </div>

        <button className="ev-btn-ghost flex items-center gap-2 px-4 py-2 text-sm self-start sm:self-center">
          <Edit2 className="h-4 w-4" /> Edit profile
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {stats.map(({ label, value }) => (
          <div key={label} className="ev-glass p-4 text-center">
            <p className="ev-data-mono text-2xl font-bold" style={{ color: 'var(--ev-primary)' }}>{value}</p>
            <p className="ev-label-caps text-[10px] mt-1" style={{ color: 'var(--ev-text-muted)' }}>{label}</p>
          </div>
        ))}
      </div>

      {/* Sections */}
      {sections.map(section => (
        <div key={section.title} className="ev-glass overflow-hidden">
          <div
            className="px-5 py-3.5"
            style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}
          >
            <p className="ev-label-caps text-[11px]" style={{ color: 'var(--ev-text-muted)' }}>{section.title}</p>
          </div>
          {section.items.map(({ icon: Icon, label, sub }, idx) => (
            <button
              key={label}
              className="w-full flex items-center gap-4 px-5 py-4 text-left transition-colors hover:bg-white/4"
              style={{ borderBottom: idx < section.items.length - 1 ? '1px solid rgba(255,255,255,0.05)' : undefined }}
            >
              <div
                className="flex h-9 w-9 items-center justify-center rounded-xl flex-shrink-0"
                style={{ background: 'rgba(0,240,255,0.08)', border: '1px solid rgba(0,240,255,0.14)' }}
              >
                <Icon className="h-4 w-4" style={{ color: 'var(--ev-primary)' }} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold" style={{ color: 'var(--ev-text)' }}>{label}</p>
                <p className="text-xs truncate" style={{ color: 'var(--ev-text-muted)' }}>{sub}</p>
              </div>
              <ChevronRight className="h-4 w-4 flex-shrink-0" style={{ color: 'var(--ev-text-muted)' }} />
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}
