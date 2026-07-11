export interface UserResponse {
  id: string;
  email: string;
  first_name?: string | null;
  last_name?: string | null;
  role: string;
  is_active: boolean;
  is_verified: boolean;
  created_at: string;
  updated_at: string;
}

export interface UserCreate {
  email: string;
  password: string;
  first_name?: string | null;
  last_name?: string | null;
  role?: string;
}

export interface UserUpdate {
  email?: string;
  password?: string;
  first_name?: string;
  last_name?: string;
}

export interface Token {
  access_token: string;
  refresh_token: string;
  token_type: string;
}

export interface VehicleResponse {
  id: string;
  user_id: string;
  make: string;
  model: string;
  year: number;
  battery_capacity_kwh: number;
  max_charge_power_kw: number;
  connector_type: string;
  vin?: string | null;
  license_plate?: string | null;
  created_at: string;
  updated_at: string;
}

export interface VehicleCreate {
  make: string;
  model: string;
  year: number;
  battery_capacity_kwh: number;
  max_charge_power_kw: number;
  connector_type: string;
  vin?: string;
  license_plate?: string;
}

export interface VehicleUpdate {
  make?: string;
  model?: string;
  year?: number;
  battery_capacity_kwh?: number;
  max_charge_power_kw?: number;
  connector_type?: string;
  vin?: string;
  license_plate?: string;
}

export interface ChargingStationResponse {
  id: string;
  network_id?: string | null;
  name: string;
  address: string;
  city: string;
  state: string;
  country: string;
  postal_code: string;
  status: string;
  is_public: boolean;
  access_hours?: string | null;
  latitude: number;
  longitude: number;
  created_at: string;
  updated_at: string;
  distance_meters?: number | null;
}

export interface CrowdsourcedReportCreate {
  report_type: string;
  description?: string;
  rating?: number;
  reported_status?: string;
  queue_length?: number;
  photos?: string[];
  comments?: string;
}

export interface CrowdsourcedReportResponse {
  id: string;
  user_id: string;
  station_id: string;
  report_type: string;
  description?: string | null;
  rating?: number | null;
  is_verified: boolean;
  reported_status?: string | null;
  queue_length?: number | null;
  photos?: string[] | null;
  comments?: string | null;
  trust_score: number;
  is_duplicate: boolean;
  moderation_status: string;
  moderation_comment?: string | null;
  created_at: string;
}

export interface PricingPolicyResponse {
  id: string;
  name: string;
  billing_type: string;
  currency: string;
  price_per_kwh: number;
  price_per_minute: number;
  flat_fee: number;
  idle_fee_per_minute: number;
  rules?: Record<string, any> | null;
  created_at: string;
  updated_at: string;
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
  distance_meters?: number | null;
  currency: string;
  estimated_cost: CostBreakdown;
}

export interface PriceComparisonRequest {
  latitude: number;
  longitude: number;
  radius_meters: number;
  kwh_needed: number;
  duration_minutes: number;
  idle_minutes?: number;
  connector_type?: string;
}
