import axiosClient from "../../../lib/axiosClient";

export const fetchAdminDashboard = async ({ search = "", role = "" } = {}) => {
  const params = {};
  if (search.trim()) params.search = search.trim();
  if (role.trim()) params.role = role.trim();

  const { data } = await axiosClient.get("/admin/dashboard", { params });
  return data;
};
