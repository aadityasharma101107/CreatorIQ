from datetime import datetime
from uuid import uuid4

from sqlalchemy import Column, DateTime, Float, ForeignKey, Index, Integer, String, Uuid
from sqlalchemy.orm import backref, relationship

from app.db.base import Base


class HashtagMetric(Base):
    """
    Stores hashtag performance and trend velocity metrics per connected
    social account for Module 4 (Growth & Trend Analysis).
    """

    __tablename__ = "hashtag_metrics"

    id = Column(Uuid, primary_key=True, default=uuid4, index=True)
    social_account_id = Column(
        Uuid,
        ForeignKey("social_accounts.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    platform = Column(String(32), nullable=False, index=True)
    hashtag = Column(String(100), nullable=False, index=True)

    # Aggregated hashtag performance metrics
    post_count = Column(Integer, nullable=False, default=0)
    total_reach = Column(Integer, nullable=False, default=0)
    avg_engagement_rate = Column(Float, nullable=False, default=0.0)
    growth_pct = Column(Float, nullable=False, default=0.0)

    # Trend classification: "Rising" | "Stable" | "Saturated"
    trend_status = Column(String(24), nullable=False, default="Stable")

    updated_at = Column(DateTime, nullable=False, default=datetime.utcnow)

    social_account = relationship("SocialAccount", backref=backref("hashtag_metrics", cascade="all, delete-orphan"),)

    __table_args__ = (
        Index(
            "ix_hashtag_account_platform",
            "social_account_id",
            "platform",
        ),
    )