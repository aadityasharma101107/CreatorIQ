from datetime import date, datetime
from uuid import uuid4

from sqlalchemy import Column, Date, DateTime, Float, ForeignKey, Index, Integer, String, Uuid
from sqlalchemy.orm import backref, relationship

from app.db.base import Base


class AudienceDemographic(Base):
    """
    Stores segmented audience demographic snapshots per connected social account
    for Module 4A (Deep Audience Demographics).
    """

    __tablename__ = "audience_demographics"

    id = Column(Uuid, primary_key=True, default=uuid4, index=True)
    social_account_id = Column(
        Uuid,
        ForeignKey("social_accounts.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    recorded_date = Column(Date, nullable=False, default=date.today, index=True)

    # Dimension classification[cite: 1, 7]:
    # "age_group" -> "18-24", "25-34", "35-44", "45-54", "55+"
    # "gender"    -> "Male", "Female", "Other"
    # "geography" -> "India", "United States", "United Kingdom", etc.
    # "peak_hour" -> "06:00", "09:00", "12:00", "15:00", "18:00", "21:00", "00:00"
    # "device"    -> "Mobile", "Desktop", "Tablet", "Smart TV"
    dimension_type = Column(String(32), nullable=False, index=True)
    dimension_key = Column(String(64), nullable=False)

    audience_count = Column(Integer, nullable=False, default=0)
    percentage = Column(Float, nullable=False, default=0.0)
    engagement_score = Column(Float, nullable=True, default=0.0)

    created_at = Column(DateTime, nullable=False, default=datetime.utcnow)

    social_account = relationship("SocialAccount", backref=backref("audience_demographics", cascade="all, delete-orphan"),)

    __table_args__ = (
        Index(
            "ix_audience_account_date_dim",
            "social_account_id",
            "recorded_date",
            "dimension_type",
        ),
    )