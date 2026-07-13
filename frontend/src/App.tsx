/**
 * App — Root application component
 *
 * Routing:
 *  /              → LandingPage (public)
 *  /login         → Login page (public)
 *  /register      → Register page (public)
 *  /dashboard     → Redirect to /garage (protected, legacy compat)
 *  /garage        → Garage page (protected)
 *  /profile       → Profile page (protected)
 *  /notifications → Notifications page (protected)
 *  /settings      → Settings page (protected)
 *  /charging-session → ChargingSession page (protected)
 *  /wallet        → Wallet page (protected)
 *  /trips         → TripHistory page (protected)
 *  /charging-history → ChargingHistory page (protected)
 *  /community     → Community page (protected)
 *
 * Protected routes render inside <AppLayout> which provides the shared
 * sidebar + top nav + mobile bottom bar.
 */

import * as React from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';

import { queryClient } from '@/lib/api';
import { AuthProvider, useAuth } from '@/hooks/useAuth';
import { ErrorBoundary } from '@/components/layout';
import AppLayout from '@/components/layout/AppLayout';
import { LandingPage } from '@/components/marketing/LandingPage';

// ─── Page lazy imports ─────────────────────────────────────────────────────
const LoginPage          = React.lazy(() => import('@/pages/Login'));
const RegisterPage       = React.lazy(() => import('@/pages/Register'));
const DashboardPage      = React.lazy(() => import('@/pages/Dashboard'));
const GaragePage         = React.lazy(() => import('@/pages/Garage'));
const ProfilePageNew     = React.lazy(() => import('@/pages/Profile'));
const NotificationsPage  = React.lazy(() => import('@/pages/Notifications'));
const SettingsPage       = React.lazy(() => import('@/pages/Settings'));
const ChargingSessionPage= React.lazy(() => import('@/pages/ChargingSession'));
const WalletPage         = React.lazy(() => import('@/pages/Wallet'));
const TripHistoryPage    = React.lazy(() => import('@/pages/TripHistory'));
const ChargingHistoryPage= React.lazy(() => import('@/pages/ChargingHistory'));
const CommunityPage      = React.lazy(() => import('@/pages/Community'));

// Legacy/Real discovery features kept as-is
const ExplorePage        = React.lazy(() => import('@/features/explore/ExplorePage'));
const StationDetailsPage = React.lazy(() => import('@/features/station/StationDetailsPage'));

// ─── Protected route wrapper ───────────────────────────────────────────────
function RequireAuth({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  if (isLoading) return (
    <div className="flex min-h-screen items-center justify-center" style={{ background: 'var(--ev-surface)' }}>
      <div className="flex flex-col items-center gap-4">
        <div className="h-8 w-8 animate-spin rounded-full" style={{ border: '2px solid rgba(0,240,255,0.2)', borderTopColor: '#00f0ff' }} />
        <p className="text-xs font-medium" style={{ color: 'var(--ev-text-muted)' }}>Restoring session…</p>
      </div>
    </div>
  );
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

// ─── Landing + launch gate ────────────────────────────────────────────────
function LandingGate() {
  const navigate = useNavigate();
  return <LandingPage onLaunch={() => navigate('/login')} />;
}

// ─── Root ─────────────────────────────────────────────────────────────────
export default function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <React.Suspense fallback={null}>
            <Routes>
              {/* Public routes */}
              <Route path="/" element={<LandingGate />} />
              <Route path="/login"    element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />

              {/* Legacy /dashboard → redirects to main layout /dashboard */}
              <Route path="/dashboard-legacy" element={<Navigate to="/dashboard" replace />} />

              {/* New page routes — all under shared AppLayout */}
              <Route
                element={
                  <RequireAuth>
                    <AppLayout />
                  </RequireAuth>
                }
              >
                <Route path="/dashboard"        element={<DashboardPage />} />
                <Route path="/explore"          element={<ExplorePage />} />
                <Route path="/station/:id"      element={<StationDetailsPage />} />
                <Route path="/garage"           element={<GaragePage />} />
                <Route path="/profile"          element={<ProfilePageNew />} />
                <Route path="/notifications"    element={<NotificationsPage />} />
                <Route path="/settings"         element={<SettingsPage />} />
                <Route path="/charging-session" element={<ChargingSessionPage />} />
                <Route path="/wallet"           element={<WalletPage />} />
                <Route path="/trips"            element={<TripHistoryPage />} />
                <Route path="/charging-history" element={<ChargingHistoryPage />} />
                <Route path="/community"        element={<CommunityPage />} />
              </Route>



              {/* Catch-all */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </React.Suspense>
        </AuthProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}
