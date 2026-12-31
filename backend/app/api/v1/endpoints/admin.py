from typing import Optional

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.api.deps import require_permission
from app.db.session import get_db
from app.models.user import User
from app.schemas.admin import AdminDashboardResponse
from app.services.admin_service import get_admin_dashboard_data

router = APIRouter()


@router.get(
    "/dashboard",
    response_model=AdminDashboardResponse,
    status_code=status.HTTP_200_OK,
    summary="Get admin analytics and full user directory with connected platforms and revenue totals",
)
def fetch_admin_dashboard(
    search: Optional[str] = Query(
        default=None, description="Search by name, email, or social handle"
    ),
    role: Optional[str] = Query(
        default=None, description="Filter users by role (creator, agency, marketing_team, admin)"
    ),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_permission("admin:dashboard")),
) -> AdminDashboardResponse:
    return get_admin_dashboard_data(db=db, search=search, role_filter=role)
