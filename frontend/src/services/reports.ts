/**
 * Reports Service
 *
 * Crowdsourced station reports and community trust system.
 *
 * Route mapping (base: /api/v1):
 *   POST  /reports/stations/{id}/reports   → createReport()
 *   GET   /reports/stations/{id}/reports   → listStationReports()
 *   GET   /reports/moderation              → listModerationQueue()   (ADMIN/OPERATOR)
 *   PUT   /reports/{report_id}/moderate    → moderateReport()        (ADMIN/OPERATOR)
 *
 * ⚠️  Previously this service used the WRONG base path (/stations/{id}/reports).
 *     The correct mount point is /reports/stations/{id}/reports.
 */

import { apiGet, apiPost, apiPut } from '@/lib/api';
import type {
  CrowdsourcedReportCreate,
  CrowdsourcedReportResponse,
  ReportModerate,
} from '@/types';

export const reportsService = {
  /**
   * Submit a crowdsourced report for a station.
   *
   * The backend calculates a trust score (0–100).
   * Reports with score >= 70 automatically transition the station status.
   */
  async createReport(
    stationId: string,
    payload: CrowdsourcedReportCreate,
  ): Promise<CrowdsourcedReportResponse> {
    return apiPost<CrowdsourcedReportResponse>(
      `/reports/stations/${stationId}/reports`,
      payload,
    );
  },

  /**
   * Fetch all reports for a station.
   *
   * - Unauthenticated/DRIVER users: see non-duplicate APPROVED/PENDING reports only.
   * - ADMIN/OPERATOR: see all reports including duplicates and rejected ones.
   */
  async listStationReports(
    stationId: string,
  ): Promise<CrowdsourcedReportResponse[]> {
    return apiGet<CrowdsourcedReportResponse[]>(
      `/reports/stations/${stationId}/reports`,
    );
  },

  /**
   * Fetch all reports pending moderation review.
   * Restricted: ADMIN and OPERATOR only.
   */
  async listModerationQueue(): Promise<CrowdsourcedReportResponse[]> {
    return apiGet<CrowdsourcedReportResponse[]>('/reports/moderation');
  },

  /**
   * Approve, reject, or flag a specific report.
   * Restricted: ADMIN and OPERATOR only.
   */
  async moderateReport(
    reportId: string,
    payload: ReportModerate,
  ): Promise<CrowdsourcedReportResponse> {
    return apiPut<CrowdsourcedReportResponse>(
      `/reports/${reportId}/moderate`,
      payload,
    );
  },
};
