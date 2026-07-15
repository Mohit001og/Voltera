import uuid
from datetime import datetime
from sqlalchemy import (
    Column,
    String,
    DateTime,
    Boolean,
    ForeignKey,
    Numeric,
    Integer,
    Text,
    Enum,
    Table,
    func,
    Index,
    JSON,
    UUID,
)
from sqlalchemy.orm import relationship
from geoalchemy2 import Geometry

from app.core.database import Base

# ==============================================================================
# Many-to-Many Join Tables / Associations
# ==============================================================================

# User Favorite Stations
favorites = Table(
    "favorites",
    Base.metadata,
    Column("user_id", UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), primary_key=True),
    Column("station_id", UUID(as_uuid=True), ForeignKey("charging_stations.id", ondelete="CASCADE"), primary_key=True),
    Column("created_at", DateTime(timezone=True), server_default=func.now(), nullable=False),
)


# ==============================================================================
# Model Definitions
# ==============================================================================

class UserModel(Base):
    """Users of the platform (Drivers, Network Operators, Administrators)."""
    __tablename__ = "users"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    email = Column(String(255), nullable=False, unique=True, index=True)
    hashed_password = Column(String(255), nullable=False)
    first_name = Column(String(100), nullable=True)
    last_name = Column(String(100), nullable=True)
    role = Column(
        Enum("ADMIN", "OPERATOR", "DRIVER", name="user_role"),
        nullable=False,
        default="DRIVER",
    )
    is_active = Column(Boolean, default=True, nullable=False)
    is_verified = Column(Boolean, default=False, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)

    # Relationships
    vehicles = relationship("VehicleModel", back_populates="owner", cascade="all, delete-orphan")
    sessions = relationship("ChargingSessionModel", back_populates="user")
    reports = relationship("CrowdsourcedReportModel", back_populates="user")
    trips = relationship("TripHistoryModel", back_populates="user")
    refresh_tokens = relationship("RefreshTokenModel", back_populates="user", cascade="all, delete-orphan")
    favorite_stations = relationship(
        "ChargingStationModel",
        secondary=favorites,
        back_populates="favorited_by",
    )


