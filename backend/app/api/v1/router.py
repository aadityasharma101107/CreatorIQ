from fastapi import APIRouter

from app.api.v1.endpoints import (
    auth,
    accounts, 
    analytics, 
    oauth, 
    revenue, 
    admin, 
    reports,
    notifications,
    campaigns,
    roster,
)

api_router = APIRouter()

# Authentication & RBAC routes
api_router.include_router(
    auth.router,
    prefix="/auth",
    tags=["Authentication"],
)

# Ready to uncomment as we build the next modules:
api_router.include_router(oauth.router, prefix="/oauth", tags=["OAuth"])
api_router.include_router(accounts.router, prefix="/accounts", tags=["Social Accounts"])
api_router.include_router(analytics.router, prefix="/analytics", tags=["Analytics"])
api_router.include_router(revenue.router, prefix="/revenue", tags=["Revenue Analytics"])
api_router.include_router(admin.router, prefix="/admin", tags=["Admin Dashboard"])
api_router.include_router(reports.router, prefix="/reports", tags=["Reports & Export"])
api_router.include_router(
    notifications.router,
    prefix="/notifications",
    tags=["Notifications & Alerts"],
)
api_router.include_router(
    campaigns.router, prefix="/campaigns", tags=["Campaigns (Marketing Team)"]
)
api_router.include_router(
    roster.router, prefix="/roster", tags=["Roster (Agency)"]
)