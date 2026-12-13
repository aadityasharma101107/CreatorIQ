from enum import Enum
from typing import Dict, List


class Role(str, Enum):
    CREATOR = "creator"
    # ADMIN = "admin"       # Ready to uncomment when adding platform administrators
    AGENCY = "agency"   # Ready to uncomment when adding agency/brand managers
    MARKETING_TEAM = "marketing_team"


# Granular resource:action permissions mapped per role
ROLE_PERMISSIONS: Dict[Role, List[str]] = {
    Role.CREATOR: [
        "dashboard:view",
        "analytics:view",
        "content:compare",
        "reports:export",
        "accounts:connect",     # OAuth2 linking for YouTube, Instagram, X, TikTok, Facebook, LinkedIn
        "accounts:disconnect",
        "profile:manage",
    ],
    Role.AGENCY: [
        "dashboard:view",
        "analytics:view",
        "content:compare",
        "reports:export",
        "accounts:connect",     # OAuth2 linking for YouTube, Instagram, X, TikTok, Facebook, LinkedIn
        "accounts:disconnect",
        "profile:manage",
    ],
    Role.MARKETING_TEAM: [
        "dashboard:view",
        "analytics:view",
        "content:compare",
        "reports:export",
        "accounts:connect",     # OAuth2 linking for YouTube, Instagram, X, TikTok, Facebook, LinkedIn
        "accounts:disconnect",
        "profile:manage",
    ],
    # Role.CREATOR: [
    #     "dashboard:view",
    #     "analytics:view",
    #     "content:compare",
    #     "reports:export",
    #     "accounts:connect",     # OAuth2 linking for YouTube, Instagram, X, TikTok, Facebook, LinkedIn
    #     "accounts:disconnect",
    #     "profile:manage",
    # ],
}


def get_permissions_for_role(role: Role) -> List[str]:
    """Return the list of allowed permission strings for a given role."""
    return ROLE_PERMISSIONS.get(role, [])


def has_permission(role: Role, permission: str) -> bool:
    """Check if a specific role grants a given permission."""
    return permission in ROLE_PERMISSIONS.get(role, [])