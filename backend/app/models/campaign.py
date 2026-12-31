from datetime import datetime, timezone

from sqlalchemy import (
    Column,
    Date,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    String,
    Text,
    Uuid,
)
from sqlalchemy.orm import relationship

from app.db.base import Base


class Campaign(Base):
    __tablename__ = "campaigns"

    id = Column(Integer, primary_key=True, index=True)
    owner_id = Column(
        Uuid(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    title = Column(String(200), nullable=False)
    brand_name = Column(String(150), nullable=False)
    objective = Column(String(50), nullable=False, default="awareness")
    platform = Column(String(50), nullable=False, default="all")
    budget = Column(Float, nullable=False, default=0.0)
    spent = Column(Float, nullable=False, default=0.0)
    status = Column(String(30), nullable=False, default="draft", index=True)

    start_date = Column(Date, nullable=True)
    end_date = Column(Date, nullable=True)
    notes = Column(Text, nullable=True)

    created_at = Column(
        DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
    )

    creators = relationship(
        "CampaignCreator",
        back_populates="campaign",
        cascade="all, delete-orphan",
    )


class CampaignCreator(Base):
    __tablename__ = "campaign_creators"

    id = Column(Integer, primary_key=True, index=True)
    campaign_id = Column(
        Integer,
        ForeignKey("campaigns.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    creator_user_id = Column(
        Uuid(as_uuid=True),
        ForeignKey("users.id", ondelete="SET NULL"),
        nullable=True,
    )

    creator_name = Column(String(150), nullable=False)
    platform = Column(String(50), nullable=False, default="youtube")
    deliverable = Column(String(200), nullable=False)
    fee = Column(Float, nullable=False, default=0.0)
    status = Column(String(30), nullable=False, default="invited")

    created_at = Column(
        DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
    )

    campaign = relationship("Campaign", back_populates="creators")
