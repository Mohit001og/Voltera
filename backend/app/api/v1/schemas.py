from datetime import datetime
from typing import Optional
from uuid import UUID
from pydantic import BaseModel, EmailStr, Field, ConfigDict


# ==============================================================================
# Token Schemas
# ==============================================================================

class Token(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"


class TokenData(BaseModel):
    user_id: Optional[UUID] = None
    role: Optional[str] = None


class TokenRefreshRequest(BaseModel):
    refresh_token: str


class SecurityTokenResponse(BaseModel):
    detail: str
    token: Optional[str] = None


# ==============================================================================
# User Schemas
# ==============================================================================

class UserBase(BaseModel):
    email: EmailStr
    first_name: Optional[str] = Field(None, max_length=100)
    last_name: Optional[str] = Field(None, max_length=100)


class UserCreate(UserBase):
    password: str = Field(..., min_length=8, description="Password must be at least 8 characters long")
    role: Optional[str] = Field("DRIVER", description="User role, e.g., DRIVER, OPERATOR, ADMIN")


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserUpdate(BaseModel):
    email: Optional[EmailStr] = None
    password: Optional[str] = Field(None, min_length=8)
    first_name: Optional[str] = Field(None, max_length=100)
    last_name: Optional[str] = Field(None, max_length=100)


class UserResponse(UserBase):
    id: UUID
    role: str
    is_active: bool
    is_verified: bool
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


# ==============================================================================
# Vehicle Schemas
# ==============================================================================

class VehicleBase(BaseModel):
    make: str = Field(..., max_length=100)
    model: str = Field(..., max_length=100)
    year: int = Field(..., ge=1900, le=2100)
    battery_capacity_kwh: float = Field(..., gt=0.0, description="Battery capacity in kWh")
    max_charge_power_kw: float = Field(..., gt=0.0, description="Max AC/DC input power limit in kW")
    connector_type: str = Field(..., description="Connector standard format (e.g. CCS1, CCS2, CHAdeMO, NACS, TYPE2)")
    vin: Optional[str] = Field(None, min_length=17, max_length=17, description="17-character VIN")
    license_plate: Optional[str] = Field(None, max_length=20)


class VehicleCreate(VehicleBase):
    pass


class VehicleUpdate(BaseModel):
    make: Optional[str] = Field(None, max_length=100)
    model: Optional[str] = Field(None, max_length=100)
    year: Optional[int] = Field(None, ge=1900, le=2100)
    battery_capacity_kwh: Optional[float] = Field(None, gt=0.0)
    max_charge_power_kw: Optional[float] = Field(None, gt=0.0)
    connector_type: Optional[str] = None
    vin: Optional[str] = Field(None, min_length=17, max_length=17)
    license_plate: Optional[str] = Field(None, max_length=20)


class VehicleResponse(VehicleBase):
    id: UUID
    user_id: UUID
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class VehicleCatalogResponse(BaseModel):
    id: UUID
    make: str
    model: str
    variant: Optional[str] = None
    body_type: Optional[str] = None
    battery_capacity_kwh: Optional[float] = None
    usable_battery_kwh: Optional[float] = None
    range_km: Optional[float] = None
    real_world_range_km: Optional[float] = None
    efficiency_wh_per_km: Optional[float] = None
    ac_charging_kw: Optional[float] = None
    dc_charging_kw: Optional[float] = None
    dc_charging_time_hours: Optional[float] = None
    connector_type: str
    price_inr_lakh: Optional[float] = None
    top_speed_kmph: Optional[float] = None
    boot_space_litres: Optional[float] = None
    power_kw: Optional[float] = None
    year: Optional[int] = None
    parse_notes: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)


# ==============================================================================
# Charging Station Schemas
# ==============================================================================

class ChargingStationBase(BaseModel):
    name: str = Field(..., max_length=255)
    address: str = Field(..., max_length=255)
    city: str = Field(..., max_length=100)
    state: str = Field(..., max_length=100)
    country: str = Field("United States", max_length=100)
    postal_code: str = Field(..., max_length=20)
    status: str = Field("AVAILABLE", description="Station status: AVAILABLE, IN_USE, OFFLINE, PLANNED")
    is_public: bool = True
    access_hours: Optional[str] = Field(None, max_length=255)


class ChargingStationCreate(ChargingStationBase):
    latitude: float = Field(..., ge=-90.0, le=90.0)
    longitude: float = Field(..., ge=-180.0, le=180.0)
    network_id: Optional[UUID] = None


