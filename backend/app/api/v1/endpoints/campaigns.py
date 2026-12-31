from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session, joinedload

from app.api.deps import get_current_user
from app.db.session import get_db
from app.models.campaign import Campaign, CampaignCreator
from app.models.user import User
from app.schemas.campaign import (
    CampaignCreate,
    CampaignCreatorCreate,
    CampaignCreatorOut,
    CampaignCreatorUpdate,
    CampaignListResponse,
    CampaignOut,
    CampaignSummaryKPIs,
    CampaignUpdate,
)

router = APIRouter()


def _require_marketing(current_user: User = Depends(get_current_user)) -> User:
    if str(current_user.role).lower() != "marketing_team":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only marketing_team users can manage campaigns.",
        )
    return current_user


@router.get("", response_model=CampaignListResponse)
def list_campaigns(
    status_filter: Optional[str] = Query(default=None, alias="status"),
    platform: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
    current_user: User = Depends(_require_marketing),
):
    all_campaigns = (
        db.query(Campaign)
        .options(joinedload(Campaign.creators))
        .filter(Campaign.owner_id == current_user.id)
        .order_by(Campaign.created_at.desc())
        .all()
    )

    total_budget = sum(float(c.budget or 0.0) for c in all_campaigns)
    total_spent = sum(float(c.spent or 0.0) for c in all_campaigns)
    active_count = sum(1 for c in all_campaigns if c.status == "active")

    filtered = all_campaigns
    if status_filter and status_filter != "all":
        filtered = [c for c in filtered if c.status == status_filter]
    if platform and platform != "all":
        filtered = [c for c in filtered if c.platform == platform.lower()]

    return CampaignListResponse(
        kpis=CampaignSummaryKPIs(
            active_count=active_count,
            total_campaigns=len(all_campaigns),
            total_budget=round(total_budget, 2),
            total_spent=round(total_spent, 2),
            remaining_budget=round(max(total_budget - total_spent, 0.0), 2),
        ),
        items=filtered,
    )


@router.post("", response_model=CampaignOut, status_code=status.HTTP_201_CREATED)
def create_campaign(
    payload: CampaignCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(_require_marketing),
):
    campaign = Campaign(
        owner_id=current_user.id,
        title=payload.title.strip(),
        brand_name=payload.brand_name.strip(),
        objective=payload.objective,
        platform=payload.platform.lower(),
        budget=payload.budget,
        spent=payload.spent,
        status=payload.status,
        start_date=payload.start_date,
        end_date=payload.end_date,
        notes=payload.notes,
    )
    db.add(campaign)
    db.commit()
    db.refresh(campaign)
    return campaign


@router.patch("/{campaign_id}", response_model=CampaignOut)
def update_campaign(
    campaign_id: int,
    payload: CampaignUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(_require_marketing),
):
    campaign = (
        db.query(Campaign)
        .filter(Campaign.id == campaign_id, Campaign.owner_id == current_user.id)
        .first()
    )
    if not campaign:
        raise HTTPException(status_code=404, detail="Campaign not found.")

    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(campaign, field, value.lower() if field == "platform" and value else value)

    db.commit()
    db.refresh(campaign)
    return campaign


@router.delete("/{campaign_id}")
def delete_campaign(
    campaign_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(_require_marketing),
):
    campaign = (
        db.query(Campaign)
        .filter(Campaign.id == campaign_id, Campaign.owner_id == current_user.id)
        .first()
    )
    if not campaign:
        raise HTTPException(status_code=404, detail="Campaign not found.")
    db.delete(campaign)
    db.commit()
    return {"deleted": True}


@router.post(
    "/{campaign_id}/creators",
    response_model=CampaignCreatorOut,
    status_code=status.HTTP_201_CREATED,
)
def add_creator_to_campaign(
    campaign_id: int,
    payload: CampaignCreatorCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(_require_marketing),
):
    campaign = (
        db.query(Campaign)
        .filter(Campaign.id == campaign_id, Campaign.owner_id == current_user.id)
        .first()
    )
    if not campaign:
        raise HTTPException(status_code=404, detail="Campaign not found.")

    assignment = CampaignCreator(
        campaign_id=campaign.id,
        creator_user_id=payload.creator_user_id,
        creator_name=payload.creator_name.strip(),
        platform=payload.platform.lower(),
        deliverable=payload.deliverable.strip(),
        fee=payload.fee,
        status=payload.status,
    )
    db.add(assignment)
    db.commit()
    db.refresh(assignment)
    return assignment


@router.patch(
    "/{campaign_id}/creators/{assignment_id}",
    response_model=CampaignCreatorOut,
)
def update_campaign_creator(
    campaign_id: int,
    assignment_id: int,
    payload: CampaignCreatorUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(_require_marketing),
):
    assignment = (
        db.query(CampaignCreator)
        .join(Campaign, Campaign.id == CampaignCreator.campaign_id)
        .filter(
            CampaignCreator.id == assignment_id,
            CampaignCreator.campaign_id == campaign_id,
            Campaign.owner_id == current_user.id,
        )
        .first()
    )
    if not assignment:
        raise HTTPException(status_code=404, detail="Assignment not found.")

    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(assignment, field, value)

    db.commit()
    db.refresh(assignment)
    return assignment


@router.delete("/{campaign_id}/creators/{assignment_id}")
def remove_creator_from_campaign(
    campaign_id: int,
    assignment_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(_require_marketing),
):
    assignment = (
        db.query(CampaignCreator)
        .join(Campaign, Campaign.id == CampaignCreator.campaign_id)
        .filter(
            CampaignCreator.id == assignment_id,
            CampaignCreator.campaign_id == campaign_id,
            Campaign.owner_id == current_user.id,
        )
        .first()
    )
    if not assignment:
        raise HTTPException(status_code=404, detail="Assignment not found.")
    db.delete(assignment)
    db.commit()
    return {"deleted": True}
