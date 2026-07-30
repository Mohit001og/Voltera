/**
 * AppLayout — Shared layout for all authenticated /pages routes.
 *
 * Provides:
 *  - Top header with logo, live badge, theme toggle, user avatar + logout
 *  - Left sidebar navigation (desktop)
 *  - Bottom mobile tab bar
 *  - Main content area slot
 *
 * Used by all src/pages/* components via React Router's <Outlet />.
 */

import * as React from 'react';
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutGrid,
  CarFront,
  User,
  Bell,
  Settings,
  Zap,
  Wallet,
  Route,
  Building2,
  LogOut,
  Sun,
  Moon,
  ShieldCheck,
  History,
  BatteryCharging,
  MapPin,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';

const navItems = [
  { label: 'Dashboard',        icon: LayoutGrid,      to: '/dashboard', navId: 'nav-overview' },
  { label: 'Explore Map',      icon: MapPin,          to: '/explore', navId: 'nav-explore' },
  { label: 'My Garage',        icon: CarFront,        to: '/garage', navId: 'nav-garage' },
  { label: 'Trip History',     icon: Route,           to: '/trips', navId: 'nav-trips' },
  { label: 'Charging History', icon: History,         to: '/charging-history' },
  { label: 'Charging Session', icon: BatteryCharging, to: '/charging-session' },
  { label: 'Wallet',           icon: Wallet,          to: '/wallet' },
  { label: 'Community',        icon: Building2,       to: '/community', navId: 'nav-community' },
  { label: 'Notifications',    icon: Bell,            to: '/notifications' },
  { label: 'Profile',          icon: User,            to: '/profile', navId: 'nav-profile' },
  { label: 'Settings',         icon: Settings,        to: '/settings' },
];


const mobileItems = navItems.slice(0, 5); // show first 5 in mobile bar

