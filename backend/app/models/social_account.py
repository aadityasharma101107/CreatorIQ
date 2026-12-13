import uuid
from datetime import datetime, timezone
from enum import Enum

from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    ForeignKey,
    Integer,
    String,
    Text,
    UniqueConstraint,
    Uuid,
)
from sqlalchemy.orm import relationship

from app.db.base import Base


class Platform(str, Enum):
    YOUTUBE = "youtube"
    INSTAGRAM = "instagram"
    X = "x"
    TIKTOK = "tiktok"
    FACEBOOK = "facebook"
    LINKEDIN = "linkedin"


class SocialAccount(Base):
    __tablename__ = "social_accounts"
    __table_args__ = (
        UniqueConstraint("user_id", "platform","platform_account_id",  name="uq_user_platform",),
    )

    id = Column(Uuid(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    user_id = Column(
        Uuid(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    platform = Column(String(32), nullable=False, index=True)
    platform_account_id = Column(String(128), nullable=False, index=True)

    handle = Column(String(120), nullable=False)
    display_name = Column(String(150), nullable=False)
    # external_account_id = Column(String(128), nullable=True)
    # followers_count = Column(Integer, default=0, nullable=False)
    is_connected = Column(Boolean, default=True, nullable=False)
    is_active = Column(Boolean, default=False, nullable=False)

    # OAuth 2.0 Token Storage (for YouTube Analytics API & future OAuth connectors)
    access_token = Column(Text, nullable=True)
    refresh_token = Column(Text, nullable=True)
    token_expires_at = Column(DateTime(timezone=True), nullable=True)
    
    last_synced_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )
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

    # Relationships to content & daily time-series metrics (defined in File 22)
    content_items = relationship(
        "ContentItem",
        back_populates="social_account",
        cascade="all, delete-orphan",
    )
    daily_metrics = relationship(
        "DailyMetric",
        back_populates="social_account",
        cascade="all, delete-orphan",
    )