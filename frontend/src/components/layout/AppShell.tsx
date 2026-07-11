import * as React from 'react';
import {
  Compass,
  LayoutGrid,
  Moon,
  Sun,
  CarFront,
  Route,
  Building2,
  Zap,
  LogOut,
  User,
  ShieldCheck,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import GlobalSearch from '@/components/GlobalSearch';
import { useAuth } from '@/hooks/useAuth';

interface AppShellProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  isLoading?: boolean;
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const navItems = [
  { label: 'Overview',          icon: LayoutGrid, tab: 'overview' },
  { label: 'Live Map',          icon: Compass,    tab: 'explore' },
  { label: 'My Garage',         icon: CarFront,   tab: 'garage' },
  { label: 'Highway Planner',   icon: Route,      tab: 'trips' },
  { label: 'Apartment Booking', icon: Building2,  tab: 'community' },
  { label: 'My Profile',        icon: User,       tab: 'profile' },
];

export function AppShell({
  children,
  title,
  subtitle,
  isLoading = false,
  activeTab,
  onTabChange,
}: AppShellProps) {
  const { user, logout } = useAuth();
  const [theme, setTheme] = React.useState<'dark' | 'light'>('dark');

  React.useEffect(() => {
    document.body.classList.toggle('theme-light', theme === 'light');
  }, [theme]);

  // Derived display values
  const displayName = user
    ? [user.first_name, user.last_name].filter(Boolean).join(' ') || user.email.split('@')[0]
    : 'Guest';

  const initials = user
    ? ([user.first_name?.[0], user.last_name?.[0]].filter(Boolean).join('').toUpperCase() || user.email[0].toUpperCase())
    : '?';

  const handleLogout = () => {
    logout();
    // App.tsx auth gate will detect isAuthenticated=false and show AuthPages
  };

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground transition-colors duration-250">
      {/* ── Top Header Bar ─────────────────────────────────────────────── */}
      <header className="sticky top-0 z-[1010] border-b border-white/10 bg-background/80 backdrop-blur-xl shrink-0">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-500 text-lg font-bold text-brand-950 shadow-lg shadow-brand-500/25">
              <Zap className="h-5 w-5 fill-brand-950 text-brand-950" />
            </div>
            <div>
              <p className="text-sm font-extrabold tracking-[0.05em] uppercase text-white font-display">Voltera</p>
              <p className="text-[10px] uppercase font-bold tracking-wider text-brand-400">Mobility Intelligence</p>
            </div>
          </div>

          {/* Right Header Controls */}
          <div className="flex items-center gap-2">
            {/* Live badge */}
            <div className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[10px] sm:flex">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand-500" />
              <span className="font-mono text-foreground-soft font-medium uppercase tracking-wider">Live</span>
            </div>

            {/* Global Search trigger */}
            <GlobalSearch
              onNavigate={onTabChange}
            />

            {/* Theme toggle */}
            <Button
              variant="ghost"
              size="sm"
              className="rounded-full p-2"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>

            {/* User avatar + name + logout */}
            {user && (
              <div className="flex items-center gap-2">
                {/* Avatar */}
                <div className="hidden sm:flex h-8 w-8 items-center justify-center rounded-full bg-brand-500/20 border border-brand-500/30 text-xs font-bold text-brand-300">
                  {initials}
                </div>

                {/* Name + verified */}
                <div className="hidden md:flex flex-col">
                  <span className="text-xs font-semibold text-foreground leading-none">{displayName}</span>
                  {user.is_verified && (
                    <span className="mt-0.5 flex items-center gap-1 text-[10px] text-emerald-400 font-medium">
                      <ShieldCheck className="h-3 w-3" />
                      Verified
                    </span>
                  )}
                </div>

                {/* Logout */}
                <Button
                  id="logout-button"
                  variant="ghost"
                  size="sm"
                  className="rounded-full gap-1.5 text-xs text-foreground-muted hover:text-red-400 hover:bg-red-500/10"
                  onClick={handleLogout}
                  title="Sign out"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Sign out</span>
                </Button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* ── Main Workspace ─────────────────────────────────────────────── */}
      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:px-8 overflow-hidden">
        {/* Left Sidebar */}
        <aside className="hidden w-64 shrink-0 rounded-[28px] border border-white/10 bg-background-elevated/70 p-4 lg:block">
          <nav className="space-y-1.5" aria-label="Main navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.tab;
              return (
                <button
                  key={item.tab}
                  id={`nav-${item.tab}`}
                  onClick={() => onTabChange(item.tab)}
                  className={cn(
                    'flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm font-semibold transition-all duration-150',
                    active
                      ? 'bg-brand-500/15 text-brand-300 border border-brand-500/20'
                      : 'text-foreground-muted hover:bg-white/6 hover:text-foreground border border-transparent',
                  )}
                  aria-current={active ? 'page' : undefined}
                >
                  <Icon className={cn('h-4.5 w-4.5 shrink-0', active ? 'text-brand-300' : 'text-foreground-soft')} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* User card in sidebar */}
          {user && (
            <Card className="mt-6 border-brand-500/20 bg-brand-500/5 p-4 rounded-2xl">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-500/20 border border-brand-500/30 text-sm font-bold text-brand-300 shrink-0">
                  {initials}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-foreground truncate">{displayName}</p>
                  <p className="text-[10px] text-foreground-muted truncate">{user.email}</p>
                  {user.is_verified && (
                    <p className="mt-0.5 flex items-center gap-1 text-[10px] text-emerald-400">
                      <ShieldCheck className="h-2.5 w-2.5" /> Verified account
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-3 flex items-center gap-2">
                <Badge variant="muted" className="text-[10px] bg-white/5 border-white/10 capitalize">
                  {user.role.toLowerCase()}
                </Badge>
                <Badge variant={user.is_active ? 'success' : 'muted'} className="text-[10px]">
                  {user.is_active ? 'Active' : 'Inactive'}
                </Badge>
              </div>

              <Button
                variant="ghost"
                size="sm"
                className="mt-3 w-full gap-2 text-xs text-foreground-muted hover:text-red-400 hover:bg-red-500/10 rounded-xl"
                onClick={handleLogout}
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign out
              </Button>
            </Card>
          )}

          {!user && (
            <Card className="mt-8 border-brand-500/20 bg-brand-500/5 p-4 rounded-2xl">
              <div className="flex items-center gap-2 mb-2">
                <User className="h-4 w-4 text-brand-300" />
                <p className="text-xs font-bold uppercase tracking-wider text-brand-300">Guest Mode</p>
              </div>
              <p className="text-xs leading-relaxed text-foreground-muted">
                Sign in to unlock your garage, trip history, and community features.
              </p>
            </Card>
          )}
        </aside>

        {/* Dynamic Tab Pane */}
        <main className="flex-1 min-w-0">
          <div className="mb-5 flex flex-col gap-3 rounded-[28px] border border-white/10 bg-background-elevated/70 p-5 shadow-[0_12px_40px_rgba(0,0,0,0.14)]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[10px] uppercase font-bold tracking-[0.24em] text-foreground-soft">
                  {title || 'OPERATING SYSTEM'}
                </p>
                <h1 className="text-xl font-bold tracking-[-0.02em] text-foreground sm:text-2xl">
                  {subtitle || 'Connected EV Command Center'}
                </h1>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="muted" className="bg-white/5 border border-white/10">Protected</Badge>
                <Badge variant="success">Online</Badge>
              </div>
            </div>
          </div>

          {isLoading ? (
            <div className="space-y-4 rounded-[28px] border border-white/10 bg-background-elevated/70 p-6">
              <div className="h-4 w-2/3 animate-pulse rounded-full bg-white/10" />
              <div className="h-4 w-1/2 animate-pulse rounded-full bg-white/10" />
              <div className="h-32 animate-pulse rounded-3xl bg-white/8" />
            </div>
          ) : (
            children
          )}
        </main>
      </div>

      {/* Bottom mobile navigation */}
      <nav
        className="sticky bottom-0 z-[1010] border-t border-white/10 bg-background/90 backdrop-blur-xl lg:hidden shrink-0"
        aria-label="Mobile navigation"
      >
        <div className="mx-auto flex max-w-7xl items-center justify-around px-2 py-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.tab;
            return (
              <button
                key={item.tab}
                onClick={() => onTabChange(item.tab)}
                className={cn(
                  'flex flex-col items-center gap-1.5 rounded-2xl px-2 py-2 text-[10px] font-semibold transition-all duration-150',
                  active ? 'text-brand-300' : 'text-foreground-soft hover:text-foreground',
                )}
                aria-current={active ? 'page' : undefined}
              >
                <Icon className="h-5 w-5" />
                <span>{item.label.split(' ')[0]}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
