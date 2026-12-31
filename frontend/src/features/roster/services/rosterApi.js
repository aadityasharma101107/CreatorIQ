import axiosClient from "../../../lib/axiosClient";

export const fetchRoster = async ({
  platform = "all",
  status = "all",
  search = "",
} = {}) => {
  const params = {};
  if (platform && platform !== "all") params.platform = platform;
  if (status && status !== "all") params.status = status;
  if (search && search.trim()) params.search = search.trim();

  const { data } = await axiosClient.get("/roster", { params });
  return data;
};

export const addToRoster = async (payload) => {
  const { data } = await axiosClient.post("/roster", payload);
  return data;
};

export const updateRosterEntry = async (entryId, payload) => {
  const { data } = await axiosClient.patch(`/roster/${entryId}`, payload);
  return data;
};

export const deleteRosterEntry = async (entryId) => {
  const { data } = await axiosClient.delete(`/roster/${entryId}`);
  return data;
};
