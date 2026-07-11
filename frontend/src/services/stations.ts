/**
 * Stations Service
 *
 * All charging station API calls.
 *
 * Route mapping (base: /api/v1):
 *   GET    /stations/search         → searchStations()
 *   GET    /stations/{id}           → getStation()
 *   POST   /stations                → createStation()   (ADMIN/OPERATOR)
 *   PUT    /stations/{id}           → updateStation()   (ADMIN/OPERATOR)
 *   DELETE /stations/{id}           → deleteStation()   (ADMIN/OPERATOR)
 *
 * ⚠️  radius parameter is in METERS. Multiply km × 1000 before calling.
 */

import { apiGet, apiPost, apiPut, apiDelete } from '@/lib/api';
import type {
  ChargingStationResponse,
  ChargingStationCreate,
  ChargingStationUpdate,
  StationSearchParams,
} from '@/types';

export const stationsService = {
  /**
   * Search for charging stations with optional geospatial, connector, and status filters.
   *
   * @param params - Search parameters. `radius` must be in **meters**.
   */
  async searchStations(
    params: StationSearchParams = {},
  ): Promise<ChargingStationResponse[]> {
    // Strip undefined/null/empty values so Axios doesn't serialise them as empty strings
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(
        ([, v]) => v !== undefined && v !== null && v !== '',
      ),
    );

    return apiGet<ChargingStationResponse[]>('/stations/search', {
      params: cleanParams,
    });
  },

  /** Get a single station's full details by UUID. */
  async getStation(id: string): Promise<ChargingStationResponse> {
    return apiGet<ChargingStationResponse>(`/stations/${id}`);
  },

  /** Create a new station. Restricted to ADMIN and OPERATOR roles. */
  async createStation(
    payload: ChargingStationCreate,
  ): Promise<ChargingStationResponse> {
    return apiPost<ChargingStationResponse>('/stations', payload);
  },

  /** Update a station's fields. Restricted to ADMIN and OPERATOR roles. */
  async updateStation(
    id: string,
    payload: ChargingStationUpdate,
  ): Promise<ChargingStationResponse> {
    return apiPut<ChargingStationResponse>(`/stations/${id}`, payload);
  },

  /** Permanently delete a station. Restricted to ADMIN and OPERATOR roles. */
  async deleteStation(id: string): Promise<void> {
    return apiDelete(`/stations/${id}`);
  },
};
