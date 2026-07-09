"""Initial schema setup

Revision ID: 0001_initial_schema
Revises: 
Create Date: 2026-07-08 14:40:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql
import geoalchemy2

# revision identifiers, used by Alembic.
revision: str = '0001_initial_schema'
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # 1. Enable PostGIS extension
    op.execute("CREATE EXTENSION IF NOT EXISTS postgis")

    # 2. Create tables
    # users
    op.create_table(
        'users',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('email', sa.String(length=255), nullable=False),
        sa.Column('hashed_password', sa.String(length=255), nullable=False),
        sa.Column('first_name', sa.String(length=100), nullable=True),
        sa.Column('last_name', sa.String(length=100), nullable=True),
        sa.Column(
            'role', 
            sa.Enum('ADMIN', 'OPERATOR', 'DRIVER', name='user_role'), 
            nullable=False,
            server_default='DRIVER'
        ),
        sa.Column('is_active', sa.Boolean(), nullable=False, server_default=sa.text('true')),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_users_email'), 'users', ['email'], unique=True)

    # vehicles
    op.create_table(
        'vehicles',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('user_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('make', sa.String(length=100), nullable=False),
        sa.Column('model', sa.String(length=100), nullable=False),
        sa.Column('year', sa.Integer(), nullable=False),
        sa.Column('battery_capacity_kwh', sa.Numeric(precision=5, scale=2), nullable=False),
        sa.Column('max_charge_power_kw', sa.Numeric(precision=5, scale=2), nullable=False),
        sa.Column(
            'connector_type', 
            sa.Enum('CCS1', 'CCS2', 'CHAdeMO', 'NACS', 'TYPE2', name='connector_type'), 
            nullable=False
        ),
        sa.Column('vin', sa.String(length=17), nullable=True),
        sa.Column('license_plate', sa.String(length=20), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('vin')
    )
    op.create_index(op.f('ix_vehicles_user_id'), 'vehicles', ['user_id'], unique=False)

    # charging_networks
    op.create_table(
        'charging_networks',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('name', sa.String(length=255), nullable=False),
        sa.Column('code', sa.String(length=50), nullable=False),
        sa.Column('website', sa.String(length=255), nullable=True),
        sa.Column('support_phone', sa.String(length=50), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_charging_networks_code'), 'charging_networks', ['code'], unique=True)
    op.create_index(op.f('ix_charging_networks_name'), 'charging_networks', ['name'], unique=True)

    # pricing_policies
    op.create_table(
        'pricing_policies',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('name', sa.String(length=100), nullable=False),
        sa.Column(
            'billing_type', 
            sa.Enum('PER_KWH', 'PER_MINUTE', 'FLAT_RATE', 'HYBRID', name='billing_type'), 
            nullable=False
        ),
        sa.Column('currency', sa.String(length=3), nullable=False, server_default='USD'),
        sa.Column('price_per_kwh', sa.Numeric(precision=6, scale=4), nullable=True, server_default='0.0000'),
        sa.Column('price_per_minute', sa.Numeric(precision=6, scale=4), nullable=True, server_default='0.0000'),
        sa.Column('flat_fee', sa.Numeric(precision=5, scale=2), nullable=True, server_default='0.00'),
        sa.Column('idle_fee_per_minute', sa.Numeric(precision=5, scale=2), nullable=True, server_default='0.00'),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )

    # charging_stations
    op.create_table(
        'charging_stations',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('network_id', postgresql.UUID(as_uuid=True), nullable=True),
        sa.Column('name', sa.String(length=255), nullable=False),
        sa.Column('address', sa.String(length=255), nullable=False),
        sa.Column('city', sa.String(length=100), nullable=False),
        sa.Column('state', sa.String(length=100), nullable=False),
        sa.Column('country', sa.String(length=100), nullable=False, server_default='United States'),
        sa.Column('postal_code', sa.String(length=20), nullable=False),
        sa.Column(
            'location', 
            geoalchemy2.types.Geometry(geometry_type='POINT', srid=4326, from_text='ST_GeomFromEWKT', name='geometry'), 
            nullable=False
        ),
        sa.Column(
            'status', 
            sa.Enum('AVAILABLE', 'IN_USE', 'OFFLINE', 'PLANNED', name='station_status'), 
            nullable=False, 
            server_default='AVAILABLE'
        ),
        sa.Column('is_public', sa.Boolean(), nullable=False, server_default=sa.text('true')),
        sa.Column('access_hours', sa.String(length=255), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.ForeignKeyConstraint(['network_id'], ['charging_networks.id'], ondelete='SET NULL'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_charging_stations_name'), 'charging_stations', ['name'], unique=False)
    op.create_index(op.f('ix_charging_stations_network_id'), 'charging_stations', ['network_id'], unique=False)

    # favorites
    op.create_table(
        'favorites',
        sa.Column('user_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('station_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.ForeignKeyConstraint(['station_id'], ['charging_stations.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('user_id', 'station_id')
    )

    # charging_connectors
    op.create_table(
        'charging_connectors',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('station_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('pricing_id', postgresql.UUID(as_uuid=True), nullable=True),
        sa.Column('identifier', sa.String(length=50), nullable=False),
        sa.Column(
            'connector_type', 
            sa.Enum('CCS1', 'CCS2', 'CHAdeMO', 'NACS', 'TYPE2', name='connector_type'), 
            nullable=False
        ),
        sa.Column('max_power_kw', sa.Numeric(precision=5, scale=2), nullable=False),
        sa.Column(
            'current_type', 
            sa.Enum('AC', 'DC', name='current_type'), 
            nullable=False
        ),
        sa.Column('voltage_v', sa.Integer(), nullable=True),
        sa.Column('amperage_a', sa.Integer(), nullable=True),
        sa.Column(
            'status', 
            sa.Enum('AVAILABLE', 'OCCUPIED', 'FAULTY', 'UNKNOWN', name='connector_status'), 
            nullable=False, 
            server_default='AVAILABLE'
        ),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.ForeignKeyConstraint(['pricing_id'], ['pricing_policies.id'], ondelete='SET NULL'),
        sa.ForeignKeyConstraint(['station_id'], ['charging_stations.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_charging_connectors_station_id'), 'charging_connectors', ['station_id'], unique=False)
    op.create_index(op.f('ix_charging_connectors_pricing_id'), 'charging_connectors', ['pricing_id'], unique=False)
    # unique constraint on station and connector code name
    op.create_index('idx_station_connector_uniq', 'charging_connectors', ['station_id', 'identifier'], unique=True)

    # charging_sessions
    op.create_table(
        'charging_sessions',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('user_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('vehicle_id', postgresql.UUID(as_uuid=True), nullable=True),
        sa.Column('connector_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column(
            'status', 
            sa.Enum('STARTED', 'CHARGING', 'COMPLETED', 'FAILED', name='session_status'), 
            nullable=False, 
            server_default='STARTED'
        ),
        sa.Column('start_time', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column('end_time', sa.DateTime(timezone=True), nullable=True),
        sa.Column('kwh_delivered', sa.Numeric(precision=6, scale=3), nullable=False, server_default='0.000'),
        sa.Column('energy_cost', sa.Numeric(precision=6, scale=2), nullable=False, server_default='0.00'),
        sa.Column('idle_cost', sa.Numeric(precision=6, scale=2), nullable=False, server_default='0.00'),
        sa.Column('total_cost', sa.Numeric(precision=6, scale=2), nullable=False, server_default='0.00'),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.ForeignKeyConstraint(['connector_id'], ['charging_connectors.id'], ondelete='RESTRICT'),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ondelete='RESTRICT'),
        sa.ForeignKeyConstraint(['vehicle_id'], ['vehicles.id'], ondelete='SET NULL'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_charging_sessions_connector_id'), 'charging_sessions', ['connector_id'], unique=False)
    op.create_index(op.f('ix_charging_sessions_user_id'), 'charging_sessions', ['user_id'], unique=False)
    op.create_index(op.f('ix_charging_sessions_vehicle_id'), 'charging_sessions', ['vehicle_id'], unique=False)

    # crowdsourced_reports
    op.create_table(
        'crowdsourced_reports',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('user_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('station_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column(
            'report_type', 
            sa.Enum('BROKEN_CONNECTOR', 'STATION_OFFLINE', 'INCORRECT_PRICING', 'ACCESS_BLOCKED', 'CHECK_IN', name='report_type'), 
            nullable=False
        ),
        sa.Column('description', sa.Text(), nullable=True),
        sa.Column('rating', sa.Integer(), nullable=True),
        sa.Column('is_verified', sa.Boolean(), nullable=False, server_default=sa.text('false')),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.ForeignKeyConstraint(['station_id'], ['charging_stations.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_crowdsourced_reports_station_id'), 'crowdsourced_reports', ['station_id'], unique=False)
    op.create_index(op.f('ix_crowdsourced_reports_user_id'), 'crowdsourced_reports', ['user_id'], unique=False)

    # trip_histories
    op.create_table(
        'trip_histories',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('user_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('vehicle_id', postgresql.UUID(as_uuid=True), nullable=True),
        sa.Column('name', sa.String(length=255), nullable=False, server_default='New Trip Route'),
        sa.Column(
            'start_location', 
            geoalchemy2.types.Geometry(geometry_type='POINT', srid=4326, from_text='ST_GeomFromEWKT', name='geometry'), 
            nullable=False
        ),
        sa.Column(
            'end_location', 
            geoalchemy2.types.Geometry(geometry_type='POINT', srid=4326, from_text='ST_GeomFromEWKT', name='geometry'), 
            nullable=False
        ),
        sa.Column('distance_miles', sa.Numeric(precision=6, scale=2), nullable=True),
        sa.Column('duration_seconds', sa.Integer(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['vehicle_id'], ['vehicles.id'], ondelete='SET NULL'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_trip_histories_user_id'), 'trip_histories', ['user_id'], unique=False)
    op.create_index(op.f('ix_trip_histories_vehicle_id'), 'trip_histories', ['vehicle_id'], unique=False)

    # trip_waypoints
    op.create_table(
        'trip_waypoints',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('trip_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('station_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('sequence_order', sa.Integer(), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.ForeignKeyConstraint(['station_id'], ['charging_stations.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['trip_id'], ['trip_histories.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_trip_waypoints_station_id'), 'trip_waypoints', ['station_id'], unique=False)
    op.create_index(op.f('ix_trip_waypoints_trip_id'), 'trip_waypoints', ['trip_id'], unique=False)
    op.create_index('idx_trip_waypoint_seq', 'trip_waypoints', ['trip_id', 'sequence_order'], unique=True)


def downgrade() -> None:
    op.drop_table('trip_waypoints')
    op.drop_table('trip_histories')
    op.drop_table('crowdsourced_reports')
    op.drop_table('charging_sessions')
    op.drop_table('charging_connectors')
    op.drop_table('favorites')
    op.drop_table('charging_stations')
    op.drop_table('pricing_policies')
    op.drop_table('charging_networks')
    op.drop_table('vehicles')
    op.drop_table('users')

    # Drop enums and PostGIS extensions (Postgres specific)
    sa.Enum(name='user_role').drop(op.get_bind(), checkfirst=True)
    sa.Enum(name='connector_type').drop(op.get_bind(), checkfirst=True)
    sa.Enum(name='station_status').drop(op.get_bind(), checkfirst=True)
    sa.Enum(name='billing_type').drop(op.get_bind(), checkfirst=True)
    sa.Enum(name='current_type').drop(op.get_bind(), checkfirst=True)
    sa.Enum(name='connector_status').drop(op.get_bind(), checkfirst=True)
    sa.Enum(name='session_status').drop(op.get_bind(), checkfirst=True)
    sa.Enum(name='report_type').drop(op.get_bind(), checkfirst=True)
    
    op.execute("DROP EXTENSION IF EXISTS postgis")
