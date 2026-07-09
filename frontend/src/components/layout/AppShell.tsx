import * as React from 'react';
import { Bell, Compass, LayoutGrid, Menu, Moon, Search, Settings, Sun, UserCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface AppShellProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  isLoading?: boolean;
  isAuthenticated?: boolean;
  currentPath?: string;
}

const navItems = [
  { label: 'Overview', icon: LayoutGrid, href: '/overview' },
  { label: 'Explore', icon: Compass, href: '/explore' },
  { label: 'Settings', icon: Settings, href: '/settings' },
];

export function AppShell({ children, title, subtitle, isLoading = false, isAuthenticated = true, currentPath = '/overview' }: AppShellProps) {
  const [, setMobileOpen] = React.useState(false);
  const [theme, setTheme] = React.useState<'dark' | 'light'>('dark');

  React.useEffect(() => {
    document.body.classList.toggle('theme-light', theme === 'light');
  }, [theme]);

  const renderMain = () => (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="sticky top-0 z-30 border-b border-white/10 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button className="rounded-2xl border border-white/10 bg-white/6 p-2.5 lg:hidden" onClick={() => setMobileOpen(true)}>
              <Menu className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-500 text-lg font-semibold text-brand-950">V</div>
              <div>
                <p className="text-sm font-semibold tracking-[-0.01em] text-foreground">Voltera</p>
                <p className="text-xs text-foreground-soft">Intelligence Platform</p>
              </div>
            </div>
          </div>

          <div className="hidden flex-1 items-center justify-end gap-3 lg:flex">
            <label className="relative block w-full max-w-md">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground-soft" />
              <Input placeholder="Search" className="pl-9" />
            </label>
            <Button variant="ghost" size="sm" className="rounded-full p-2">
              <Bell className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm" className="rounded-full p-2" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>
            <Button variant="secondary" size="sm" className="gap-2 rounded-full">
              <UserCircle2 className="h-4 w-4" />
              Profile
            </Button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:px-8">
        <aside className="hidden w-72 shrink-0 rounded-[28px] border border-white/10 bg-background-elevated/70 p-4 lg:block">
          <div className="space-y-2">
            {navItems.map(({ label, icon: Icon, href }) => {
              const active = currentPath === href;
              return (
                <button key={href} className={cn('flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-left text-sm transition', active ? 'bg-brand-500/15 text-brand-300' : 'text-foreground-muted hover:bg-white/6 hover:text-foreground')}>
                  <Icon className="h-4 w-4" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>

          <Card className="mt-6 border-brand-500/20 bg-brand-500/8 p-4">
            <p className="text-sm font-semibold text-foreground">Scalable by design</p>
            <p className="mt-2 text-sm text-foreground-muted">This shell is ready for new modules, routes, and product surfaces.</p>
          </Card>
        </aside>

        <main className="flex-1">
          <div className="mb-6 flex flex-col gap-3 rounded-[28px] border border-white/10 bg-background-elevated/70 p-6 shadow-[0_12px_40px_rgba(0,0,0,0.14)]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-[0.24em] text-foreground-soft">{title || 'Application shell'}</p>
                <h1 className="text-2xl font-semibold tracking-[-0.02em] text-foreground">{subtitle || 'Structured for future growth'}</h1>
              </div>
              <div className="flex items-center gap-2">
                <Badge>Protected</Badge>
                <Badge variant="success">Ready</Badge>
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

      <nav className="border-t border-white/10 bg-background/80 backdrop-blur-xl lg:hidden">
        <div className="mx-auto flex max-w-7xl items-center justify-around px-3 py-2">
          {navItems.map(({ label, icon: Icon, href }) => (
            <button key={href} className={cn('flex flex-col items-center gap-1 rounded-2xl px-3 py-2 text-[11px]', currentPath === href ? 'text-brand-300' : 'text-foreground-soft')}>
              <Icon className="h-4 w-4" />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </nav>
    </div>
  );

  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-6 py-20">
        <Card className="w-full max-w-md p-8 text-center">
          <p className="text-xs uppercase tracking-[0.24em] text-foreground-soft">Protected area</p>
          <h2 className="mt-3 text-2xl font-semibold tracking-[-0.02em] text-foreground">Authentication required</h2>
          <p className="mt-3 text-sm text-foreground-muted">This shell supports gated routes and future auth flows.</p>
        </Card>
      </div>
    );
  }

  return renderMain();
}
