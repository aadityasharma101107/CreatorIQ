from sqlalchemy.orm import DeclarativeBase


class Base(DeclarativeBase):
    """Base class for all SQLAlchemy ORM models."""
    pass


# from app.models.revenue_entry import RevenueEntry  # noqa: F401

# # Import every model module so SQLAlchemy registers all tables on Base.metadata
# from app.models.user import User  # noqa: F401
# from app.models.social_account import SocialAccount  # noqa: F401
# from app.models.content_item import ContentItem  # noqa: F401
# # from app.models.content_metric import ContentMetric  # noqa: F401
# from app.models.audience_demographic import AudienceDemographic  # noqa: F401
# from app.models.hashtag_metric import HashtagMetric  # noqa: F401
from app.models.notification import Notification, AlertRule, ReportSchedule  # noqa: F401
from app.models.campaign import Campaign, CampaignCreator  # noqa: F401
from app.models.roster import RosterEntry  # noqa: F401
