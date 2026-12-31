from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.db.session import get_db
from app.models.roster import RosterEntry
from app.models.user import User
from app.schemas.roster import (
    RosterCreate,
    RosterListResponse,
    RosterOut,
    RosterSummaryKPIs,
    RosterUpdate,
)

router = APIRouter()


def _require_agency(current_user: User = Depends(get_current_user)) -> User:
    if str(current_user.role).lower() != "agency":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only agency users can manage a creator roster.",
        )
    return current_user


@router.get("", response_model=RosterListResponse)
def list_roster(
    platform: Optional[str] = Query(default=None),
    status_filter: Optional[str] = Query(default=None, alias="status"),
    search: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
    current_user: User = Depends(_require_agency),
):
    all_entries = (
        db.query(RosterEntry)
        .filter(RosterEntry.agency_id == current_user.id)
        .order_by(RosterEntry.created_at.desc())
        .all()
    )

    active_creators = sum(1 for e in all_entries if e.status == "active")
    combined_reach = sum(int(e.followers_count or 0) for e in all_entries)
    avg_eng = (
        sum(float(e.avg_engagement_rate or 0.0) for e in all_entries) / len(all_entries)
        if all_entries
        else 0.0
    )

    filtered = all_entries
    if platform and platform != "all":
        filtered = [e for e in filtered if e.primary_platform == platform.lower()]
    if status_filter and status_filter != "all":
        filtered = [e for e in filtered if e.status == status_filter]
    if search and search.strip():
        q = search.strip().lower()
        filtered = [
            e
            for e in filtered
            if q in e.creator_name.lower()
            or q in e.handle.lower()
            or q in (e.niche or "").lower()
        ]

    return RosterListResponse(
        kpis=RosterSummaryKPIs(
            total_creators=len(all_entries),
            active_creators=active_creators,
            combined_reach=combined_reach,
            avg_engagement_rate=round(avg_eng, 2),
        ),
        items=filtered,
    )


@router.post("", response_model=RosterOut, status_code=status.HTTP_201_CREATED)
def add_to_roster(
    payload: RosterCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(_require_agency),
):
    entry = RosterEntry(
        agency_id=current_user.id,
        creator_user_id=payload.creator_user_id,
        creator_name=payload.creator_name.strip(),
        handle=payload.handle.strip(),
        email=payload.email.strip() if payload.email else None,
        primary_platform=payload.primary_platform.lower(),
        niche=payload.niche.strip() if payload.niche else None,
        followers_count=payload.followers_count,
        avg_engagement_rate=payload.avg_engagement_rate,
        base_rate=payload.base_rate,
        commission_pct=payload.commission_pct,
        status=payload.status,
        notes=payload.notes,
    )
    db.add(entry)
    db.commit()
    db.refresh(entry)
    return entry


@router.patch("/{entry_id}", response_model=RosterOut)
def update_roster_entry(
    entry_id: int,
    payload: RosterUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(_require_agency),
):
    entry = (
        db.query(RosterEntry)
        .filter(RosterEntry.id == entry_id, RosterEntry.agency_id == current_user.id)
        .first()
    )
    if not entry:
        raise HTTPException(status_code=404, detail="Roster entry not found.")

    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(
            entry,
            field,
            value.lower() if field == "primary_platform" and value else value,
        )

    db.commit()
    db.refresh(entry)
    return entry


@router.delete("/{entry_id}")
def delete_roster_entry(
    entry_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(_require_agency),
):
    entry = (
        db.query(RosterEntry)
        .filter(RosterEntry.id == entry_id, RosterEntry.agency_id == current_user.id)
        .first()
    )
    if not entry:
        raise HTTPException(status_code=404, detail="Roster entry not found.")
    db.delete(entry)
    db.commit()
    return {"deleted": True}
