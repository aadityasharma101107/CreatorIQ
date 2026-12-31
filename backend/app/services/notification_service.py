from datetime import datetime, timezone
from typing import List, Optional

from sqlalchemy.orm import Session, joinedload

from app.models.notification import (
    AlertRule,
    Notification,
    NotificationCategory,
    ReportSchedule,
)
from app.models.user import User
from app.schemas.notification import (
    AlertRuleCreate,
    NotificationListResponse,
    NotificationOut,
    ReplyNotificationRequest,
    ReportIssueRequest,
    ReportScheduleCreate,
    SendNotificationRequest,
    SenderSummary,
)


def _to_notification_out(n: Notification) -> NotificationOut:
    if n.sender:
        sender = SenderSummary(
            id=n.sender.id,
            full_name=getattr(n.sender, "full_name", None) or n.sender.email,
            email=n.sender.email,
            role=str(n.sender.role),
        )
    else:
        sender = SenderSummary()

    return NotificationOut(
        id=n.id,
        title=n.title,
        message=n.message,
        category=n.category,
        issue_category=n.issue_category,
        severity=n.severity,
        is_read=n.is_read,
        parent_id=n.parent_id,
        action_url=n.action_url,
        created_at=n.created_at,
        sender=sender,
    )


def get_user_notifications(
    db: Session,
    user_id: int,
    category: Optional[str] = None,
    unread_only: bool = False,
) -> NotificationListResponse:
    q = (
        db.query(Notification)
        .options(joinedload(Notification.sender))
        .filter(Notification.recipient_id == user_id)
    )
    if category and category != "all":
        q = q.filter(Notification.category == category)
    if unread_only:
        q = q.filter(Notification.is_read.is_(False))

    items = q.order_by(Notification.created_at.desc()).all()
    unread_count = (
        db.query(Notification)
        .filter(Notification.recipient_id == user_id, Notification.is_read.is_(False))
        .count()
    )

    return NotificationListResponse(
        unread_count=unread_count,
        items=[_to_notification_out(i) for i in items],
    )


def mark_as_read(db: Session, user_id: int, notification_id: int) -> Optional[NotificationOut]:
    item = (
        db.query(Notification)
        .options(joinedload(Notification.sender))
        .filter(Notification.id == notification_id, Notification.recipient_id == user_id)
        .first()
    )
    if not item:
        return None
    item.is_read = True
    db.commit()
    db.refresh(item)
    return _to_notification_out(item)


def mark_all_as_read(db: Session, user_id: int) -> int:
    count = (
        db.query(Notification)
        .filter(Notification.recipient_id == user_id, Notification.is_read.is_(False))
        .update({"is_read": True}, synchronize_session=False)
    )
    db.commit()
    return count


def delete_notification(db: Session, user_id: int, notification_id: int) -> bool:
    item = (
        db.query(Notification)
        .filter(Notification.id == notification_id, Notification.recipient_id == user_id)
        .first()
    )
    if not item:
        return False
    db.delete(item)
    db.commit()
    return True


def send_to_role(
    db: Session,
    sender: User,
    payload: SendNotificationRequest,
) -> int:
    target = payload.target_role.strip().lower()
    if target not in ("creator", "agency", "marketing_team"):
        raise ValueError("Target role must be creator, agency, or marketing_team.")

    recipients = db.query(User).filter(User.role == target, User.id != sender.id).all()
    if not recipients:
        return 0

    created = 0
    for r in recipients:
        db.add(
            Notification(
                sender_id=sender.id,
                recipient_id=r.id,
                title=payload.title.strip(),
                message=payload.message.strip(),
                category=payload.category,
                severity=payload.severity,
            )
        )
        created += 1

    db.commit()
    return created


def report_issue_to_admins(
    db: Session,
    sender: User,
    payload: ReportIssueRequest,
) -> int:
    admins = db.query(User).filter(User.role == "admin").all()
    if not admins:
        return 0

    created = 0
    for admin in admins:
        db.add(
            Notification(
                sender_id=sender.id,
                recipient_id=admin.id,
                title=payload.title.strip(),
                message=payload.message.strip(),
                category=NotificationCategory.ISSUE_REPORT.value,
                issue_category=payload.issue_category,
                severity=payload.severity,
            )
        )
        created += 1

    db.commit()
    return created


