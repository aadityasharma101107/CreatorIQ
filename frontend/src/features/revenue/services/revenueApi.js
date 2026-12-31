import axiosClient from "../../../lib/axiosClient";

export const fetchRevenueAnalytics = async ({ platform, days = 30 } = {}) => {
  const params = { days };
  if (platform) params.platform = platform;
  const { data } = await axiosClient.get("/revenue/analytics", { params });
  return data;
};

export const fetchRevenueEntries = async (filters = {}) => {
  const { data } = await axiosClient.get("/revenue/entries", { params: filters });
  return data;
};

export const createRevenueEntry = async (payload) => {
  const { data } = await axiosClient.post("/revenue/entries", payload);
  return data;
};

export const updateRevenueEntry = async (entryId, payload) => {
  const { data } = await axiosClient.patch(`/revenue/entries/${entryId}`, payload);
  return data;
};

export const deleteRevenueEntry = async (entryId) => {
  await axiosClient.delete(`/revenue/entries/${entryId}`);
};
