import uuid
from datetime import datetime, timezone

from sqlalchemy import (
    Column,
    Date,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    String,
    Uuid,
)
from sqlalchemy.orm import relationship

from app.db.base import Base


class ContentItem(Base):
    __tablename__ = "content_items"

    id = Column(Uuid(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    social_account_id = Column(
        Uuid(as_uuid=True),
        ForeignKey("social_accounts.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    platform = Column(String(32), nullable=False, index=True)
    title = Column(String(255), nullable=False)
    content_type = Column(String(50), nullable=False)  # e.g., Video, Short, Reel, Post, Thread
    published_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
        index=True,
    )

    # Core cross-platform performance metrics
    views = Column(Integer, default=0, nullable=False)
    likes = Column(Integer, default=0, nullable=False)
    comments = Column(Integer, default=0, nullable=False)
    shares = Column(Integer, default=0, nullable=False)
    watch_time_hours = Column(Float, default=0.0, nullable=False)
    engagement_rate = Column(Float, default=0.0, nullable=False)  # Percentage (e.g., 6.45)

    social_account = relationship("SocialAccount", back_populates="content_items")


class DailyMetric(Base):
    __tablename__ = "daily_metrics"

    id = Column(Uuid(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    social_account_id = Column(
        Uuid(as_uuid=True),
        ForeignKey("social_accounts.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    platform = Column(String(32), nullable=False, index=True)
    metric_date = Column(Date, nullable=False, index=True)

    views = Column(Integer, default=0, nullable=False)
    engagements = Column(Integer, default=0, nullable=False)  # likes + comments + shares
    followers_gained = Column(Integer, default=0, nullable=False)

    social_account = relationship("SocialAccount", back_populates="daily_metrics")