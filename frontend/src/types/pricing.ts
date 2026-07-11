/**
 * API Types — Pricing
 * Mirrors backend Pydantic schemas exactly.
 *
 * Currency note: all INR values. Backend default was USD but should be INR.
 */

/** Billing model variants supported by the backend. */
export type BillingType = 'PER_KWH' | 'PER_MINUTE' | 'FLAT_RATE' | 'HYBRID';

// ─── Pricing Policy ───────────────────────────────────────────────────────

export interface PricingPolicyResponse {
  id: string;
  name: string;
  billing_type: BillingType;
  /** ISO-4217 currency code. Should be 'INR' for Indian stations. */
  currency: string;
  /** ₹ per kWh */
  price_per_kwh: number;
  /** ₹ per minute */
  price_per_minute: number;
  /** ₹ flat connection fee */
  flat_fee: number;
  /** ₹ per idle minute (after charge completes) */
  idle_fee_per_minute: number;
  /**
   * Extensible JSON rule overrides.
   * Known keys: "peak_hours_multiplier" (float), "network_discount" (float 0–1)
   */
  rules: Record<string, number> | null;
  created_at: string;
  updated_at: string;
}

// ─── Price Compare ────────────────────────────────────────────────────────

export interface PriceComparisonRequest {
  latitude: number;
  longitude: number;
  /** Search area in METERS (not km). */
  radius_meters: number;
  /** kWh you plan to charge. */
  kwh_needed: number;
  /** Total plug-in duration in minutes. */
  duration_minutes: number;
  /** Minutes spent idle after charge completes. Default 0. */
  idle_minutes?: number;
  /** Optional connector filter (e.g. 'CCS2'). */
  connector_type?: string;
}

export interface CostBreakdown {
  connection_fee: number;
  energy_cost: number;
  time_cost: number;
  idle_fee: number;
  total_cost: number;
}

export interface PriceComparisonResponse {
  station_id: string;
  station_name: string;
  address: string;
  connector_id: string;
  connector_type: string;
  max_power_kw: number;
  current_type: string;
  distance_meters: number | null;
  currency: string;
  estimated_cost: CostBreakdown;
}
