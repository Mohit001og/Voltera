"""add vehicle_catalog table

Revision ID: 0007_add_vehicle_catalog_table
Revises: 0006_fix_connector_type_enum
Create Date: 2026-07-15 00:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = "0007_add_vehicle_catalog_table"
down_revision: Union[str, None] = "0006_fix_connector_type_enum"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


vehicle_catalog_connector_type = sa.Enum(
    "CCS1",
    "CCS2",
    "CHADEMO",
    "NACS",
    "TYPE2",
    name="vehicle_catalog_connector_type",
)


def upgrade() -> None:
    op.create_table(
        "vehicle_catalog",
        sa.Column("id", sa.UUID(as_uuid=True), primary_key=True, nullable=False),
        sa.Column("make", sa.String(length=100), nullable=False),
        sa.Column("model", sa.String(length=100), nullable=False),
        sa.Column("variant", sa.String(length=150), nullable=True),
        sa.Column("body_type", sa.String(length=100), nullable=True),
        sa.Column("battery_capacity_kwh", sa.Numeric(6, 2), nullable=True),
        sa.Column("usable_battery_kwh", sa.Numeric(6, 2), nullable=True),
        sa.Column("range_km", sa.Numeric(6, 1), nullable=True),
        sa.Column("real_world_range_km", sa.Numeric(6, 1), nullable=True),
        sa.Column("efficiency_wh_per_km", sa.Numeric(8, 1), nullable=True),
        sa.Column("ac_charging_kw", sa.Numeric(6, 2), nullable=True),
        sa.Column("dc_charging_kw", sa.Numeric(6, 2), nullable=True),
        sa.Column("dc_charging_time_hours", sa.Numeric(6, 2), nullable=True),
        sa.Column("connector_type", vehicle_catalog_connector_type, nullable=False, server_default="CCS2"),
        sa.Column("price_inr_lakh", sa.Numeric(8, 2), nullable=True),
        sa.Column("top_speed_kmph", sa.Numeric(6, 1), nullable=True),
        sa.Column("boot_space_litres", sa.Numeric(6, 1), nullable=True),
        sa.Column("power_kw", sa.Numeric(8, 2), nullable=True),
        sa.Column("year", sa.Integer, nullable=True),
        sa.Column("raw_source", sa.JSON, nullable=True),
        sa.Column("parse_notes", sa.Text, nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("idx_vehicle_catalog_make_model", "vehicle_catalog", ["make", "model"], unique=True)


def downgrade() -> None:
    op.drop_index("idx_vehicle_catalog_make_model", table_name="vehicle_catalog")
    op.drop_table("vehicle_catalog")
    vehicle_catalog_connector_type.drop(op.get_bind(), checkfirst=True)