class ChargingStationUpdate(BaseModel):
    name: Optional[str] = Field(None, max_length=255)
    address: Optional[str] = Field(None, max_length=255)
    city: Optional[str] = Field(None, max_length=100)
    state: Optional[str] = Field(None, max_length=100)
    country: Optional[str] = Field(None, max_length=100)
    postal_code: Optional[str] = Field(None, max_length=20)
    latitude: Optional[float] = Field(None, ge=-90.0, le=90.0)
    longitude: Optional[float] = Field(None, ge=-180.0, le=180.0)
    status: Optional[str] = None
    is_public: Optional[bool] = None
    access_hours: Optional[str] = Field(None, max_length=255)
    network_id: Optional[UUID] = None


class ChargingStationResponse(ChargingStationBase):
    id: UUID
    network_id: Optional[UUID] = None
    latitude: float
    longitude: float
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class ChargingStationSearchResponse(ChargingStationResponse):
    distance_meters: Optional[float] = None


# ==============================================================================
# Pricing Architecture Schemas
# ==============================================================================

class PricingPolicyCreate(BaseModel):
    name: str = Field(..., max_length=100)
    billing_type: str = Field(..., description="PER_KWH, PER_MINUTE, FLAT_RATE, HYBRID")
    currency: str = Field("USD", max_length=3)
    price_per_kwh: Optional[float] = 0.0
    price_per_minute: Optional[float] = 0.0
    flat_fee: Optional[float] = 0.0
    idle_fee_per_minute: Optional[float] = 0.0
    rules: Optional[dict] = None


class PricingPolicyUpdate(BaseModel):
    name: Optional[str] = Field(None, max_length=100)
    billing_type: Optional[str] = None
    currency: Optional[str] = Field(None, max_length=3)
    price_per_kwh: Optional[float] = None
    price_per_minute: Optional[float] = None
    flat_fee: Optional[float] = None
    idle_fee_per_minute: Optional[float] = None
    rules: Optional[dict] = None


class PricingPolicyResponse(BaseModel):
    id: UUID
    name: str
    billing_type: str
    currency: str
    price_per_kwh: float
    price_per_minute: float
    flat_fee: float
    idle_fee_per_minute: float
    rules: Optional[dict] = None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class PriceComparisonRequest(BaseModel):
    latitude: float = Field(..., ge=-90.0, le=90.0)
    longitude: float = Field(..., ge=-180.0, le=180.0)
    radius_meters: float = Field(5000.0, gt=0.0, description="Search area radius in meters")
    kwh_needed: float = Field(..., gt=0.0, description="Amount of energy needed in kWh")
    duration_minutes: int = Field(..., gt=0, description="Estimated plug connection time in minutes")
    idle_minutes: int = Field(0, ge=0, description="Estimated duration in minutes remaining plugged in after charge completes")
    connector_type: Optional[str] = Field(None, description="Connector compatibility standard (e.g. CCS1, NACS)")


class CostBreakdown(BaseModel):
    connection_fee: float
    energy_cost: float
    time_cost: float
    idle_fee: float
    total_cost: float


class PriceComparisonResponse(BaseModel):
    station_id: UUID
    station_name: str
    address: str
    connector_id: UUID
    connector_type: str
    max_power_kw: float
    current_type: str
    distance_meters: Optional[float] = None
    currency: str
    estimated_cost: CostBreakdown


# ==============================================================================
# Crowdsourced Report Schemas
# ==============================================================================

class CrowdsourcedReportCreate(BaseModel):
    report_type: str = Field(..., description="Type: BROKEN_CONNECTOR, STATION_OFFLINE, INCORRECT_PRICING, ACCESS_BLOCKED, CHECK_IN")
    description: Optional[str] = Field(None, max_length=1000)
    rating: Optional[int] = Field(None, ge=1, le=5)
    reported_status: Optional[str] = Field(None, description="Station status check-in: WORKING, BROKEN, BUSY")
    queue_length: Optional[int] = Field(None, ge=0, description="Optional queue length count")
    photos: Optional[list[str]] = Field(default_factory=list, description="List of image URLs")
    comments: Optional[str] = Field(None, max_length=1000)


class CrowdsourcedReportResponse(BaseModel):
    id: UUID
    user_id: UUID
    station_id: UUID
    report_type: str
    description: Optional[str]
    rating: Optional[int]
    is_verified: bool
    reported_status: Optional[str]
    queue_length: Optional[int]
    photos: Optional[list[str]]
    comments: Optional[str]
    trust_score: float
    is_duplicate: bool
    moderation_status: str
    moderation_comment: Optional[str]
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class ReportModerate(BaseModel):
    moderation_status: str = Field(..., description="Action: APPROVED, REJECTED, FLAGGED")
    moderation_comment: Optional[str] = Field(None, max_length=1000)


