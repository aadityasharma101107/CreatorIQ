from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel, Field
from uuid import UUID

class SenderSummary(BaseModel):
    id: Optional[UUID] = None
    full_name: str = "System"
    email: Optional[str] = None
    role: str = "system"


class NotificationOut(BaseModel):
    id: int
    title: str
    message: str
    category: str
    issue_category: Optional[str] = None
    severity: str
    is_read: bool
    parent_id: Optional[int] = None
    action_url: Optional[str] = None
    created_at: datetime
    sender: SenderSummary

    model_config = {"from_attributes": True}


class NotificationListResponse(BaseModel):
    unread_count: int
    items: List[NotificationOut]


class SendNotificationRequest(BaseModel):
    target_role: str = Field(..., description="creator, agency, or marketing_team")
    title: str = Field(..., min_length=2, max_length=200)
    message: str = Field(..., min_length=2)
    category: str = Field(default="direct_message")
    severity: str = Field(default="info")


class ReportIssueRequest(BaseModel):
    issue_category: str = Field(
        default="technical",
        description="technical, analytics_sync, revenue_billing, access_auth, or other",
    )
    title: str = Field(..., min_length=2, max_length=200)
    message: str = Field(..., min_length=5)
    severity: str = Field(default="warning")


class ReplyNotificationRequest(BaseModel):
    title: Optional[str] = None
    message: str = Field(..., min_length=2)


class AlertRuleCreate(BaseModel):
    alert_type: str
    platform: str = "all"
    metric_name: str
    condition: str = "above"
    threshold_value: float


class AlertRuleOut(BaseModel):
    id: int
    alert_type: str
    platform: str
    metric_name: str
    condition: str
    threshold_value: float
    is_active: bool
    created_at: datetime

    model_config = {"from_attributes": True}


class ReportScheduleCreate(BaseModel):
    report_type: str
    export_format: str = "pdf"
    platform: str = "all"
    frequency: str = "weekly"


class ReportScheduleOut(BaseModel):
    id: int
    report_type: str
    export_format: str
    platform: str
    frequency: str
    is_active: bool
    last_run_at: Optional[datetime] = None
    created_at: datetime

    model_config = {"from_attributes": True}
