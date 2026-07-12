"""Fix connector_type enum spelling

Revision ID: 0006_fix_connector_type_enum
Revises: 0005_add_crowdsourced_reports_fields
Create Date: 2026-07-11 00:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy import text

# revision identifiers, used by Alembic.
revision: str = "0006_fix_connector_type_enum"
down_revision: Union[str, None] = "0005_add_crowdsourced_reports_fields"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    bind = op.get_bind()
    dialect_name = bind.dialect.name

    if dialect_name == "postgresql":
        op.execute(text("ALTER TYPE connector_type RENAME VALUE 'CHAdeMO' TO 'CHADEMO'"))

    op.execute(text("UPDATE vehicles SET connector_type = 'CHADEMO' WHERE connector_type = 'CHAdeMO'"))
    op.execute(text("UPDATE charging_connectors SET connector_type = 'CHADEMO' WHERE connector_type = 'CHAdeMO'"))


def downgrade() -> None:
    bind = op.get_bind()
    dialect_name = bind.dialect.name

    if dialect_name == "postgresql":
        op.execute(text("ALTER TYPE connector_type RENAME VALUE 'CHADEMO' TO 'CHAdeMO'"))

    op.execute(text("UPDATE vehicles SET connector_type = 'CHAdeMO' WHERE connector_type = 'CHADEMO'"))
    op.execute(text("UPDATE charging_connectors SET connector_type = 'CHAdeMO' WHERE connector_type = 'CHADEMO'"))
