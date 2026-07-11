/**
 * API Types — Crowdsourced Reports & Community
 * Mirrors backend Pydantic schemas exactly.
 */

/**
 * Types of reports a user can submit.
 * Maps directly to the backend enum.
 */
export type ReportType =
  | 'BROKEN_CONNECTOR'
  | 'STATION_OFFLINE'
  | 'INCORRECT_PRICING'
  | 'ACCESS_BLOCKED'
  | 'CHECK_IN';

/** What the reporter observed about the station's status. */
export type ReportedStatus = 'WORKING' | 'BROKEN' | 'BUSY';

/** Moderation outcome set by ADMIN/OPERATOR. */
export type ModerationStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'FLAGGED';

// ─── Report Create ─────────────────────────────────────────────────────────

export interface CrowdsourcedReportCreate {
  report_type: ReportType;
  description?: string;
  /** 1–5 star rating. */
  rating?: number;
  reported_status?: ReportedStatus;
  queue_length?: number;
  /** Array of image URLs (uploaded separately). */
  photos?: string[];
  comments?: string;
}

// ─── Report Response ───────────────────────────────────────────────────────

export interface CrowdsourcedReportResponse {
  id: string;
  user_id: string;
  station_id: string;
  report_type: ReportType;
  description: string | null;
  rating: number | null;
  is_verified: boolean;
  reported_status: ReportedStatus | null;
  queue_length: number | null;
  photos: string[] | null;
  comments: string | null;
  /**
   * Trust score 0–100.
   * Scores >= 70 automatically transition station status.
   */
  trust_score: number;
  is_duplicate: boolean;
  moderation_status: ModerationStatus;
  moderation_comment: string | null;
  created_at: string;
}

// ─── Moderation ────────────────────────────────────────────────────────────

export interface ReportModerate {
  moderation_status: ModerationStatus;
  moderation_comment?: string;
}
