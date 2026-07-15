/**
 * Settings — Voltera
 * Route: /settings
 * Stitch source: "Settings — Voltera" (3e32216fe30b4cb7bba05e5bdf8d9425)
 */

import * as React from 'react';
import {
  Bell, Moon, Shield, Wifi, Zap, Globe, ChevronRight,
  LogOut, Trash2, ToggleLeft, ToggleRight,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useNavigate } from 'react-router-dom';

type IconComponent = React.ComponentType<{ className?: string; style?: React.CSSProperties }>;

function Toggle({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  return (
    <button
      onClick={onToggle}
      aria-pressed={on}
      className="flex-shrink-0 rounded-full transition-colors"
      style={{
        width: 44,
        height: 24,
        background: on ? 'var(--ev-primary)' : 'rgba(255,255,255,0.12)',
        position: 'relative',
      }}
    >
      <span
        style={{
          position: 'absolute',
          top: 3,
          left: on ? 22 : 4,
          width: 18,
          height: 18,
          borderRadius: '50%',
          background: on ? 'var(--ev-on-primary)' : 'rgba(255,255,255,0.6)',
          transition: 'left 0.2s ease',
        }}
      />
    </button>
  );
}

function SettingsRow({
  icon: Icon, label, sub, toggle, value, onToggle, onClick, danger,
}: {
  icon: IconComponent;
  label: string;
  sub?: string;
  toggle?: boolean;
  value?: boolean;
  onToggle?: () => void;
  onClick?: () => void;
  danger?: boolean;
}) {
  const iconColor = danger ? 'var(--ev-error)' : 'var(--ev-primary)';
  const iconBg   = danger ? 'rgba(255,180,171,0.10)' : 'rgba(0,240,255,0.08)';
  const iconBorder = danger ? 'rgba(255,180,171,0.15)' : 'rgba(0,240,255,0.14)';

  return (
    <button
      onClick={toggle ? onToggle : onClick}
      className="w-full flex items-center gap-4 px-5 py-4 text-left transition-colors hover:bg-white/4"
      style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}
    >
      <div
        className="flex h-9 w-9 items-center justify-center rounded-xl flex-shrink-0"
        style={{ background: iconBg, border: `1px solid ${iconBorder}` }}
      >
        <Icon className="h-4 w-4" style={{ color: iconColor }} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold" style={{ color: danger ? 'var(--ev-error)' : 'var(--ev-text)' }}>{label}</p>
        {sub && <p className="text-xs mt-0.5" style={{ color: 'var(--ev-text-muted)' }}>{sub}</p>}
      </div>
      {toggle ? (
        <Toggle on={value ?? false} onToggle={onToggle!} />
      ) : (
        <ChevronRight className="h-4 w-4 flex-shrink-0" style={{ color: 'var(--ev-text-muted)' }} />
      )}
    </button>
  );
}

function SectionCard({
  title, children,
}: { title: string; children: React.ReactNode }) {
  return (
    <div className="ev-glass overflow-hidden">
      <div className="px-5 py-3.5" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <p className="ev-label-caps text-[11px]" style={{ color: 'var(--ev-text-muted)' }}>{title}</p>
      </div>
      {children}
    </div>
  );
}

export default function Settings() {
  const { logout } = useAuth();
  const navigate    = useNavigate();

  const [prefs, setPrefs] = React.useState({
    pushNotifs:      true,
    chargingAlerts:  true,
    darkMode:        true,
    autoConnect:     false,
    smartCharging:   true,
    locationServices:true,
    analytics:       false,
  });

  const toggle = (key: keyof typeof prefs) =>
    setPrefs(p => ({ ...p, [key]: !p[key] }));

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <div className="space-y-6 max-w-2xl">
      {/* Header */}
      <div>
        <p className="ev-label-caps text-[11px] mb-1" style={{ color: 'var(--ev-primary)' }}>Preferences</p>
        <h1 className="font-inter font-bold text-3xl" style={{ letterSpacing: '-0.02em', color: 'var(--ev-text)' }}>
          Settings
        </h1>
      </div>

      {/* Notifications */}
      <SectionCard title="Notifications">
        <SettingsRow icon={Bell}  label="Push Notifications"  sub="Charging complete, alerts"   toggle value={prefs.pushNotifs}      onToggle={() => toggle('pushNotifs')} />
        <SettingsRow icon={Zap}   label="Charging Alerts"     sub="Low battery, session status" toggle value={prefs.chargingAlerts}  onToggle={() => toggle('chargingAlerts')} />
      </SectionCard>

      {/* Appearance */}
      <SectionCard title="Appearance">
        <SettingsRow icon={Moon}  label="Dark Mode"           sub="Optimised for OLED displays" toggle value={prefs.darkMode}         onToggle={() => toggle('darkMode')} />
      </SectionCard>

      {/* Connectivity */}
      <SectionCard title="Connectivity">
        <SettingsRow icon={Wifi}  label="Auto-Connect Charger" sub="Connect when plugged in"   toggle value={prefs.autoConnect}     onToggle={() => toggle('autoConnect')} />
        <SettingsRow icon={Zap}   label="Smart Charging"       sub="Off-peak scheduling"       toggle value={prefs.smartCharging}   onToggle={() => toggle('smartCharging')} />
        <SettingsRow icon={Globe} label="Location Services"    sub="Required for nearby chargers" toggle value={prefs.locationServices} onToggle={() => toggle('locationServices')} />
      </SectionCard>

      {/* Privacy */}
      <SectionCard title="Privacy & Data">
        <SettingsRow icon={Shield}  label="Analytics Sharing"  sub="Anonymous usage data"   toggle value={prefs.analytics} onToggle={() => toggle('analytics')} />
        <SettingsRow icon={Shield}  label="Privacy Policy"     sub="View full policy"        onClick={() => {}} />
        <SettingsRow icon={Shield}  label="Data Export"        sub="Download your account data" onClick={() => {}} />
      </SectionCard>

      {/* Account actions */}
      <SectionCard title="Account">
        <SettingsRow
          icon={LogOut} label="Sign Out" sub="Sign out of this device"
          onClick={handleLogout}
        />
        <div style={{ borderBottom: 'none' }}>
          <SettingsRow
            icon={Trash2} label="Delete Account" sub="This action cannot be undone"
            onClick={() => {}} danger
          />
        </div>
      </SectionCard>

      {/* Version */}
      <p className="text-center ev-label-caps text-[10px]" style={{ color: 'var(--ev-outline)' }}>
        Voltera EV Platform · v1.0.0
      </p>
    </div>
  );
}
