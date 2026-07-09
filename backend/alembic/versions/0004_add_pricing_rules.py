"""Add rules column to pricing policies

Revision ID: 0004_add_pricing_rules
Revises: 0003_add_external_id
Create Date: 2026-07-08 17:35:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision: str = '0004_add_pricing_rules'
down_revision: Union[str, None] = '0003_add_external_id'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # Add rules column of type JSON
    # Note: On PostgreSQL, this will compile to JSON, which can store arbitrary JSON values.
    op.add_column(
        'pricing_policies',
        sa.Column('rules', sa.JSON(), nullable=True)
    )


def downgrade() -> None:
    op.drop_column('pricing_policies', 'rules')
