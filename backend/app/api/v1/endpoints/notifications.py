from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.db.session import get_db
from app.models.user import User
from app.schemas.notification import (
    AlertRuleCreate,
    AlertRuleOut,
    NotificationListResponse,
    NotificationOut,
    ReplyNotificationRequest,
    ReportIssueRequest,
    ReportScheduleCreate,
    ReportScheduleOut,
    SendNotificationRequest,
)
from app.services import notification_service as svc

router = APIRouter()


@router.get("", response_model=NotificationListResponse)
def list_notifications(
    category: Optional[str] = Query(default=None),
    unread_only: bool = Query(default=False),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return svc.get_user_notifications(
        db=db,
        user_id=current_user.id,
        category=category,
        unread_only=unread_only,
    )


@router.patch("/{notification_id}/read", response_model=NotificationOut)
def mark_notification_read(
    notification_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    updated = svc.mark_as_read(db, current_user.id, notification_id)
    if not updated:
        raise HTTPException(status_code=404, detail="Notification not found.")
    return updated


@router.patch("/read-all")
def mark_all_notifications_read(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    count = svc.mark_all_as_read(db, current_user.id)
    return {"updated": count}


@router.delete("/{notification_id}", status_code=status.HTTP_200_OK)
def remove_notification(
    notification_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    ok = svc.delete_notification(db, current_user.id, notification_id)
    if not ok:
        raise HTTPException(status_code=404, detail="Notification not found.")
    return {"deleted": True}


@router.post("/send", status_code=status.HTTP_201_CREATED)
def send_notification_to_role(
    payload: SendNotificationRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if str(current_user.role).lower() == "admin":
        raise HTTPException(
            status_code=403,
            detail="Admins reply directly to alerts instead of broadcasting.",
        )
    try:
        count = svc.send_to_role(db, current_user, payload)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    return {"sent_count": count}


@router.post("/report-issue", status_code=status.HTTP_201_CREATED)
def submit_issue_report(
    payload: ReportIssueRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if str(current_user.role).lower() == "admin":
        raise HTTPException(
            status_code=403,
            detail="Admins receive issue reports; they do not submit them.",
        )
    count = svc.report_issue_to_admins(db, current_user, payload)
    return {"delivered_to_admins": count}


@router.post("/{notification_id}/reply", response_model=NotificationOut, status_code=status.HTTP_201_CREATED)
def reply_to_alert(
    notification_id: int,
    payload: ReplyNotificationRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if str(current_user.role).lower() != "admin":
        raise HTTPException(status_code=403, detail="Only admins can reply to alerts here.")
    reply = svc.reply_to_notification(db, current_user, notification_id, payload)
    if not reply:
        raise HTTPException(
            status_code=404,
            detail="Notification not found or has no sender to reply to.",
        )
    return reply


# --- Custom Alert Rules ---
@router.get("/alerts", response_model=List[AlertRuleOut])
def get_alert_rules(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return svc.list_alert_rules(db, current_user.id)


@router.post("/alerts", response_model=AlertRuleOut, status_code=status.HTTP_201_CREATED)
def add_alert_rule(
    payload: AlertRuleCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return svc.create_alert_rule(db, current_user.id, payload)


@router.patch("/alerts/{rule_id}/toggle", response_model=AlertRuleOut)
def toggle_rule(
    rule_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    rule = svc.toggle_alert_rule(db, current_user.id, rule_id)
    if not rule:
        raise HTTPException(status_code=404, detail="Alert rule not found.")
    return rule


@router.delete("/alerts/{rule_id}")
def remove_alert_rule(
    rule_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if not svc.delete_alert_rule(db, current_user.id, rule_id):
        raise HTTPException(status_code=404, detail="Alert rule not found.")
    return {"deleted": True}


# --- Scheduled Reports ---
@router.get("/schedules", response_model=List[ReportScheduleOut])
def get_schedules(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return svc.list_report_schedules(db, current_user.id)


@router.post("/schedules", response_model=ReportScheduleOut, status_code=status.HTTP_201_CREATED)
def add_schedule(
    payload: ReportScheduleCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return svc.create_report_schedule(db, current_user.id, payload)


@router.post("/schedules/{schedule_id}/run-now", response_model=NotificationOut)
def trigger_schedule_now(
    schedule_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    notif = svc.run_schedule_now(db, current_user.id, schedule_id)
    if not notif:
        raise HTTPException(status_code=404, detail="Schedule not found.")
    return notif


@router.delete("/schedules/{schedule_id}")
def remove_schedule(
    schedule_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if not svc.delete_report_schedule(db, current_user.id, schedule_id):
        raise HTTPException(status_code=404, detail="Schedule not found.")
    return {"deleted": True}
