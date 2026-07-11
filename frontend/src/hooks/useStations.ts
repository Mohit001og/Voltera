/**
 * Stations Hooks
 *
 * All TanStack Query hooks for charging station data.
 *
 * Hooks:
 *   useStationSearch()       — Filtered station list with live refetch
 *   useStationDetails()      — Single station by ID
 *   useCreateReport()        — Submit a crowdsourced report
 *   useStationReports()      — Fetch all reports for a station
 *   useModerationQueue()     — ADMIN/OPERATOR pending reports queue
 *   useModerateReport()      — Approve/reject/flag a report
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@/lib/api';
import { stationsService } from '@/services/stations';
import { reportsService } from '@/services/reports';

import type {
  ChargingStationResponse,
  CrowdsourcedReportCreate,
  CrowdsourcedReportResponse,
  ReportModerate,
  StationSearchParams,
} from '@/types';

// ─── Station search ────────────────────────────────────────────────────────

/**
 * Search/filter charging stations.
 *
 * @param params - StationSearchParams. radius must be in METERS.
 * @param options.enabled - Set false to suspend the query.
 */
export function useStationSearch(
  params: StationSearchParams = {},
  options?: { enabled?: boolean },
) {
  return useQuery<ChargingStationResponse[]>({
    queryKey: queryKeys.stations.search(params as Record<string, unknown>),
    queryFn: () => stationsService.searchStations(params),
    enabled: options?.enabled ?? true,
    staleTime: 30_000,      // Station list stays fresh for 30 s
    refetchInterval: 60_000, // Background refetch every 60 s for live status
  });
}

// ─── Station detail ────────────────────────────────────────────────────────

/**
 * Fetch a single station's details.
 * Query is disabled when id is empty.
 */
export function useStationDetails(id: string) {
  return useQuery<ChargingStationResponse>({
    queryKey: queryKeys.stations.detail(id),
    queryFn: () => stationsService.getStation(id),
    enabled: !!id,
    staleTime: 30_000,
  });
}

// ─── Station reports ───────────────────────────────────────────────────────

/** Fetch all community reports for a specific station. */
export function useStationReports(stationId: string) {
  return useQuery<CrowdsourcedReportResponse[]>({
    queryKey: queryKeys.reports.forStation(stationId),
    queryFn: () => reportsService.listStationReports(stationId),
    enabled: !!stationId,
    staleTime: 60_000,
  });
}

// ─── Submit report mutation ────────────────────────────────────────────────

/**
 * Submit a crowdsourced report for a station.
 *
 * On success:
 *  - Invalidates the reports cache for this station.
 *  - Invalidates the station detail (status may have changed).
 *  - Invalidates the station search results.
 */
export function useCreateReport(stationId: string) {
  const queryClient = useQueryClient();
  return useMutation<CrowdsourcedReportResponse, Error, CrowdsourcedReportCreate>({
    mutationFn: (payload) => reportsService.createReport(stationId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.reports.forStation(stationId),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.stations.detail(stationId),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.stations.all,
      });
    },
  });
}

// ─── Moderation queue (ADMIN/OPERATOR) ────────────────────────────────────

/** Fetch all pending reports in the moderation queue. */
export function useModerationQueue() {
  return useQuery<CrowdsourcedReportResponse[]>({
    queryKey: [...queryKeys.reports.moderation],
    queryFn: () => reportsService.listModerationQueue(),
    staleTime: 15_000,
  });
}

/** Approve, reject, or flag a specific report. */
export function useModerateReport(reportId: string) {
  const queryClient = useQueryClient();
  return useMutation<CrowdsourcedReportResponse, Error, ReportModerate>({
    mutationFn: (payload) => reportsService.moderateReport(reportId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [...queryKeys.reports.moderation],
      });
    },
  });
}

// ─── Legacy aliases (backwards compatibility) ─────────────────────────────
/** @deprecated Use useStationSearch instead. */
export const useSearchStations = useStationSearch;
/** @deprecated Use useStationDetails instead. */
export const useStationDetailsLegacy = useStationDetails;
/** @deprecated Use useCreateReport instead. */
export const useCreateReportMutation = useCreateReport;
