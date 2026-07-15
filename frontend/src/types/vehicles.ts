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

export interface VehicleCatalogResponse {
  id: string;
  make: string;
  model: string;
  variant: string | null;
  body_type: string | null;
  battery_capacity_kwh: number | null;
  usable_battery_kwh: number | null;
  range_km: number | null;
  real_world_range_km: number | null;
  efficiency_wh_per_km: number | null;
  ac_charging_kw: number | null;
  dc_charging_kw: number | null;
  dc_charging_time_hours: number | null;
  connector_type: ConnectorType;
  price_inr_lakh: number | null;
  top_speed_kmph: number | null;
  boot_space_litres: number | null;
  power_kw: number | null;
  year: number | null;
  parse_notes: string | null;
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
