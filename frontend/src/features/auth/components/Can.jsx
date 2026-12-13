import { useAuth } from "../hooks/useAuth";

/**
 * Conditionally renders children based on RBAC permissions or role.
 *
 * Usage:
 *   <Can perform="reports:export">
 *     <button>Export CSV</button>
 *   </Can>
 */
export default function Can({ perform, role, fallback = null, children }) {
  const { can, hasRole } = useAuth();

  if (role && !hasRole(role)) {
    return fallback;
  }

  if (perform && !can(perform)) {
    return fallback;
  }

  return children;
}