export const ROLES = {
  CREATOR: "creator",
  AGENCY: "agency",
  MARKETING_TEAM: "marketing_team",
  // ADMIN: "admin",
};

export const ROLE_PERMISSIONS = {
  [ROLES.CREATOR]: [
    "dashboard:view",
    "analytics:view",
    "content:compare",
    "reports:export",
    "accounts:connect",
    "accounts:disconnect",
    "profile:manage",
  ],
  [ROLES.AGENCY]: [
    "dashboard:view",
    "analytics:view",
    "content:compare",
    "reports:export",
    "accounts:connect",
    "accounts:disconnect",
    "profile:manage",
  ],
  [ROLES.MARKETING_TEAM]: [
    "dashboard:view",
    "analytics:view",
    "content:compare",
    "reports:export",
    "accounts:connect",
    "accounts:disconnect",
    "profile:manage",
  ],
  // [ROLES.CREATOR]: [
  //   "dashboard:view",
  //   "analytics:view",
  //   "content:compare",
  //   "reports:export",
  //   "accounts:connect",
  //   "accounts:disconnect",
  //   "profile:manage",
  // ],
};

/**
 * Check whether a user object (or role string) has a specific permission.
 */
export function hasPermission(user, permission) {
  if (!user) return false;

  // Prefer backend-resolved permissions array if present on the user object
  if (Array.isArray(user.permissions)) {
    return user.permissions.includes(permission);
  }

  // Fallback to static role mapping
  const allowed = ROLE_PERMISSIONS[user.role] || [];
  return allowed.includes(permission);
}