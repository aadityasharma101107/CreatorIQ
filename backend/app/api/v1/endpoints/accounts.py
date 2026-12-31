# from typing import List

# from fastapi import APIRouter, Depends, status
# from sqlalchemy.orm import Session

# from app.api.deps import require_permission, require_role
# from app.core.permissions import Role
# from app.db.session import get_db
# from app.models.social_account import Platform
# from app.models.user import User
# from app.schemas.analytics import ConnectAccountRequest, SocialAccountResponse
# from app.services.analytics_service import (
#     connect_platform_account,
#     disconnect_platform_account,
#     list_user_accounts,
#     sync_platform_account,
# )

# router = APIRouter()


# @router.get(
#     "",
#     response_model=List[SocialAccountResponse],
#     status_code=status.HTTP_200_OK,
#     summary="List connection status for all 6 social platforms",
# )
# def get_accounts(
#     db: Session = Depends(get_db),
#     current_user: User = Depends(require_role([Role.CREATOR])),
# ) -> List[SocialAccountResponse]:
#     """Return all 6 platforms with connection status, handle, and follower count."""
#     return list_user_accounts(db=db, user_id=current_user.id)


# @router.post(
#     "/{platform}/connect",
#     response_model=SocialAccountResponse,
#     status_code=status.HTTP_200_OK,
#     summary="Connect or update a social platform account",
# )
# def connect_account(
#     platform: Platform,
#     payload: ConnectAccountRequest,
#     db: Session = Depends(get_db),
#     current_user: User = Depends(require_permission("accounts:connect")),
# ) -> SocialAccountResponse:
#     """Link a creator handle for the chosen platform and seed initial analytics."""
#     return connect_platform_account(
#         db=db,
#         user_id=current_user.id,
#         platform=platform,
#         payload=payload,
#     )


# @router.post(
#     "/{platform}/sync",
#     response_model=SocialAccountResponse,
#     status_code=status.HTTP_200_OK,
#     summary="Sync latest metrics for a connected platform",
# )
# def sync_account(
#     platform: Platform,
#     db: Session = Depends(get_db),
#     current_user: User = Depends(require_permission("accounts:connect")),
# ) -> SocialAccountResponse:
#     """Refresh daily views, engagements, and follower counts for a connected platform."""
#     return sync_platform_account(
#         db=db,
#         user_id=current_user.id,
#         platform=platform,
#     )


# @router.delete(
#     "/{platform}",
#     status_code=status.HTTP_204_NO_CONTENT,
#     summary="Disconnect a social platform account",
# )
# def disconnect_account(
#     platform: Platform,
#     db: Session = Depends(get_db),
#     current_user: User = Depends(require_permission("accounts:disconnect")),
# ) -> None:
#     """Unlink the specified social platform account and remove its synced metrics."""
#     disconnect_platform_account(
#         db=db,
#         user_id=current_user.id,
#         platform=platform,
#     )

from typing import List, Optional
from uuid import UUID

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.api.deps import require_permission, require_role
from app.core.permissions import Role
from app.db.session import get_db
from app.models.social_account import Platform
from app.models.user import User
from app.schemas.analytics import ConnectAccountRequest, SocialAccountResponse
from app.services.analytics_service import (
    activate_platform_account,
    connect_platform_account,
    disconnect_platform_account,
    list_user_accounts,
    sync_platform_account,
)

router = APIRouter()


@router.get(
    "",
    response_model=List[SocialAccountResponse],
    status_code=status.HTTP_200_OK,
    summary="List all connected accounts across all 6 social platforms (or filter by platform)",
)
def get_accounts(
    platform: Optional[Platform] = Query(
        default=None,
        description="Optional platform filter (youtube, instagram, facebook, x, linkedin, tiktok)",
    ),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role([Role.CREATOR, Role.AGENCY, Role.MARKETING_TEAM, Role.ADMIN])),
) -> List[SocialAccountResponse]:
    """Return all connected social accounts (multi-account aware across all 6 platforms)."""
    return list_user_accounts(
        db=db,
        user_id=current_user.id,
        platform=platform,
    )


@router.post(
    "/{platform}/connect",
    response_model=SocialAccountResponse,
    status_code=status.HTTP_200_OK,
    summary="Connect or update an account for any of the 6 social platforms",
)
def connect_account(
    platform: Platform,
    payload: ConnectAccountRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_permission("accounts:connect")),
) -> SocialAccountResponse:
    """Link a creator account for the chosen platform, make it active, and seed/sync analytics."""
    return connect_platform_account(
        db=db,
        user_id=current_user.id,
        platform=platform,
        payload=payload,
    )


@router.patch(
    "/{account_id}/activate",
    response_model=SocialAccountResponse,
    status_code=status.HTTP_200_OK,
    summary="Set a specific connected account as the active account for its platform",
)
def set_active_account(
    account_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role([Role.CREATOR, Role.AGENCY, Role.MARKETING_TEAM, Role.ADMIN])),
) -> SocialAccountResponse:
    """Switch which account's analytics are displayed for that account's platform."""
    return activate_platform_account(
        db=db,
        user_id=current_user.id,
        account_id=account_id,
    )


@router.post(
    "/{platform}/sync",
    response_model=SocialAccountResponse,
    status_code=status.HTTP_200_OK,
    summary="Sync latest metrics for a connected platform account",
)
def sync_account(
    platform: Platform,
    account_id: Optional[UUID] = Query(
        default=None,
        description="Specific account UUID to sync; defaults to the active account on that platform",
    ),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_permission("accounts:connect")),
) -> SocialAccountResponse:
    """Refresh daily views, engagements, and follower counts for the selected account."""
    return sync_platform_account(
        db=db,
        user_id=current_user.id,
        platform=platform,
        account_id=account_id,
    )


@router.delete(
    "/{platform}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Disconnect a specific social account (or the active account on a platform)",
)
def disconnect_account(
    platform: Platform,
    account_id: Optional[UUID] = Query(
        default=None,
        description="Specific account UUID to disconnect; defaults to the active account on that platform",
    ),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_permission("accounts:disconnect")),
) -> None:
    """Unlink the specified account and promote another account on that platform if one exists."""
    disconnect_platform_account(
        db=db,
        user_id=current_user.id,
        platform=platform,
        account_id=account_id,
    )