"""add_revenue_entries_table

Revision ID: 27b5b1c3819c
Revises: 87cb0b30506d
Create Date: 2026-12-17 18:08:49.759309

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '27b5b1c3819c'
down_revision: Union[str, Sequence[str], None] = '87cb0b30506d'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "revenue_entries",
        sa.Column("id", sa.Uuid(as_uuid=True), primary_key=True, nullable=False),
        sa.Column("user_id", sa.Uuid(as_uuid=True), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("creator_user_id", sa.Uuid(as_uuid=True), sa.ForeignKey("users.id", ondelete="SET NULL"), nullable=True),
        sa.Column("social_account_id", sa.Uuid(as_uuid=True), sa.ForeignKey("social_accounts.id", ondelete="SET NULL"), nullable=True),
        sa.Column("platform", sa.String(length=32), nullable=False),
        sa.Column("entry_type", sa.String(length=32), nullable=False),
        sa.Column("source", sa.String(length=40), nullable=False),
        sa.Column("title", sa.String(length=160), nullable=False),
        sa.Column("amount", sa.Numeric(precision=12, scale=2), nullable=False),
        sa.Column("currency", sa.String(length=10), nullable=False),
        sa.Column("status", sa.String(length=25), nullable=False),
        sa.Column("transaction_date", sa.Date(), nullable=False),
        sa.Column("details", sa.JSON(), nullable=True),
        sa.Column("notes", sa.Text(), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_revenue_entries_id", "revenue_entries", ["id"])
    op.create_index("ix_revenue_entries_user_id", "revenue_entries", ["user_id"])
    op.create_index("ix_revenue_entries_platform", "revenue_entries", ["platform"])
    op.create_index("ix_revenue_entries_source", "revenue_entries", ["source"])
    op.create_index("ix_revenue_entries_transaction_date", "revenue_entries", ["transaction_date"])

def downgrade() -> None:
    op.drop_table("revenue_entries")
