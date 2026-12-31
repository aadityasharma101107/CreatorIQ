import axiosClient from "../../../lib/axiosClient";

/**
 * Fetch connected accounts across all 6 social platforms (or for a single platform).
 * GET /api/v1/accounts
 * @param {string|null} platform - Optional: youtube | instagram | x | tiktok | facebook | linkedin
 */
export async function getConnectedAccounts(platform = null) {
  const { data } = await axiosClient.get("/accounts", {
    params: platform ? { platform } : {},
  });
  return data;
}

/**
 * Set a specific connected account as the active account for its platform.
 * PATCH /api/v1/accounts/{accountId}/activate
 * @param {string} accountId - UUID of the SocialAccount row
 */
export async function activateAccount(accountId) {
  const { data } = await axiosClient.patch(`/accounts/${accountId}/activate`);
  return data;
}

/**
 * Connect an account (or additional account) for a social platform.
 * POST /api/v1/accounts/{platform}/connect
 * @param {string} platform - youtube | instagram | x | tiktok | facebook | linkedin
 * @param {{ handle: string, display_name?: string, platform_account_id?: string }} payload
 */
export async function connectPlatform(platform, payload) {
  const { data } = await axiosClient.post(`/accounts/${platform}/connect`, payload);
  return data;
}

/**
 * Request Google OAuth 2.0 authorization URL for YouTube Analytics API.
 * GET /api/v1/oauth/youtube/authorize
 */
export async function getYouTubeOAuthAuthorizeUrl() {
  const { data } = await axiosClient.get("/oauth/youtube/authorize");
  return data;
}

/**
 * Trigger an incremental metric refresh for a connected platform account.
 * POST /api/v1/accounts/{platform}/sync
 * @param {string} platform
 * @param {string|null} accountId - Optional UUID; defaults to active account on platform
 */
export async function syncPlatform(platform, accountId = null) {
  const { data } = await axiosClient.post(
    `/accounts/${platform}/sync`,
    null,
    { params: accountId ? { account_id: accountId } : {} }
  );
  return data;
}

/**
 * Disconnect a specific (or active) social platform account and remove its synced metrics.
 * DELETE /api/v1/accounts/{platform}
 * @param {string} platform
 * @param {string|null} accountId - Optional UUID; defaults to active account on platform
 */
export async function disconnectPlatform(platform, accountId = null) {
  await axiosClient.delete(`/accounts/${platform}`, {
    params: accountId ? { account_id: accountId } : {},
  });
}

/**
 * Fetch combined cross-platform KPIs, comparison rows, and trend data.
 * GET /api/v1/analytics/overview?range=30
 * @param {number} rangeDays - 7 | 30 | 90
 */
export async function getAllPlatformsOverview(rangeDays = 30) {
  const { data } = await axiosClient.get("/analytics/overview", {
    params: { range: rangeDays },
  });
  return data;
}

/**
 * Fetch detailed KPIs, daily trend, content breakdown, and top posts for one platform/account.
 * GET /api/v1/analytics/{platform}?range=30
 * @param {string} platform
 * @param {number} rangeDays - 7 | 30 | 90
 * @param {string|null} accountId - Optional UUID; defaults to active account on platform
 */
export async function getPlatformAnalytics(platform, rangeDays = 30, accountId = null) {
  const params = { range: rangeDays };
  if (accountId) params.account_id = accountId;
  const { data } = await axiosClient.get(`/analytics/${platform}`, { params });
  return data;
}

/**
 * Fetch deep audience demographics (age, gender, geographies, peak hours, device usage).
 * GET /api/v1/analytics/{platform}/audience?range=30
 * @param {string} platform
 * @param {number} rangeDays - 7 | 30 | 90
 * @param {string|null} accountId - Optional UUID; defaults to active account on platform
 */
export async function getPlatformAudience(platform, rangeDays = 30, accountId = null) {
  const params = { range: rangeDays };
  if (accountId) params.account_id = accountId;
  const { data } = await axiosClient.get(`/analytics/${platform}/audience`, { params });
  return data;
}

/**
 * Fetch growth velocity, trend spikes, hashtag insights, reach prediction & follower forecast.
 * GET /api/v1/analytics/{platform}/growth?range=30&forecast=14
 * @param {string} platform
 * @param {number} rangeDays - 7 | 30 | 90
 * @param {number} forecastDays - 7..30
 * @param {string|null} accountId - Optional UUID; defaults to active account on platform
 */
export async function getPlatformGrowthTrends(
  platform,
  rangeDays = 30,
  forecastDays = 14,
  accountId = null
) {
  const params = { range: rangeDays, forecast: forecastDays };
  if (accountId) params.account_id = accountId;
  const { data } = await axiosClient.get(`/analytics/${platform}/growth`, { params });
  return data;
}

export const getInstagramAuthUrl = async () => {
  const { data } = await axiosClient.get("/oauth/instagram/authorize");
  return data; // { auth_url: "https://www.instagram.com/oauth/authorize?..." }
};

export const syncInstagramAccount = async () => {
  const { data } = await axiosClient.post("/oauth/instagram/sync");
  return data; // { profile, media_count_fetched, media }
};
