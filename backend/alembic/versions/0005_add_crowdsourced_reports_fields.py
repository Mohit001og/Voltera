"""Add crowdsourced reports fields

Revision ID: 0005_add_crowdsourced_reports_fields
Revises: 0004_add_pricing_rules
Create Date: 2026-07-09 10:41:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision: str = '0005_add_crowdsourced_reports_fields'
down_revision: Union[str, None] = '0004_add_pricing_rules'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # 1. Add reported_status column
    reported_status_enum = sa.Enum("WORKING", "BROKEN", "BUSY", name="reported_status")
    op.add_column(
        'crowdsourced_reports',
        sa.Column('reported_status', reported_status_enum, nullable=True)
    )

    # 2. Add queue_length column
    op.add_column(
        'crowdsourced_reports',
        sa.Column('queue_length', sa.Integer(), nullable=True)
    )

    # 3. Add photos column
    op.add_column(
        'crowdsourced_reports',
        sa.Column('photos', sa.JSON(), nullable=True)
    )

    # 4. Add comments column
    op.add_column(
        'crowdsourced_reports',
        sa.Column('comments', sa.Text(), nullable=True)
    )

    # 5. Add trust_score column
    op.add_column(
        'crowdsourced_reports',
        sa.Column('trust_score', sa.Numeric(precision=5, scale=2), nullable=False, server_default='50.00')
    )

    # 6. Add is_duplicate column
    op.add_column(
        'crowdsourced_reports',
        sa.Column('is_duplicate', sa.Boolean(), nullable=False, server_default=sa.text('false'))
    )

    # 7. Add moderation_status column
    moderation_status_enum = sa.Enum("PENDING", "APPROVED", "REJECTED", "FLAGGED", name="moderation_status")
    op.add_column(
        'crowdsourced_reports',
        sa.Column('moderation_status', moderation_status_enum, nullable=False, server_default='PENDING')
    )

    # 8. Add moderation_comment column
    op.add_column(
        'crowdsourced_reports',
        sa.Column('moderation_comment', sa.Text(), nullable=True)
    )


def downgrade() -> None:
    op.drop_column('crowdsourced_reports', 'moderation_comment')
    op.drop_column('crowdsourced_reports', 'moderation_status')
    op.drop_column('crowdsourced_reports', 'is_duplicate')
    op.drop_column('crowdsourced_reports', 'trust_score')
    op.drop_column('crowdsourced_reports', 'comments')
    op.drop_column('crowdsourced_reports', 'photos')
    op.drop_column('crowdsourced_reports', 'queue_length')
    op.drop_column('crowdsourced_reports', 'reported_status')
