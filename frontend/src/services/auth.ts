/**
 * Auth Service
 *
 * All authentication and user-profile API calls.
 * Every function returns typed data — never raw AxiosResponse.
 *
 * Route mapping (base: /api/v1):
 *   POST /auth/register       → register()
 *   POST /auth/login          → login()       ← URLEncoded form, not JSON
 *   POST /auth/logout         → logout()
 *   POST /auth/refresh        → handled by Axios interceptor in client.ts
 *   POST /auth/verify-email   → verifyEmail()
 *   GET  /users/me            → getCurrentUser()
 *   PUT  /users/me            → updateCurrentUser()
 */

import { apiGet, apiPost, apiPut } from '@/lib/api';
import type { Token, UserCreate, UserResponse, UserUpdate } from '@/types';

export const authService = {
  /**
   * Register a new Voltera account.
   * Backend creates user with is_verified=false and logs a mock verification link.
   */
  async register(payload: UserCreate): Promise<UserResponse> {
    return apiPost<UserResponse>('/auth/register', payload);
  },

  /**
   * Authenticate with email + password.
   *
   * ⚠️  FastAPI requires OAuth2PasswordRequestForm — must be sent as
   *    application/x-www-form-urlencoded with 'username' (not 'email').
   */
  async login(email: string, password: string): Promise<Token> {
    const form = new URLSearchParams();
    form.append('username', email);
    form.append('password', password);

    return apiPost<Token>('/auth/login', form, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    });
  },

  /**
   * Revoke the current refresh token, ending the server-side session.
   * Call this on user-initiated logout.
   */
  async logout(refreshToken: string): Promise<{ detail: string }> {
    return apiPost<{ detail: string }>('/auth/logout', {
      refresh_token: refreshToken,
    });
  },

  /**
   * Validate the mock email verification token.
   * Token format: verify_{user_id}_{timestamp}
   */
  async verifyEmail(token: string): Promise<{ detail: string }> {
    return apiPost<{ detail: string }>(`/auth/verify-email?token=${token}`);
  },

  /** Fetch the authenticated user's full profile. */
  async getCurrentUser(): Promise<UserResponse> {
    return apiGet<UserResponse>('/users/me');
  },

  /** Partially update profile fields (email, name, password). */
  async updateCurrentUser(payload: UserUpdate): Promise<UserResponse> {
    return apiPut<UserResponse>('/users/me', payload);
  },
};
