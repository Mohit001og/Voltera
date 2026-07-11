/**
 * ProtectedRoute
 *
 * Wraps any content that requires authentication.
 *
 * Behaviour:
 *  - While session is loading (initial mount + token present): show a loading skeleton.
 *  - If unauthenticated: call `onRequireAuth()` to show the auth screen (or redirect).
 *  - If authenticated: render children.
 *
 * Why not React Router redirects?
 *   Voltera uses a tab-based SPA (no URL routing), so "redirecting" means
 *   switching the app view to the auth gate — which is handled by `onRequireAuth`.
 */

import * as React from 'react';
import { Loader2 } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

interface ProtectedRouteProps {
  children: React.ReactNode;
  /** Called when the user is not authenticated. Show auth screen from here. */
  onRequireAuth: () => void;
}

export function ProtectedRoute({ children, onRequireAuth }: ProtectedRouteProps) {
  const { isAuthenticated, isLoading } = useAuth();

  // Run the redirect callback when not authenticated and not loading
  React.useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      onRequireAuth();
    }
  }, [isAuthenticated, isLoading, onRequireAuth]);

  // Show skeleton while we wait for the profile query to resolve
  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-4 text-foreground-muted">
          <Loader2 className="h-8 w-8 animate-spin text-brand-400" />
          <p className="text-sm font-medium">Restoring your session…</p>
        </div>
      </div>
    );
  }

  // Don't render protected content if not authenticated
  if (!isAuthenticated) return null;

  return <>{children}</>;
}
