import axiosClient from "../../../lib/axiosClient";

export const fetchReportsCatalog = async () => {
  const { data } = await axiosClient.get("/reports");
  return data;
};

export const fetchReportPreview = async (
  reportType,
  { platform = "all", range = "30d" } = {}
) => {
  const params = { range };
  if (platform && platform !== "all") {
    params.platform = platform;
  }

  const { data } = await axiosClient.get(`/reports/${reportType}/preview`, {
    params,
  });
  return data;
};

export const downloadReportFile = async (
  reportType,
  format = "pdf",
  { platform = "all", range = "30d" } = {}
) => {
  const params = { format, range };
  if (platform && platform !== "all") {
    params.platform = platform;
  }

  const response = await axiosClient.get(`/reports/${reportType}/export`, {
    params,
    responseType: "blob",
  });

  const ext = format === "excel" ? "xlsx" : format;
  const filename = `creatoriq_${reportType}_${range}.${ext}`;

  const url = window.URL.createObjectURL(new Blob([response.data]));
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};
