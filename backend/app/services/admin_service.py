from collections import defaultdict
from typing import Dict, List, Optional
from uuid import UUID

from sqlalchemy.orm import Session

from app.core.permissions import Role
from app.models.revenue_entry import RevenueEntry, RevenueStatus
from app.models.social_account import SocialAccount
from app.models.user import User
from app.schemas.admin import (
    AdminDashboardResponse,
    AdminKpis,
    AdminPlatformCount,
    AdminRoleCount,
    AdminSocialAccountItem,
    AdminUserSummary,
)

ROLE_LABELS: Dict[str, str] = {
    Role.CREATOR.value: "Creators",
    Role.AGENCY.value: "Agencies",
    Role.MARKETING_TEAM.value: "Marketing Teams",
    Role.ADMIN.value: "Admins",
}


def _normalize_role(role_value) -> str:
    if hasattr(role_value, "value"):
        return str(role_value.value).lower()
    return str(role_value or Role.CREATOR.value).lower()


def get_admin_dashboard_data(
    db: Session,
    search: Optional[str] = None,
    role_filter: Optional[str] = None,
) -> AdminDashboardResponse:
    all_users: List[User] = db.query(User).all()
    all_accounts: List[SocialAccount] = db.query(SocialAccount).all()
    all_revenue: List[RevenueEntry] = db.query(RevenueEntry).all()

    # Group social accounts by user_id
    accounts_by_user: Dict[UUID, List[SocialAccount]] = defaultdict(list)
    platform_counts: Dict[str, int] = defaultdict(int)
    platform_followers: Dict[str, int] = defaultdict(int)

    for acc in all_accounts:
        accounts_by_user[acc.user_id].append(acc)
        if acc.is_connected:
            plat = str(acc.platform).lower()
            platform_counts[plat] += 1
            platform_followers[plat] += int(acc.followers_count or 0)

    # Group non-cancelled revenue entries by user_id
    revenue_count_by_user: Dict[UUID, int] = defaultdict(int)
    revenue_sum_by_user: Dict[UUID, float] = defaultdict(float)
    total_revenue_tracked = 0.0

    for entry in all_revenue:
        if entry.status == RevenueStatus.CANCELLED.value:
            continue
        amt = float(entry.amount or 0.0)
        revenue_count_by_user[entry.user_id] += 1
        revenue_sum_by_user[entry.user_id] += amt
        total_revenue_tracked += amt

    # Count roles across all users (unfiltered for top KPIs & charts)
    role_counts: Dict[str, int] = defaultdict(int)
    summaries: List[AdminUserSummary] = []

    search_q = search.strip().lower() if search else None
    role_q = role_filter.strip().lower() if role_filter else None

    for user in all_users:
        r_val = _normalize_role(getattr(user, "role", Role.CREATOR.value))
        role_counts[r_val] += 1

        user_accounts = accounts_by_user.get(user.id, [])
        connected_accounts = [a for a in user_accounts if a.is_connected]

        display_name = (
            getattr(user, "full_name", None)
            or getattr(user, "name", None)
            or getattr(user, "username", None)
            or user.email.split("@")[0]
        )

        # Apply optional filters only to the users table list
        if role_q and r_val != role_q:
            continue

        if search_q:
            handles_blob = " ".join((a.handle or "").lower() for a in user_accounts)
            match_name = search_q in display_name.lower()
            match_email = search_q in (user.email or "").lower()
            match_handle = search_q in handles_blob
            if not (match_name or match_email or match_handle):
                continue

        summaries.append(
            AdminUserSummary(
                id=user.id,
                name=display_name,
                email=user.email,
                role=r_val,
                is_active=bool(getattr(user, "is_active", True)),
                created_at=getattr(user, "created_at", None),
                connected_platforms_count=len(connected_accounts),
                social_accounts=[
                    AdminSocialAccountItem.model_validate(acc) for acc in user_accounts
                ],
                revenue_entries_count=revenue_count_by_user.get(user.id, 0),
                total_revenue_amount=round(revenue_sum_by_user.get(user.id, 0.0), 2),
            )
        )

    # Sort users newest first (or alphabetically if created_at is absent)
    summaries.sort(
        key=lambda u: (u.created_at is not None, u.created_at or ""),
        reverse=True,
    )

    kpis = AdminKpis(
        total_users=len(all_users),
        creators_count=role_counts.get(Role.CREATOR.value, 0),
        agencies_count=role_counts.get(Role.AGENCY.value, 0),
        marketing_teams_count=role_counts.get(Role.MARKETING_TEAM.value, 0),
        admins_count=role_counts.get(Role.ADMIN.value, 0),
        total_connected_accounts=sum(platform_counts.values()),
        total_revenue_tracked=round(total_revenue_tracked, 2),
    )

    users_by_role = [
        AdminRoleCount(
            role=r.value,
            label=ROLE_LABELS.get(r.value, r.value.title()),
            count=role_counts.get(r.value, 0),
        )
        for r in Role
    ]

    accounts_by_platform = [
        AdminPlatformCount(
            platform=plat,
            count=cnt,
            total_followers=platform_followers.get(plat, 0),
        )
        for plat, cnt in sorted(
            platform_counts.items(), key=lambda x: x[1], reverse=True
        )
    ]

    return AdminDashboardResponse(
        kpis=kpis,
        users_by_role=users_by_role,
        accounts_by_platform=accounts_by_platform,
        users=summaries,
    )