export default function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [theme, setTheme] = React.useState<'dark' | 'light'>('dark');

  React.useEffect(() => {
    document.body.classList.toggle('theme-light', theme === 'light');
  }, [theme]);

  const displayName = user
    ? [user.first_name, user.last_name].filter(Boolean).join(' ') || user.email.split('@')[0]
    : 'Guest';

  const initials = user
    ? ([user.first_name?.[0], user.last_name?.[0]].filter(Boolean).join('').toUpperCase() || user.email[0].toUpperCase())
    : '?';

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex min-h-screen flex-col bg-ev-surface text-ev-text">
      {/* Ambient aurora background */}
      <div
        className="pointer-events-none fixed inset-0"
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(circle at 15% 15%, rgba(33,212,253,0.07), transparent 45%),' +
            'radial-gradient(circle at 85% 85%, rgba(245,158,11,0.05), transparent 45%),' +
            'radial-gradient(circle at 50% 0%, rgba(127,196,252,0.04), transparent 38%)',
        }}
      />
      <div className="pointer-events-none fixed inset-0 surface-grid opacity-[0.10]" aria-hidden="true" />

      {/* ── Top Header ──────────────────────────────────────────────────────── */}
      <header
        className="sticky top-0 z-[1010] shrink-0"
          style={{
            background: 'rgba(10, 15, 24, 0.82)',
            backdropFilter: 'blur(24px)',
            WebkitBackdropFilter: 'blur(24px)',
            borderBottom: '1px solid rgba(255,255,255,0.08)',
          }}
      >
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          {/* Logo */}
          <button
            onClick={() => navigate('/dashboard')}
            className="flex items-center gap-3 focus-visible:outline-none"
            aria-label="Go to dashboard"
          >
            <div
              className="flex h-9 w-9 items-center justify-center rounded-xl"
              style={{ background: 'linear-gradient(135deg, var(--ev-primary), #3ba4f9)', boxShadow: '0 0 16px rgba(33,212,253,0.28)' }}
            >
              <Zap className="h-4 w-4" style={{ color: 'var(--ev-on-primary)' }} />
            </div>
            <div>
              <p className="text-sm font-bold tracking-[0.08em] uppercase text-white font-inter">Voltera</p>
              <p className="text-[9px] uppercase font-semibold tracking-[0.15em] ev-label-caps" style={{ color: 'var(--ev-primary)', opacity: 0.8 }}>
                EV Platform
              </p>
            </div>
          </button>

          {/* Right controls */}
          <div className="flex items-center gap-2">
            {/* Live badge */}
            <div
              className="hidden items-center gap-2 rounded-full px-3 py-1 text-[10px] sm:flex"
              style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
            >
              <span className="h-1.5 w-1.5 animate-pulse rounded-full" style={{ background: 'var(--ev-primary)' }} />
              <span className="ev-label-caps" style={{ color: 'var(--ev-text-muted)' }}>Live</span>
            </div>

            {/* Theme toggle */}
            <button
              onClick={() => setTheme(t => t === 'dark' ? 'light' : 'dark')}
              className="flex h-9 w-9 items-center justify-center rounded-xl transition-colors hover:bg-white/8"
              style={{ color: 'var(--ev-text-muted)' }}
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {/* Notifications bell */}
            <button
              onClick={() => navigate('/notifications')}
              className="flex h-9 w-9 items-center justify-center rounded-xl transition-colors hover:bg-white/8"
              style={{ color: 'var(--ev-text-muted)' }}
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4" />
            </button>

            {/* User avatar + logout */}
            {user && (
              <div className="flex items-center gap-2 pl-2" style={{ borderLeft: '1px solid rgba(255,255,255,0.08)' }}>
                <div
                  className="hidden sm:flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold"
                  style={{
                    background: 'rgba(0,240,255,0.12)',
                    border: '1px solid rgba(0,240,255,0.25)',
                    color: 'var(--ev-primary)',
                  }}
                >
                  {initials}
                </div>
                <div className="hidden md:flex flex-col">
                  <span className="text-xs font-semibold" style={{ color: 'var(--ev-text)' }}>{displayName}</span>
                  {user.is_verified && (
                    <span className="flex items-center gap-1 text-[10px]" style={{ color: '#4ade80' }}>
                      <ShieldCheck className="h-2.5 w-2.5" />Verified
                    </span>
                  )}
                </div>
                <button
                  id="logout-button"
                  onClick={handleLogout}
                  className="flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold transition-colors hover:bg-red-500/10"
                  style={{ color: 'var(--ev-text-muted)' }}
                  title="Sign out"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Sign out</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* ── Body: Sidebar + Content ─────────────────────────────────────────── */}
      <div className="mx-auto flex w-full max-w-[1440px] flex-1 gap-6 px-4 py-6 lg:px-8">

        {/* Left sidebar */}
        <aside
          className="hidden w-60 shrink-0 lg:block lg:flex flex-col gap-1 rounded-2xl p-3 self-start sticky top-[88px]"
          style={{
            background: 'rgba(26,28,30,0.55)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            border: '1px solid rgba(255,255,255,0.08)',
          }}
        >
          <nav aria-label="Main navigation">
            {navItems.map(({ label, icon: Icon, to, navId }) => (
              <NavLink
                key={to}
                to={to}
                id={navId}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all',
                    isActive
                      ? 'text-ev-primary bg-[linear-gradient(135deg,rgba(33,212,253,0.14),rgba(59,164,249,0.08))] border border-white/10 shadow-[0_0_0_1px_rgba(33,212,253,0.08)]'
                      : 'text-ev-text-muted hover:text-ev-text hover:bg-white/6 border border-transparent'
                  )
                }
                style={({ isActive }) => ({
                  color: isActive ? 'var(--ev-primary)' : 'var(--ev-text-muted)',
                  background: isActive ? 'linear-gradient(135deg, rgba(33,212,253,0.12), rgba(127,196,252,0.06))' : undefined,
                  borderColor: isActive ? 'rgba(33,212,253,0.18)' : 'transparent',
                })}
                aria-label={label}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>

          {/* User card in sidebar */}
          {user && (
            <div
              className="mt-4 rounded-xl p-3"
              style={{
                background: 'linear-gradient(135deg, rgba(33,212,253,0.05), rgba(245,158,11,0.03))',
                border: '1px solid rgba(33,212,253,0.12)',
              }}
            >
              <div className="flex items-center gap-2.5">
                <div
                  className="h-8 w-8 flex items-center justify-center rounded-full text-xs font-bold shrink-0"
                    style={{ background: 'rgba(33,212,253,0.15)', border: '1px solid rgba(33,212,253,0.25)', color: 'var(--ev-primary)' }}
                >
                  {initials}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold truncate" style={{ color: 'var(--ev-text)' }}>{displayName}</p>
                  <p className="text-[10px] truncate" style={{ color: 'var(--ev-text-muted)' }}>{user.email}</p>
                </div>
              </div>
            </div>
          )}
        </aside>

        {/* Main content */}
        <main className="flex-1 min-w-0 pb-[env(safe-area-inset-bottom)]">
          <React.Suspense
            fallback={
              <div className="flex items-center justify-center py-24">
                <div className="flex flex-col items-center gap-3">
                  <div
                    className="h-8 w-8 animate-spin rounded-full"
                    style={{ border: '2px solid rgba(33,212,253,0.2)', borderTopColor: 'var(--ev-primary)' }}
                  />
                  <p className="ev-label-caps text-[10px]" style={{ color: 'var(--ev-text-muted)' }}>Loading</p>
                </div>
              </div>
            }
          >
            <Outlet />
          </React.Suspense>
        </main>
      </div>

      {/* ── Mobile bottom nav ────────────────────────────────────────────────── */}
      <nav
        className="sticky bottom-0 z-[1010] shrink-0 lg:hidden pb-[env(safe-area-inset-bottom)]"
        style={{
          background: 'rgba(19,19,20,0.92)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          borderTop: '1px solid rgba(255,255,255,0.08)',
        }}
        aria-label="Mobile navigation"
      >
        <div className="flex items-center justify-around px-2 py-2">
          {mobileItems.map(({ label, icon: Icon, to }) => {
            const isActive = location.pathname === to;
            return (
              <button
                key={to}
                type="button"
                onClick={() => navigate(to)}
                className="flex flex-col items-center gap-1 rounded-xl px-3 py-2 text-[10px] font-semibold transition-colors"
                style={{
                  color: isActive ? 'var(--ev-primary)' : 'var(--ev-text-muted)',
                }}
              >
                <Icon className="h-5 w-5" />
                <span>{label.split(' ')[0]}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
