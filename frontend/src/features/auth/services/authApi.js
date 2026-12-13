import axiosClient from "../../../lib/axiosClient";

/**
 * Register a new Creator account.
 * POST /api/v1/auth/register
 * @param {{ full_name: string, email: string, password: string }} payload
 * @returns {Promise<{ access_token: string, token_type: string, user: object }>}
 */
export async function registerUser(payload) {
  const { data } = await axiosClient.post("/auth/register", payload);
  return data;
}

/**
 * Authenticate an existing user via JSON credentials.
 * POST /api/v1/auth/login
 * @param {{ email: string, password: string }} payload
 * @returns {Promise<{ access_token: string, token_type: string, user: object }>}
 */
export async function loginUser(payload) {
  const { data } = await axiosClient.post("/auth/login", payload);
  return data;
}

/**
 * Fetch the currently authenticated user's profile, role, and RBAC permissions.
 * GET /api/v1/auth/me
 * @returns {Promise<object>}
 */
export async function getCurrentUser() {
  const { data } = await axiosClient.get("/auth/me");
  return data;
}

/**
 * Helper to extract a user-friendly error message from FastAPI error responses.
 */
export function extractApiError(error, fallbackMessage = "Something went wrong.") {
  const detail = error?.response?.data?.detail;

  if (typeof detail === "string") {
    return detail;
  }

  // Handle FastAPI / Pydantic 422 validation error arrays
  if (Array.isArray(detail) && detail.length > 0) {
    return detail[0]?.msg || fallbackMessage;
  }

  return error?.message || fallbackMessage;
}