def reply_to_notification(
    db: Session,
    admin_user: User,
    notification_id: int,
    payload: ReplyNotificationRequest,
) -> Optional[NotificationOut]:
    original = (
        db.query(Notification)
        .filter(Notification.id == notification_id, Notification.recipient_id == admin_user.id)
        .first()
    )
    if not original or not original.sender_id:
        return None

    reply_title = (payload.title or f"Re: {original.title}").strip()
    reply = Notification(
        sender_id=admin_user.id,
        recipient_id=original.sender_id,
        title=reply_title,
        message=payload.message.strip(),
        category=NotificationCategory.DIRECT_MESSAGE.value,
        severity="info",
        parent_id=original.id,
    )
    original.is_read = True
    db.add(reply)
    db.commit()
    db.refresh(reply)

    reply_loaded = (
        db.query(Notification)
        .options(joinedload(Notification.sender))
        .filter(Notification.id == reply.id)
        .first()
    )
    return _to_notification_out(reply_loaded)


# --- Custom Alert Rules ---
def list_alert_rules(db: Session, user_id: int) -> List[AlertRule]:
    return (
        db.query(AlertRule)
        .filter(AlertRule.user_id == user_id)
        .order_by(AlertRule.created_at.desc())
        .all()
    )


def create_alert_rule(db: Session, user_id: int, payload: AlertRuleCreate) -> AlertRule:
    rule = AlertRule(
        user_id=user_id,
        alert_type=payload.alert_type,
        platform=payload.platform.lower(),
        metric_name=payload.metric_name,
        condition=payload.condition,
        threshold_value=payload.threshold_value,
        is_active=True,
    )
    db.add(rule)
    db.commit()
    db.refresh(rule)
    return rule


def toggle_alert_rule(db: Session, user_id: int, rule_id: int) -> Optional[AlertRule]:
    rule = db.query(AlertRule).filter(AlertRule.id == rule_id, AlertRule.user_id == user_id).first()
    if not rule:
        return None
    rule.is_active = not rule.is_active
    db.commit()
    db.refresh(rule)
    return rule


def delete_alert_rule(db: Session, user_id: int, rule_id: int) -> bool:
    rule = db.query(AlertRule).filter(AlertRule.id == rule_id, AlertRule.user_id == user_id).first()
    if not rule:
        return False
    db.delete(rule)
    db.commit()
    return True


# --- Scheduled Reports ---
def list_report_schedules(db: Session, user_id: int) -> List[ReportSchedule]:
    return (
        db.query(ReportSchedule)
        .filter(ReportSchedule.user_id == user_id)
        .order_by(ReportSchedule.created_at.desc())
        .all()
    )


def create_report_schedule(
    db: Session, user_id: int, payload: ReportScheduleCreate
) -> ReportSchedule:
    schedule = ReportSchedule(
        user_id=user_id,
        report_type=payload.report_type,
        export_format=payload.export_format.lower(),
        platform=payload.platform.lower(),
        frequency=payload.frequency.lower(),
        is_active=True,
    )
    db.add(schedule)
    db.commit()
    db.refresh(schedule)
    return schedule


def run_schedule_now(
    db: Session, user_id: int, schedule_id: int
) -> Optional[NotificationOut]:
    schedule = (
        db.query(ReportSchedule)
        .filter(ReportSchedule.id == schedule_id, ReportSchedule.user_id == user_id)
        .first()
    )
    if not schedule:
        return None

    now = datetime.now(timezone.utc)
    schedule.last_run_at = now
    notif = Notification(
        sender_id=None,
        recipient_id=user_id,
        title=f"Scheduled {schedule.report_type.replace('_', ' ').title()} Report Ready",
        message=(
            f"Your {schedule.frequency} {schedule.report_type.replace('_', ' ')} report "
            f"({schedule.platform.upper()}, {schedule.export_format.upper()}) is ready to view and export."
        ),
        category=(
            NotificationCategory.WEEKLY_REPORT.value
            if schedule.frequency == "weekly"
            else NotificationCategory.SCHEDULED_REPORT.value
        ),
        severity="info",
        action_url="/dashboard/reports",
    )
    db.add(notif)
    db.commit()
    db.refresh(notif)
    return _to_notification_out(notif)


def delete_report_schedule(db: Session, user_id: int, schedule_id: int) -> bool:
    schedule = (
        db.query(ReportSchedule)
        .filter(ReportSchedule.id == schedule_id, ReportSchedule.user_id == user_id)
        .first()
    )
    if not schedule:
        return False
    db.delete(schedule)
    db.commit()
    return True
