from datetime import datetime, timezone

from sqlalchemy import (
    Column,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    String,
    Text,
    Uuid,
)

from app.db.base import Base


class RosterEntry(Base):
    __tablename__ = "agency_roster"

    id = Column(Integer, primary_key=True, index=True)
    agency_id = Column(
        Uuid(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    creator_user_id = Column(
        Uuid(as_uuid=True),
        ForeignKey("users.id", ondelete="SET NULL"),
        nullable=True,
    )

    creator_name = Column(String(150), nullable=False)
    handle = Column(String(120), nullable=False)
    email = Column(String(255), nullable=True)
    primary_platform = Column(String(50), nullable=False, default="youtube", index=True)
    niche = Column(String(100), nullable=True)

    followers_count = Column(Integer, nullable=False, default=0)
    avg_engagement_rate = Column(Float, nullable=False, default=0.0)
    base_rate = Column(Float, nullable=False, default=0.0)
    commission_pct = Column(Float, nullable=False, default=15.0)
    status = Column(String(30), nullable=False, default="active", index=True)
    notes = Column(Text, nullable=True)

    created_at = Column(
        DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
    )
