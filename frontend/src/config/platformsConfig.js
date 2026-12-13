export const PLATFORM_LIST = [
  {
    id: "youtube",
    name: "YouTube",
    shortName: "YT",
    audienceLabel: "Subscribers",
    viewsLabel: "Video Views",
    handlePlaceholder: "@sharma_aaditya",
    primaryColor: "#EF4444", // Red-500
    secondaryColor: "#FCA5A5",
    badgeClass: "bg-red-50 text-red-700 border-red-200",
    dotClass: "bg-red-500",
  },
  {
    id: "instagram",
    name: "Instagram",
    shortName: "IG",
    audienceLabel: "Followers",
    viewsLabel: "Plays & Reach",
    handlePlaceholder: "@sharma.aaditya",
    primaryColor: "#EC4899", // Pink-500
    secondaryColor: "#F9A8D4",
    badgeClass: "bg-pink-50 text-pink-700 border-pink-200",
    dotClass: "bg-pink-500",
  },
  {
    id: "x",
    name: "X (Twitter)",
    shortName: "X",
    audienceLabel: "Followers",
    viewsLabel: "Impressions",
    handlePlaceholder: "@sharma_aaditya",
    primaryColor: "#0F172A", // Slate-900
    secondaryColor: "#94A3B8",
    badgeClass: "bg-slate-100 text-slate-800 border-slate-300",
    dotClass: "bg-slate-900",
  },
  {
    id: "tiktok",
    name: "TikTok",
    shortName: "TT",
    audienceLabel: "Followers",
    viewsLabel: "Video Views",
    handlePlaceholder: "@sharma_aaditya",
    primaryColor: "#06B6D4", // Cyan-500
    secondaryColor: "#67E8F9",
    badgeClass: "bg-cyan-50 text-cyan-700 border-cyan-200",
    dotClass: "bg-cyan-500",
  },
  {
    id: "facebook",
    name: "Facebook",
    shortName: "FB",
    audienceLabel: "Followers",
    viewsLabel: "Reach & Views",
    handlePlaceholder: "@sharma.aaditya",
    primaryColor: "#2563EB", // Blue-600
    secondaryColor: "#93C5FD",
    badgeClass: "bg-blue-50 text-blue-700 border-blue-200",
    dotClass: "bg-blue-600",
  },
  {
    id: "linkedin",
    name: "LinkedIn",
    shortName: "IN",
    audienceLabel: "Followers",
    viewsLabel: "Impressions",
    handlePlaceholder: "aaditya-sharma",
    primaryColor: "#0A66C2", // LinkedIn Blue
    secondaryColor: "#7DD3FC",
    badgeClass: "bg-sky-50 text-sky-700 border-sky-200",
    dotClass: "bg-sky-600",
  },
];

export const PLATFORMS_BY_ID = Object.fromEntries(
  PLATFORM_LIST.map((platform) => [platform.id, platform])
);

export function getPlatformConfig(platformId) {
  return PLATFORMS_BY_ID[platformId?.toLowerCase()] || PLATFORMS_BY_ID.youtube;
}