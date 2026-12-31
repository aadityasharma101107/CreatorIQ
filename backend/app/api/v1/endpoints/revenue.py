from typing import List, Optional
from uuid import UUID

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.api.deps import require_permission
from app.db.session import get_db
from app.models.social_account import Platform
from app.models.user import User
from app.schemas.revenue import (
    RevenueAnalyticsResponse,
    RevenueEntryCreate,
    RevenueEntryResponse,
    RevenueEntryUpdate,
)
from app.services.revenue_service import (
    create_revenue_entry,
    delete_revenue_entry,
    get_revenue_analytics,
    list_revenue_entries,
    update_revenue_entry,
)

router = APIRouter()


@router.get(
    "/analytics",
    response_model=RevenueAnalyticsResponse,
    status_code=status.HTTP_200_OK,
    summary="Get role-scoped revenue analytics, trends, breakdowns, and financial insights",
)
def fetch_revenue_analytics(
    platform: Optional[Platform] = Query(default=None),
    days: int = Query(default=30, ge=1, le=365),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_permission("revenue:view")),
) -> RevenueAnalyticsResponse:
    return get_revenue_analytics(
        db=db,
        user=current_user,
        platform=platform.value if platform else None,
        days=days,
    )


@router.get(
    "/entries",
    response_model=List[RevenueEntryResponse],
    status_code=status.HTTP_200_OK,
    summary="List earnings reports / sponsorship entries with optional filters",
)
def get_entries(
    platform: Optional[Platform] = Query(default=None),
    source: Optional[str] = Query(default=None),
    entry_status: Optional[str] = Query(default=None, alias="status"),
    days: Optional[int] = Query(default=None, ge=1, le=365),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_permission("revenue:view")),
) -> List[RevenueEntryResponse]:
    return list_revenue_entries(
        db=db,
        user=current_user,
        platform=platform.value if platform else None,
        source=source,
        entry_status=entry_status,
        days=days,
    )


@router.post(
    "/entries",
    response_model=RevenueEntryResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create a revenue entry (creator) or issue a sponsorship/deal (agency, marketing_team)",
)
def create_entry(
    payload: RevenueEntryCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_permission("revenue:manage")),
) -> RevenueEntryResponse:
    return create_revenue_entry(db=db, user=current_user, payload=payload)


@router.patch(
    "/entries/{entry_id}",
    response_model=RevenueEntryResponse,
    status_code=status.HTTP_200_OK,
    summary="Update a revenue or sponsorship entry",
)
def update_entry(
    entry_id: UUID,
    payload: RevenueEntryUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_permission("revenue:manage")),
) -> RevenueEntryResponse:
    return update_revenue_entry(
        db=db,
        user=current_user,
        entry_id=entry_id,
        payload=payload,
    )


@router.delete(
    "/entries/{entry_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete a revenue or sponsorship entry",
)
def remove_entry(
    entry_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_permission("revenue:manage")),
) -> None:
    delete_revenue_entry(db=db, user=current_user, entry_id=entry_id)
