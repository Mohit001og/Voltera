/**
 * API Types — Vehicles
 * Mirrors backend Pydantic schemas exactly.
 */

/**
 * Connector standards supported in India.
 * Backend normalises CHAdeMO casing — send as-is.
 */
export type ConnectorType =
  | 'CCS2'
  | 'TYPE2'
  | '15A AC SOCKET'
  | 'GB/T'
  | 'CHADEMO'
  | string; // allow future standards

export interface VehicleResponse {
  id: string;
  user_id: string;
  make: string;
  model: string;
  year: number;
  battery_capacity_kwh: number;
  max_charge_power_kw: number;
  connector_type: ConnectorType;
  vin: string | null;
  license_plate: string | null;
  created_at: string;
  updated_at: string;
}

export interface VehicleCreate {
  make: string;
  model: string;
  year: number;
  battery_capacity_kwh: number;
  max_charge_power_kw: number;
  connector_type: ConnectorType;
  /** Exactly 17 characters. Optional. */
  vin?: string;
  license_plate?: string;
}

export interface VehicleUpdate {
  make?: string;
  model?: string;
  year?: number;
  battery_capacity_kwh?: number;
  max_charge_power_kw?: number;
  connector_type?: ConnectorType;
  /** Exactly 17 characters. */
  vin?: string;
  license_plate?: string;
}
