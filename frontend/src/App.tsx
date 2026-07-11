/**
 * App — Root application component
 *
 * Authentication flow:
 *  1. On mount, AuthProvider reads tokenStore → queries GET /users/me
 *  2. If session is valid: isAuthenticated=true → show dashboard
 *  3. If no token or refresh fails: isAuthenticated=false → show AuthPages
 *  4. After login: AuthProvider sets isAuthenticated=true → dashboard appears
 *  5. After logout: AuthProvider clears state → AuthPages re-appears
 *
 * The `launched` flag gates the LandingPage splash screen.
 * After launch, auth state determines what renders.
 */

import * as React from 'react';
import { QueryClientProvider } from '@tanstack/react-query';

import { queryClient } from '@/lib/api';
import { AuthProvider } from '@/hooks/useAuth';
import { useAuth } from '@/hooks/useAuth';

import { ErrorBoundary, AppShell } from '@/components/layout';
import { LandingPage } from '@/components/marketing/LandingPage';
import AuthPages from '@/features/auth/AuthPages';

import type { DashboardNavTarget } from '@/features/dashboard/ChargingDashboard';

const ChargingDashboard = React.lazy(() => import('@/features/dashboard/ChargingDashboard'));
const ExplorePage = React.lazy(() => import('@/features/explore/ExplorePage'));
const VehicleGarage = React.lazy(() => import('@/features/garage/VehicleGarage'));
const TripPlanner = React.lazy(() => import('@/features/trips/TripPlanner'));
const CommunityCharging = React.lazy(() => import('@/features/community/CommunityCharging'));
const ProfilePage = React.lazy(() => import('@/features/profile/ProfilePage'));

// ─── Tab metadata ──────────────────────────────────────────────────────────

const TAB_META: Record<string, { title: string; subtitle: string }> = {
  overview: {
    title: 'TELEMETRY DASHBOARD',
    subtitle: 'Real-time operating system for EV ownership in India.',
  },
  explore: {
    title: 'GEOSPATIAL PLATFORM',
    subtitle: 'Locate compatible high-speed DC chargers, live queues, and grid updates.',
  },
  garage: {
    title: 'FLEET GARAGE',
    subtitle: 'Track battery health telemetry, charging curves, and service schedules.',
  },
  trips: {
    title: 'HIGHWAY TRIP INTELLIGENCE',
    subtitle: 'Predictive route planning integrating altitude curves and weather impact.',
  },
  community: {
    title: 'APARTMENT GRID OPERATIONS',
    subtitle: 'Book society charging slots, coordinate billing, and balance grid load.',
  },
  profile: {
    title: 'DRIVER PROFILE & PREFERENCES',
    subtitle: 'Manage your settings, billing thresholds, and bookmarked charging centers.',
  },
};

// ─── Authenticated app shell ────────────────────────────────────────────────

function AuthenticatedApp() {
  const [activeTab, setActiveTab] = React.useState('overview');
  const meta = TAB_META[activeTab] ?? TAB_META.overview;

  const renderTab = () => {
    switch (activeTab) {
      case 'overview':   return (
        <ChargingDashboard
          onNavigate={(target: DashboardNavTarget) => {
            const navMap: Record<DashboardNavTarget, string> = {
              garage: 'garage',
              explore: 'explore',
              trips: 'trips',
              community: 'community',
              auth: 'overview',
            };
            setActiveTab(navMap[target] ?? 'overview');
          }}
        />
      );
      case 'explore':    return <ExplorePage />;
      case 'garage':     return <VehicleGarage />;
      case 'trips':      return <TripPlanner />;
      case 'community':  return <CommunityCharging />;
      case 'profile':    return <ProfilePage />;
      default:           return <ChargingDashboard />;
    }
  };

  return (
    <AppShell
      activeTab={activeTab}
      onTabChange={setActiveTab}
      title={meta.title}
      subtitle={meta.subtitle}
    >
      <React.Suspense fallback={<div className="p-6 text-sm text-foreground-muted">Loading workspace…</div>}>
        {renderTab()}
      </React.Suspense>
    </AppShell>
  );
}

// ─── Auth gate ─────────────────────────────────────────────────────────────

/**
 * Reads auth state from context and decides what to render.
 * Must live inside <AuthProvider>.
 */
function AppGate() {
  const { isAuthenticated, isLoading } = useAuth();

  // While restoring session from tokenStore, render nothing (AuthProvider
  // shows the profile loading state internally via isLoading).
  // A brief blank render is acceptable here; add a global splash if desired.
  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 rounded-2xl bg-brand-500 flex items-center justify-center animate-pulse">
            <svg className="h-5 w-5 fill-brand-950" viewBox="0 0 24 24">
              <path d="M13 2L4.09 12.96 11 12l-1 9 8.91-10.96L12 11l1-9z" />
            </svg>
          </div>
          <p className="text-sm font-medium text-foreground-muted">Restoring session…</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <AuthPages />;
  }

  return (
    <ErrorBoundary>
      <AuthenticatedApp />
    </ErrorBoundary>
  );
}

// ─── Root ──────────────────────────────────────────────────────────────────

export default function App() {
  const [launched, setLaunched] = React.useState(false);

  if (!launched) {
    return <LandingPage onLaunch={() => setLaunched(true)} />;
  }

  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <AppGate />
        </AuthProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}
