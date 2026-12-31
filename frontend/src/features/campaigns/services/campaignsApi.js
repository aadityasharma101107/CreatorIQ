import axiosClient from "../../../lib/axiosClient";

export const fetchCampaigns = async ({
  status = "all",
  platform = "all",
} = {}) => {
  const params = {};
  if (status && status !== "all") params.status = status;
  if (platform && platform !== "all") params.platform = platform;

  const { data } = await axiosClient.get("/campaigns", { params });
  return data;
};

export const createCampaign = async (payload) => {
  const { data } = await axiosClient.post("/campaigns", payload);
  return data;
};

export const updateCampaign = async (campaignId, payload) => {
  const { data } = await axiosClient.patch(`/campaigns/${campaignId}`, payload);
  return data;
};

export const deleteCampaign = async (campaignId) => {
  const { data } = await axiosClient.delete(`/campaigns/${campaignId}`);
  return data;
};

// --- Campaign Creator Assignments ---
export const addCreatorToCampaign = async (campaignId, payload) => {
  const { data } = await axiosClient.post(
    `/campaigns/${campaignId}/creators`,
    payload
  );
  return data;
};

export const updateCampaignCreator = async (
  campaignId,
  assignmentId,
  payload
) => {
  const { data } = await axiosClient.patch(
    `/campaigns/${campaignId}/creators/${assignmentId}`,
    payload
  );
  return data;
};

export const removeCreatorFromCampaign = async (campaignId, assignmentId) => {
  const { data } = await axiosClient.delete(
    `/campaigns/${campaignId}/creators/${assignmentId}`
  );
  return data;
};