class RefreshTokenModel(Base):
    """Stores active refresh tokens for JWT session tracking and revocation capabilities."""
    __tablename__ = "refresh_tokens"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    token = Column(String(128), nullable=False, unique=True, index=True)
    expires_at = Column(DateTime(timezone=True), nullable=False)
    is_revoked = Column(Boolean, default=False, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    # Relationships
    user = relationship("UserModel", back_populates="refresh_tokens")


class SecurityTokenModel(Base):
    """Stores one-time security tokens for email verification and password reset."""
    __tablename__ = "security_tokens"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    token_hash = Column(String(128), nullable=False, unique=True, index=True)
    token_type = Column(
        Enum("EMAIL_VERIFICATION", "PASSWORD_RESET", name="security_token_type"),
        nullable=False,
        index=True,
    )
    expires_at = Column(DateTime(timezone=True), nullable=False)
    consumed_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    token_metadata = Column(JSON, nullable=True)

    user = relationship("UserModel")



class VehicleModel(Base):
    """Electric Vehicles registered by users to track specs and compatible connectors."""
    __tablename__ = "vehicles"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    make = Column(String(100), nullable=False)
    model = Column(String(100), nullable=False)
    year = Column(Integer, nullable=False)
    battery_capacity_kwh = Column(Numeric(5, 2), nullable=False) # e.g. 999.99 kWh max
    max_charge_power_kw = Column(Numeric(5, 2), nullable=False)   # e.g. 350.00 kW max
    connector_type = Column(
        Enum("CCS1", "CCS2", "CHADEMO", "NACS", "TYPE2", name="connector_type"),
        nullable=False,
    )
    vin = Column(String(17), nullable=True, unique=True)
    license_plate = Column(String(20), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)

    # Relationships
    owner = relationship("UserModel", back_populates="vehicles")
    sessions = relationship("ChargingSessionModel", back_populates="vehicle")
    trips = relationship("TripHistoryModel", back_populates="vehicle")


class ChargingNetworkModel(Base):
    """Charging networks operating groups of stations (e.g. Tesla Supercharger, ChargePoint, EVgo)."""
    __tablename__ = "charging_networks"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    external_id = Column(String(100), nullable=True, unique=True, index=True)
    name = Column(String(255), nullable=False, unique=True, index=True)
    code = Column(String(50), nullable=False, unique=True, index=True) # e.g. "TSLA", "CHRG"
    website = Column(String(255), nullable=True)
    support_phone = Column(String(50), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)

    # Relationships
    stations = relationship("ChargingStationModel", back_populates="network")


class ChargingStationModel(Base):
    """Physical locations containing one or more charging plugs/connectors."""
    __tablename__ = "charging_stations"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    external_id = Column(String(100), nullable=True, unique=True, index=True)
    network_id = Column(UUID(as_uuid=True), ForeignKey("charging_networks.id", ondelete="SET NULL"), nullable=True, index=True)
    name = Column(String(255), nullable=False, index=True)
    address = Column(String(255), nullable=False)
    city = Column(String(100), nullable=False)
    state = Column(String(100), nullable=False)
    country = Column(String(100), nullable=False, default="India")
    postal_code = Column(String(20), nullable=False)
    
    # PostGIS spatial location coordinates (Longitude, Latitude)
    # Using spatial index 'GIST' for performance
    location = Column(Geometry(geometry_type="POINT", srid=4326), nullable=False)
    
    status = Column(
        Enum("AVAILABLE", "IN_USE", "OFFLINE", "PLANNED", name="station_status"),
        nullable=False,
        default="AVAILABLE",
    )
    is_public = Column(Boolean, default=True, nullable=False)
    access_hours = Column(String(255), nullable=True) # e.g., "24/7", "8 AM - 10 PM"
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)

    # Relationships
    network = relationship("ChargingNetworkModel", back_populates="stations")
    connectors = relationship("ChargingConnectorModel", back_populates="station", cascade="all, delete-orphan")
    reports = relationship("CrowdsourcedReportModel", back_populates="station", cascade="all, delete-orphan")
    favorited_by = relationship(
        "UserModel",
        secondary=favorites,
        back_populates="favorite_stations",
    )
    waypoints = relationship("TripWaypointModel", back_populates="station")

    # Spatial Index
    __table_args__ = (
        Index("idx_stations_location", "location", postgresql_using="gist"),
    )


class PricingPolicyModel(Base):
    """Pricing configurations that define cost metrics for electricity consumption and usage time."""
    __tablename__ = "pricing_policies"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(100), nullable=False)
    billing_type = Column(
        Enum("PER_KWH", "PER_MINUTE", "FLAT_RATE", "HYBRID", name="billing_type"),
        nullable=False,
    )
    currency = Column(String(3), nullable=False, default="INR")
    price_per_kwh = Column(Numeric(6, 4), nullable=True, default=0.0000)
    price_per_minute = Column(Numeric(6, 4), nullable=True, default=0.0000)
    flat_fee = Column(Numeric(5, 2), nullable=True, default=0.00)             # session connection fee
    idle_fee_per_minute = Column(Numeric(5, 2), nullable=True, default=0.00)  # fee after battery completes charging
    rules = Column(JSON, nullable=True) # Extensible pricing rules (JSONB on PostgreSQL)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)

    # Relationships
    connectors = relationship("ChargingConnectorModel", back_populates="pricing")


