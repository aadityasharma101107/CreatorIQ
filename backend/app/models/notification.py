from datetime import datetime, timezone
from enum import Enum

from sqlalchemy import (
    Boolean,
    Column,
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


class NotificationCategory(str, Enum):
    PERFORMANCE_ALERT = "performance_alert"
    WEEKLY_REPORT = "weekly_report"
    ENGAGEMENT_ALERT = "engagement_alert"
    REVENUE_ALERT = "revenue_alert"
    EXPORTABLE_REPORT = "exportable_report"
    SCHEDULED_REPORT = "scheduled_report"
    ISSUE_REPORT = "issue_report"
    DIRECT_MESSAGE = "direct_message"


class NotificationSeverity(str, Enum):
    INFO = "info"
    WARNING = "warning"
    CRITICAL = "critical"


class IssueCategory(str, Enum):
    TECHNICAL = "technical"
    ANALYTICS_SYNC = "analytics_sync"
    REVENUE_BILLING = "revenue_billing"
    ACCESS_AUTH = "access_auth"
    OTHER = "other"


class Notification(Base):
    __tablename__ = "notifications"

    id = Column(Integer, primary_key=True, index=True)
    # Note: If your users.id is UUID/String(36), change Integer -> String(36) below
    sender_id = Column(Uuid(as_uuid=True), ForeignKey("users.id", ondelete="SET NULL"), nullable=True, index=True)
    recipient_id = Column(Uuid(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)

    title = Column(String(200), nullable=False)
    message = Column(Text, nullable=False)
    category = Column(String(50), nullable=False, default=NotificationCategory.DIRECT_MESSAGE.value, index=True)
    issue_category = Column(String(50), nullable=True)
    severity = Column(String(20), nullable=False, default=NotificationSeverity.INFO.value)

    is_read = Column(Boolean, nullable=False, default=False, index=True)
    parent_id = Column(Integer, ForeignKey("notifications.id", ondelete="SET NULL"), nullable=True)
    action_url = Column(String(255), nullable=True)

    created_at = Column(
        DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
    )

    sender = relationship("User", foreign_keys=[sender_id])
    recipient = relationship("User", foreign_keys=[recipient_id])


class AlertRule(Base):
    __tablename__ = "alert_rules"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Uuid(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)

    alert_type = Column(String(50), nullable=False)  # performance_alert, engagement_alert, revenue_alert, etc.
    platform = Column(String(50), nullable=False, default="all")
    metric_name = Column(String(100), nullable=False)  # views, engagement_rate, revenue_amount, followers
    condition = Column(String(20), nullable=False, default="above")  # above, below, equals
    threshold_value = Column(Float, nullable=False, default=0.0)
    is_active = Column(Boolean, nullable=False, default=True)

    created_at = Column(
        DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
    )


class ReportSchedule(Base):
    __tablename__ = "report_schedules"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Uuid(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)

    report_type = Column(String(50), nullable=False)  # analytics, audience, revenue, growth, platform_comparison
    export_format = Column(String(20), nullable=False, default="pdf")  # pdf, csv, xlsx
    platform = Column(String(50), nullable=False, default="all")
    frequency = Column(String(20), nullable=False, default="weekly")  # daily, weekly, monthly
    is_active = Column(Boolean, nullable=False, default=True)
    last_run_at = Column(DateTime(timezone=True), nullable=True)

    created_at = Column(
        DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
    )
