"""add is_active and updated_at to social_accounts

Revision ID: 3d6f59d4aa7e
Revises:
Create Date: 2026-12-12 14:58:56.496633

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = "3d6f59d4aa7e"
down_revision: Union[str, Sequence[str], None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Extend social_accounts for multi-account selection without dropping existing tables."""
    op.add_column(
        "social_accounts",
        sa.Column(
            "is_active",
            sa.Boolean(),
            server_default=sa.text("0"),
            nullable=False,
        ),
    )
    op.add_column(
        "social_accounts",
        sa.Column(
            "updated_at",
            sa.DateTime(timezone=True),
            server_default=sa.func.now(),
            nullable=False,
        ),
    )

    # Replace old (user_id, platform) unique index with (user_id, platform, platform_account_id)
    # Note: In MySQL InnoDB, a foreign key on user_id may use uq_user_platform;
    # if dropping uq_user_platform fails due to an FK, create the new unique index first
    # and check `SHOW INDEX FROM social_accounts;` in MySQL.
    op.create_unique_constraint(
        "uq_user_platform_account",
        "social_accounts",
        ["user_id", "platform", "platform_account_id"],
    )


def downgrade() -> None:
    """Revert social_accounts multi-account extensions."""
    op.drop_constraint(
        "uq_user_platform_account",
        "social_accounts",
        type_="unique",
    )
    op.drop_column("social_accounts", "updated_at")
    op.drop_column("social_accounts", "is_active")