class ChargingConnectorModel(Base):
    """Specific physical nozzles/plugs supporting individual charging sessions."""
    __tablename__ = "charging_connectors"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    station_id = Column(UUID(as_uuid=True), ForeignKey("charging_stations.id", ondelete="CASCADE"), nullable=False, index=True)
    pricing_id = Column(UUID(as_uuid=True), ForeignKey("pricing_policies.id", ondelete="SET NULL"), nullable=True, index=True)
    identifier = Column(String(50), nullable=False) # e.g. "Charger 1A", "Plug 2"
    connector_type = Column(
        Enum("CCS1", "CCS2", "CHADEMO", "NACS", "TYPE2", name="connector_type"),
        nullable=False,
    )
    max_power_kw = Column(Numeric(5, 2), nullable=False) # Power capability (e.g. 150.00 kW, 350.00 kW)
    current_type = Column(
        Enum("AC", "DC", name="current_type"),
        nullable=False,
    )
    voltage_v = Column(Integer, nullable=True)
    amperage_a = Column(Integer, nullable=True)
    status = Column(
        Enum("AVAILABLE", "OCCUPIED", "FAULTY", "UNKNOWN", name="connector_status"),
        nullable=False,
        default="AVAILABLE",
    )
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)

    # Relationships
    station = relationship("ChargingStationModel", back_populates="connectors")
    pricing = relationship("PricingPolicyModel", back_populates="connectors")
    sessions = relationship("ChargingSessionModel", back_populates="connector")

    # Index for unique identifiers per station
    __table_args__ = (
        Index("idx_station_connector_uniq", "station_id", "identifier", unique=True),
    )


class VehicleCatalogModel(Base):
    """Public vehicle catalog populated from the India EV dataset."""
    __tablename__ = "vehicle_catalog"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    make = Column(String(100), nullable=False, index=True)
    model = Column(String(100), nullable=False, index=True)
    variant = Column(String(150), nullable=True)
    body_type = Column(String(100), nullable=True)
    battery_capacity_kwh = Column(Numeric(6, 2), nullable=True)
    usable_battery_kwh = Column(Numeric(6, 2), nullable=True)
    range_km = Column(Numeric(6, 1), nullable=True)
    real_world_range_km = Column(Numeric(6, 1), nullable=True)
    efficiency_wh_per_km = Column(Numeric(8, 1), nullable=True)
    ac_charging_kw = Column(Numeric(6, 2), nullable=True)
    dc_charging_kw = Column(Numeric(6, 2), nullable=True)
    dc_charging_time_hours = Column(Numeric(6, 2), nullable=True)
    connector_type = Column(
        Enum("CCS1", "CCS2", "CHADEMO", "NACS", "TYPE2", name="vehicle_catalog_connector_type"),
        nullable=False,
        default="CCS2",
    )
    price_inr_lakh = Column(Numeric(8, 2), nullable=True)
    top_speed_kmph = Column(Numeric(6, 1), nullable=True)
    boot_space_litres = Column(Numeric(6, 1), nullable=True)
    power_kw = Column(Numeric(8, 2), nullable=True)
    year = Column(Integer, nullable=True)
    raw_source = Column(JSON, nullable=True)
    parse_notes = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)

    __table_args__ = (
        Index("idx_vehicle_catalog_make_model", "make", "model", unique=True),
    )


class ChargingSessionModel(Base):
    """Individual charging history tracking logs."""
    __tablename__ = "charging_sessions"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="RESTRICT"), nullable=False, index=True)
    vehicle_id = Column(UUID(as_uuid=True), ForeignKey("vehicles.id", ondelete="SET NULL"), nullable=True, index=True)
    connector_id = Column(UUID(as_uuid=True), ForeignKey("charging_connectors.id", ondelete="RESTRICT"), nullable=False, index=True)
    status = Column(
        Enum("STARTED", "CHARGING", "COMPLETED", "FAILED", name="session_status"),
        nullable=False,
        default="STARTED",
    )
    start_time = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    end_time = Column(DateTime(timezone=True), nullable=True)
    
    # Delivered telemetry
    kwh_delivered = Column(Numeric(6, 3), default=0.000, nullable=False) # energy capacity
    
    # Cost breakdowns
    energy_cost = Column(Numeric(6, 2), default=0.00, nullable=False)
    idle_cost = Column(Numeric(6, 2), default=0.00, nullable=False)
    total_cost = Column(Numeric(6, 2), default=0.00, nullable=False)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)

    # Relationships
    user = relationship("UserModel", back_populates="sessions")
    vehicle = relationship("VehicleModel", back_populates="sessions")
    connector = relationship("ChargingConnectorModel", back_populates="sessions")


