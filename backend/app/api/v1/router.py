from fastapi import APIRouter

from app.api.v1.endpoints import auth, accounts, analytics, oauth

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