/**
 * API Types — Charging Stations
 * Mirrors backend Pydantic schemas exactly.
 */

/** Operational status values used by the backend. */
export type StationStatus = 'AVAILABLE' | 'IN_USE' | 'OFFLINE' | 'PLANNED';

/** Valid sort_by values accepted by GET /stations/search */
export type StationSortBy = 'distance' | 'name' | 'created_at';

// ─── Station ──────────────────────────────────────────────────────────────

export interface ChargingStationResponse {
  id: string;
  network_id: string | null;
  name: string;
  address: string;
  city: string;
  state: string;
  country: string;
  postal_code: string;
  status: StationStatus;
  is_public: boolean;
  access_hours: string | null;
  latitude: number;
  longitude: number;
  created_at: string;
  updated_at: string;
  /** Only populated when lat+lon are provided to /stations/search */
  distance_meters: number | null;
}

/** Used by GET /stations/search. All fields optional. */
export interface StationSearchParams {
  lat?: number;
  lon?: number;
  /** ⚠️  In METERS — multiply UI km values by 1000 before sending */
  radius?: number;
  connector?: string;
  min_speed?: number;
  status?: StationStatus;
  sort_by?: StationSortBy;
  skip?: number;
  limit?: number;
}

// ─── Admin / Operator mutation schemas ────────────────────────────────────

export interface ChargingStationCreate {
  name: string;
  address: string;
  city: string;
  state: string;
  country?: string;
  postal_code: string;
  latitude: number;
  longitude: number;
  status?: StationStatus;
  is_public?: boolean;
  access_hours?: string;
  network_id?: string;
}

export interface ChargingStationUpdate {
  name?: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  postal_code?: string;
  latitude?: number;
  longitude?: number;
  status?: StationStatus;
  is_public?: boolean;
  access_hours?: string;
  network_id?: string;
}