class CrowdsourcedReportModel(Base):
    """User-submitted check-ins, reporting offline chargers, broken equipment, or incorrect tariffs."""
    __tablename__ = "crowdsourced_reports"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    station_id = Column(UUID(as_uuid=True), ForeignKey("charging_stations.id", ondelete="CASCADE"), nullable=False, index=True)
    report_type = Column(
        Enum("BROKEN_CONNECTOR", "STATION_OFFLINE", "INCORRECT_PRICING", "ACCESS_BLOCKED", "CHECK_IN", name="report_type"),
        nullable=False,
    )
    description = Column(Text, nullable=True)
    rating = Column(Integer, nullable=True) # User rating (e.g. 1 to 5 stars)
    is_verified = Column(Boolean, default=False, nullable=False)
    
    # Crowdsourced enhancements
    reported_status = Column(
        Enum("WORKING", "BROKEN", "BUSY", name="reported_status"),
        nullable=True,
    )
    queue_length = Column(Integer, nullable=True)
    photos = Column(JSON, nullable=True) # JSON array of image URLs
    comments = Column(Text, nullable=True)
    trust_score = Column(Numeric(5, 2), default=50.00, nullable=False)
    is_duplicate = Column(Boolean, default=False, nullable=False)
    moderation_status = Column(
        Enum("PENDING", "APPROVED", "REJECTED", "FLAGGED", name="moderation_status"),
        nullable=False,
        default="PENDING",
    )
    moderation_comment = Column(Text, nullable=True)

    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    # Relationships
    user = relationship("UserModel", back_populates="reports")
    station = relationship("ChargingStationModel", back_populates="reports")


class TripHistoryModel(Base):
    """Users' planned or completed travel routes, detailing endpoints and vehicle metrics."""
    __tablename__ = "trip_histories"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    vehicle_id = Column(UUID(as_uuid=True), ForeignKey("vehicles.id", ondelete="SET NULL"), nullable=True, index=True)
    name = Column(String(255), nullable=False, default="New Trip Route")
    
    # Start and End PostGIS locations
    start_location = Column(Geometry(geometry_type="POINT", srid=4326), nullable=False)
    end_location = Column(Geometry(geometry_type="POINT", srid=4326), nullable=False)
    
    distance_miles = Column(Numeric(6, 2), nullable=True)
    duration_seconds = Column(Integer, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)

    # Relationships
    user = relationship("UserModel", back_populates="trips")
    vehicle = relationship("VehicleModel", back_populates="trips")
    waypoints = relationship("TripWaypointModel", back_populates="trip", cascade="all, delete-orphan")


class TripWaypointModel(Base):
    """Charging station waypoints embedded sequentially along trip histories."""
    __tablename__ = "trip_waypoints"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    trip_id = Column(UUID(as_uuid=True), ForeignKey("trip_histories.id", ondelete="CASCADE"), nullable=False, index=True)
    station_id = Column(UUID(as_uuid=True), ForeignKey("charging_stations.id", ondelete="CASCADE"), nullable=False, index=True)
    sequence_order = Column(Integer, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    # Relationships
    trip = relationship("TripHistoryModel", back_populates="waypoints")
    station = relationship("ChargingStationModel", back_populates="waypoints")

    # Index for ordering constraint integrity
    __table_args__ = (
        Index("idx_trip_waypoint_seq", "trip_id", "sequence_order", unique=True),
    )
