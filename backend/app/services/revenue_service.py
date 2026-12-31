from collections import defaultdict
from datetime import date, timedelta
from typing import Dict, List, Optional
from uuid import UUID

from fastapi import HTTPException, status
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.core.permissions import Role
from app.models.revenue_entry import (
    RevenueEntry,
    RevenueEntryType,
    RevenueSource,
    RevenueStatus,
)
from app.models.user import User
from app.schemas.revenue import (
    PlatformBreakdownItem,
    RevenueAnalyticsResponse,
    RevenueEntryCreate,
    RevenueEntryResponse,
    RevenueEntryUpdate,
    RevenueKpis,
    RevenueTrendPoint,
    SourceBreakdownItem,
)

SOURCE_LABELS: Dict[str, str] = {
    RevenueSource.SPONSORSHIP.value: "Sponsorships",
    RevenueSource.AD_REVENUE.value: "Ad Revenue",
    RevenueSource.AFFILIATE.value: "Affiliate Marketing",
    RevenueSource.BRAND_COLLABORATION.value: "Brand Collaborations",
    RevenueSource.SUBSCRIPTION.value: "Subscription Revenue",
}


def _base_role_query(db: Session, user: User):
    query = db.query(RevenueEntry)
    role_val = getattr(user, "role", Role.CREATOR.value)
    if isinstance(role_val, Role):
        role_val = role_val.value

    if role_val == Role.ADMIN.value:
        return query
    if role_val == Role.CREATOR.value:
        return query.filter(
            or_(
                RevenueEntry.user_id == user.id,
                RevenueEntry.creator_user_id == user.id,
            )
        )
    # Agency & Marketing team see records they created/managed
    return query.filter(RevenueEntry.user_id == user.id)


def create_revenue_entry(
    db: Session,
    user: User,
    payload: RevenueEntryCreate,
) -> RevenueEntry:
    role_val = getattr(user, "role", Role.CREATOR.value)
    if isinstance(role_val, Role):
        role_val = role_val.value

    entry_type = (
        RevenueEntryType.SPONSORSHIP_ISSUED.value
        if role_val in (Role.AGENCY.value, Role.MARKETING_TEAM.value)
        else RevenueEntryType.EARNING.value
    )

    entry = RevenueEntry(
        user_id=user.id,
        creator_user_id=payload.creator_user_id,
        social_account_id=payload.social_account_id,
        platform=payload.platform.value,
        entry_type=entry_type,
        source=payload.source.value,
        title=payload.title.strip(),
        amount=payload.amount,
        currency=payload.currency.upper(),
        status=payload.status.value,
        transaction_date=payload.transaction_date,
        details=payload.details or {},
        notes=payload.notes,
    )
    db.add(entry)
    db.commit()
    db.refresh(entry)
    return entry


def list_revenue_entries(
    db: Session,
    user: User,
    platform: Optional[str] = None,
    source: Optional[str] = None,
    entry_status: Optional[str] = None,
    days: Optional[int] = None,
) -> List[RevenueEntry]:
    query = _base_role_query(db, user)

    if platform:
        query = query.filter(RevenueEntry.platform == platform.lower())
    if source:
        query = query.filter(RevenueEntry.source == source.lower())
    if entry_status:
        query = query.filter(RevenueEntry.status == entry_status.lower())
    if days and days > 0:
        since = date.today() - timedelta(days=days)
        query = query.filter(RevenueEntry.transaction_date >= since)

    return query.order_by(
        RevenueEntry.transaction_date.desc(),
        RevenueEntry.created_at.desc(),
    ).all()


def update_revenue_entry(
    db: Session,
    user: User,
    entry_id: UUID,
    payload: RevenueEntryUpdate,
) -> RevenueEntry:
    entry = _base_role_query(db, user).filter(RevenueEntry.id == entry_id).first()
    if not entry:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Revenue entry not found.",
        )

    updates = payload.model_dump(exclude_unset=True)
    for field, value in updates.items():
        if hasattr(value, "value"):
            value = value.value
        if field == "currency" and value:
            value = value.upper()
        setattr(entry, field, value)

    db.commit()
    db.refresh(entry)
    return entry


def delete_revenue_entry(db: Session, user: User, entry_id: UUID) -> None:
    entry = _base_role_query(db, user).filter(RevenueEntry.id == entry_id).first()
    if not entry:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Revenue entry not found.",
        )
    db.delete(entry)
    db.commit()


