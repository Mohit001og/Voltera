/**
 * useAuth Hook & AuthProvider
 *
 * Centralised authentication state management.
 *
 * Provides:
 *  - user              : Current UserResponse | null
 *  - isAuthenticated   : boolean
 *  - isLoading         : boolean (only true while fetching profile on mount)
 *  - login()           : email + password → stores tokens, fetches profile
 *  - register()        : creates account (does not auto-login)
 *  - logout()          : revokes refresh token + clears local state
 *  - updateProfile()   : partial profile update
 *
 * Token lifecycle:
 *  - Tokens are stored via tokenStore (src/lib/api/tokenStore.ts)
 *  - Silent refresh is handled by the Axios interceptor in client.ts
 *  - When refresh fails, the 'voltera:auth-expired' CustomEvent is fired,
 *    which AuthProvider listens to and resets state.
 */

import * as React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

import { tokenStore } from '@/lib/api';
import { queryKeys } from '@/lib/api';
import { authService } from '@/services';

import type { UserCreate, UserResponse, UserUpdate } from '@/types';

// ─── Context ──────────────────────────────────────────────────────────────

interface AuthContextValue {
  user: UserResponse | null;
  isAuthenticated: boolean;
  /** True only during the initial profile fetch after mounting. */
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (payload: UserCreate) => Promise<UserResponse>;
  logout: () => void;
  updateProfile: (payload: UserUpdate) => Promise<UserResponse>;
}

const AuthContext = React.createContext<AuthContextValue | undefined>(undefined);

// ─── Provider ─────────────────────────────────────────────────────────────

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();

  // Track whether we have an access token — drives the profile query
  const [hasToken, setHasToken] = React.useState(
    () => tokenStore.hasAccessToken(),
  );

  // Listen for the auth-expired CustomEvent fired by the Axios interceptor
  // when the refresh token is invalid or expired.
  React.useEffect(() => {
    const handler = () => {
      setHasToken(false);
      queryClient.setQueryData(queryKeys.user.me, null);
    };
    window.addEventListener('voltera:auth-expired', handler);
    return () => window.removeEventListener('voltera:auth-expired', handler);
  }, [queryClient]);

  // ── Profile query ──────────────────────────────────────────────────────
  const { data: user = null, isLoading: isProfileLoading } =
    useQuery<UserResponse | null>({
      queryKey: queryKeys.user.me,
      queryFn: async () => {
        try {
          return await authService.getCurrentUser();
        } catch {
          // Access token is dead and refresh failed — clear everything
          tokenStore.clearAll();
          setHasToken(false);
          return null;
        }
      },
      enabled: hasToken,
      retry: false,
      staleTime: 60_000, // re-fetch profile at most once per minute
    });

  // ── Login mutation ─────────────────────────────────────────────────────
  const loginMutation = useMutation({
    mutationFn: ({ email, password }: { email: string; password: string }) =>
      authService.login(email, password),
    onSuccess: (token) => {
      tokenStore.setTokens(token.access_token, token.refresh_token);
      setHasToken(true);
      // Immediately fetch the user profile
      queryClient.invalidateQueries({ queryKey: queryKeys.user.me });
    },
  });

  // ── Register mutation ──────────────────────────────────────────────────
  const registerMutation = useMutation({
    mutationFn: (payload: UserCreate) => authService.register(payload),
  });

  // ── Profile update mutation ────────────────────────────────────────────
  const updateProfileMutation = useMutation({
    mutationFn: (payload: UserUpdate) => authService.updateCurrentUser(payload),
    onSuccess: (updated) => {
      queryClient.setQueryData(queryKeys.user.me, updated);
    },
  });

  // ── Actions ───────────────────────────────────────────────────────────
  const login = async (email: string, password: string): Promise<void> => {
    await loginMutation.mutateAsync({ email, password });
  };

  const register = async (payload: UserCreate): Promise<UserResponse> => {
    return registerMutation.mutateAsync(payload);
  };

  const logout = (): void => {
    const refreshToken = tokenStore.getRefreshToken();
    if (refreshToken) {
      // Fire-and-forget server-side revocation — don't block the UI
      authService.logout(refreshToken).catch(() => {});
    }
    tokenStore.clearAll();
    setHasToken(false);
    queryClient.setQueryData(queryKeys.user.me, null);
    // Clear all cached queries that might contain user-specific data
    queryClient.removeQueries({ queryKey: queryKeys.vehicles.all });
  };

  const updateProfile = async (payload: UserUpdate): Promise<UserResponse> => {
    return updateProfileMutation.mutateAsync(payload);
  };

  // ── Context value ──────────────────────────────────────────────────────
  const value: AuthContextValue = {
    user,
    isAuthenticated: !!user,
    // Only show loading spinner during the first mount profile fetch
    isLoading: hasToken && isProfileLoading && user === null,
    login,
    register,
    logout,
    updateProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// ─── Hook ─────────────────────────────────────────────────────────────────

/**
 * Access auth state and actions inside any component.
 * Must be used inside <AuthProvider>.
 */
export function useAuth(): AuthContextValue {
  const ctx = React.useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be called inside <AuthProvider>.');
  }
  return ctx;
}
