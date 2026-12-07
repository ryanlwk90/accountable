"""Add created_by and updated_by attribution columns.

Revision ID: 0003
Revises: 0002
"""

import sqlalchemy as sa
from alembic import op

revision = "0003"
down_revision = "0002"
branch_labels = None
depends_on = None

TABLES = ["organizations", "contacts", "deals", "activities"]


def upgrade() -> None:
    for table in TABLES:
        op.add_column(table, sa.Column("created_by", sa.Text(), nullable=True))
        op.add_column(table, sa.Column("updated_by", sa.Text(), nullable=True))


def downgrade() -> None:
    for table in TABLES:
        op.drop_column(table, "updated_by")
        op.drop_column(table, "created_by")