def get_revenue_analytics(
    db: Session,
    user: User,
    platform: Optional[str] = None,
    days: int = 30,
) -> RevenueAnalyticsResponse:
    role_val = getattr(user, "role", Role.CREATOR.value)
    if isinstance(role_val, Role):
        role_val = role_val.value

    entries = list_revenue_entries(
        db=db,
        user=user,
        platform=platform,
        days=days,
    )
    active_entries = [
        e for e in entries if e.status != RevenueStatus.CANCELLED.value
    ]

    total_revenue = sum(float(e.amount) for e in active_entries)
    paid_revenue = sum(
        float(e.amount) for e in active_entries if e.status == RevenueStatus.PAID.value
    )
    confirmed_revenue = sum(
        float(e.amount)
        for e in active_entries
        if e.status == RevenueStatus.CONFIRMED.value
    )
    pending_revenue = sum(
        float(e.amount)
        for e in active_entries
        if e.status == RevenueStatus.PENDING.value
    )

    by_source_amount: Dict[str, float] = defaultdict(float)
    by_source_count: Dict[str, int] = defaultdict(int)
    by_platform_amount: Dict[str, float] = defaultdict(float)
    by_platform_count: Dict[str, int] = defaultdict(int)
    by_date: Dict[str, Dict[str, float]] = defaultdict(
        lambda: {
            "total": 0.0,
            "sponsorship": 0.0,
            "ad_revenue": 0.0,
            "affiliate": 0.0,
            "brand_collaboration": 0.0,
            "subscription": 0.0,
        }
    )

    rpm_values: List[float] = []
    total_monetized_views = 0

    for entry in active_entries:
        amt = float(entry.amount)
        src = entry.source
        plat = entry.platform
        d_key = entry.transaction_date.isoformat()

        by_source_amount[src] += amt
        by_source_count[src] += 1
        by_platform_amount[plat] += amt
        by_platform_count[plat] += 1

        by_date[d_key]["total"] += amt
        if src in by_date[d_key]:
            by_date[d_key][src] += amt

        if src == RevenueSource.AD_REVENUE.value and isinstance(entry.details, dict):
            rpm = entry.details.get("rpm")
            m_views = entry.details.get("monetized_views")
            if rpm not in (None, ""):
                try:
                    rpm_values.append(float(rpm))
                except (TypeError, ValueError):
                    pass
            if m_views not in (None, ""):
                try:
                    total_monetized_views += int(m_views)
                except (TypeError, ValueError):
                    pass

    source_breakdown = [
        SourceBreakdownItem(
            source=src.value,
            label=SOURCE_LABELS[src.value],
            amount=round(by_source_amount[src.value], 2),
            percentage=round(
                (by_source_amount[src.value] / total_revenue) * 100, 1
            )
            if total_revenue > 0
            else 0.0,
            count=by_source_count[src.value],
        )
        for src in RevenueSource
    ]

    platform_breakdown = [
        PlatformBreakdownItem(
            platform=plat,
            amount=round(amt, 2),
            percentage=round((amt / total_revenue) * 100, 1)
            if total_revenue > 0
            else 0.0,
            count=by_platform_count[plat],
        )
        for plat, amt in sorted(
            by_platform_amount.items(), key=lambda x: x[1], reverse=True
        )
    ]

    trends = [
        RevenueTrendPoint(
            date=d_key,
            total=round(vals["total"], 2),
            sponsorship=round(vals["sponsorship"], 2),
            ad_revenue=round(vals["ad_revenue"], 2),
            affiliate=round(vals["affiliate"], 2),
            brand_collaboration=round(vals["brand_collaboration"], 2),
            subscription=round(vals["subscription"], 2),
        )
        for d_key, vals in sorted(by_date.items())
    ]

    sponsorships = [
        RevenueEntryResponse.model_validate(e)
        for e in active_entries
        if e.source
        in (
            RevenueSource.SPONSORSHIP.value,
            RevenueSource.BRAND_COLLABORATION.value,
        )
    ]

    avg_rpm = round(sum(rpm_values) / len(rpm_values), 2) if rpm_values else 0.0

    # Financial insights
    insights: List[str] = []
    if total_revenue == 0:
        action_hint = (
            "Issue your first sponsorship deal"
            if role_val in (Role.AGENCY.value, Role.MARKETING_TEAM.value)
            else "Log your first revenue entry"
        )
        insights.append(f"No revenue records found for the last {days} days. {action_hint} to unlock insights.")
    else:
        top_src = max(source_breakdown, key=lambda x: x.amount)
        if top_src.amount > 0:
            insights.append(
                f"{top_src.label} is your top source at {top_src.percentage}% of total ({top_src.amount:,.2f})."
            )
        if platform_breakdown:
            top_plat = platform_breakdown[0]
            insights.append(
                f"{top_plat.platform.capitalize()} leads platform monetization with {top_plat.percentage}% share."
            )
        if pending_revenue > 0:
            insights.append(
                f"You have {pending_revenue:,.2f} in pending payouts/deals awaiting confirmation or settlement."
            )
        if avg_rpm > 0:
            insights.append(
                f"Average Ad Revenue RPM across logged entries is {avg_rpm:,.2f}."
            )

    kpis = RevenueKpis(
        total_revenue=round(total_revenue, 2),
        paid_revenue=round(paid_revenue, 2),
        confirmed_revenue=round(confirmed_revenue, 2),
        pending_revenue=round(pending_revenue, 2),
        sponsorship_total=round(by_source_amount[RevenueSource.SPONSORSHIP.value], 2),
        ad_revenue_total=round(by_source_amount[RevenueSource.AD_REVENUE.value], 2),
        affiliate_total=round(by_source_amount[RevenueSource.AFFILIATE.value], 2),
        brand_collab_total=round(by_source_amount[RevenueSource.BRAND_COLLABORATION.value], 2),
        subscription_total=round(by_source_amount[RevenueSource.SUBSCRIPTION.value], 2),
        average_rpm=avg_rpm,
        total_monetized_views=total_monetized_views,
        total_entries=len(active_entries),
        role_mode=role_val,
    )

    return RevenueAnalyticsResponse(
        days=days,
        platform=platform,
        kpis=kpis,
        source_breakdown=source_breakdown,
        platform_breakdown=platform_breakdown,
        trends=trends,
        sponsorships=sponsorships,
        insights=insights,
    )
