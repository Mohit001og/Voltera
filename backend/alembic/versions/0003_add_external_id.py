"""Add external_id columns

Revision ID: 0003_add_external_id
Revises: 0002_add_auth_fields
Create Date: 2026-07-08 16:40:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision: str = '0003_add_external_id'
down_revision: Union[str, None] = '0002_add_auth_fields'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # Add external_id to charging_networks
    op.add_column(
        'charging_networks',
        sa.Column('external_id', sa.String(length=100), nullable=True)
    )
    op.create_index(
        op.f('ix_charging_networks_external_id'), 
        'charging_networks', 
        ['external_id'], 
        unique=True
    )

    # Add external_id to charging_stations
    op.add_column(
        'charging_stations',
        sa.Column('external_id', sa.String(length=100), nullable=True)
    )
    op.create_index(
        op.f('ix_charging_stations_external_id'), 
        'charging_stations', 
        ['external_id'], 
        unique=True
    )


def downgrade() -> None:
    # Remove from charging_stations
    op.drop_index(op.f('ix_charging_stations_external_id'), table_name='charging_stations')
    op.drop_column('charging_stations', 'external_id')

    # Remove from charging_networks
    op.drop_index(op.f('ix_charging_networks_external_id'), table_name='charging_networks')
    op.drop_column('charging_networks', 'external_id')
