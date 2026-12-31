import uuid
from datetime import datetime, timezone
from enum import Enum

from sqlalchemy import (
    Column,
    Date,
    DateTime,
    ForeignKey,
    JSON,
    Numeric,
    String,
    Text,
    Uuid,
)

from app.db.base import Base


class RevenueSource(str, Enum):
    SPONSORSHIP = "sponsorship"
    AD_REVENUE = "ad_revenue"
    AFFILIATE = "affiliate"
    BRAND_COLLABORATION = "brand_collaboration"
    SUBSCRIPTION = "subscription"


class RevenueStatus(str, Enum):
    PENDING = "pending"
    CONFIRMED = "confirmed"
    PAID = "paid"
    CANCELLED = "cancelled"


class RevenueEntryType(str, Enum):
    EARNING = "earning"                      # Creator logging incoming revenue
    SPONSORSHIP_ISSUED = "sponsorship_issued"  # Agency / Marketing team issuing a sponsorship


class RevenueEntry(Base):
    __tablename__ = "revenue_entries"

    id = Column(Uuid(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    user_id = Column(
        Uuid(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    creator_user_id = Column(
        Uuid(as_uuid=True),
        ForeignKey("users.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    social_account_id = Column(
        Uuid(as_uuid=True),
        ForeignKey("social_accounts.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )

    platform = Column(String(32), nullable=False, index=True)
    entry_type = Column(String(32), default=RevenueEntryType.EARNING.value, nullable=False, index=True)
    source = Column(String(40), nullable=False, index=True)
    title = Column(String(160), nullable=False)
    amount = Column(Numeric(12, 2), nullable=False)
    currency = Column(String(10), default="USD", nullable=False)
    status = Column(String(25), default=RevenueStatus.CONFIRMED.value, nullable=False, index=True)
    transaction_date = Column(Date, nullable=False, index=True)

    # Stores custom form fields based on selected source
    details = Column(JSON, nullable=True, default=dict)
    notes = Column(Text, nullable=True)

    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )
    updated_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

