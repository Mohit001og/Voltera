/**
 * API Types — Auth & Users
 * Mirrors backend Pydantic schemas exactly.
 */

// ─── Token ────────────────────────────────────────────────────────────────

export interface Token {
  access_token: string;
  refresh_token: string;
  token_type: 'bearer';
}

export interface TokenRefreshRequest {
  refresh_token: string;
}

// ─── User ─────────────────────────────────────────────────────────────────

/** Valid user roles in Voltera. */
export type UserRole = 'DRIVER' | 'OPERATOR' | 'ADMIN';

export interface UserResponse {
  id: string;
  email: string;
  first_name: string | null;
  last_name: string | null;
  role: UserRole;
  is_active: boolean;
  is_verified: boolean;
  created_at: string; // ISO-8601
  updated_at: string; // ISO-8601
}

export interface UserCreate {
  email: string;
  password: string;
  first_name?: string | null;
  last_name?: string | null;
  role?: UserRole;
}

export interface UserUpdate {
  email?: string;
  password?: string;
  first_name?: string;
  last_name?: string;
}
