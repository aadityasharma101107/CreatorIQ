import { useMemo, useState } from "react";
import TopContentTable from "../../../components/charts/TopContentTable";
import Can from "../../auth/components/Can";

export default function TopPerforming({ items = [], platformConfig }) {
  const [selectedType, setSelectedType] = useState("ALL");

  const contentTypes = useMemo(() => {
    const unique = Array.from(new Set(items.map((item) => item.content_type)));
    return ["ALL", ...unique];
  }, [items]);

  const filteredItems = useMemo(() => {
    if (selectedType === "ALL") return items;
    return items.filter((item) => item.content_type === selectedType);
  }, [items, selectedType]);

  const handleExportCsv = () => {
    if (!filteredItems.length) return;
    const headers = [
      "Title",
      "Format",
      "Published Date",
      "Views",
      "Likes",
      "Comments",
      "Shares",
      "Engagement Rate (%)",
    ];
    const rows = filteredItems.map((item) => [
      `"${String(item.title).replace(/"/g, '""')}"`,
      item.content_type,
      new Date(item.published_at).toISOString().split("T")[0],
      item.views,
      item.likes,
      item.comments,
      item.shares,
      item.engagement_rate,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");

    const link = document.createElement("a");
    link.setAttribute("href", encodeURI(csvContent));
    link.setAttribute(
      "download",
      `${platformConfig?.id || "platform"}-top-content.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
      <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Top Performing Content
          </h2>
          <p className="text-xs text-slate-500">
            Ranked by total {platformConfig?.viewsLabel?.toLowerCase() || "views"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Format Filter Pills */}
          <div className="flex flex-wrap gap-1 rounded-xl bg-slate-100 p-1">
            {contentTypes.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setSelectedType(type)}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  selectedType === type
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {type === "ALL" ? "All Formats" : type}
              </button>
            ))}
          </div>

          {/* RBAC-Protected CSV Export */}
          <Can perform="reports:export">
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={!filteredItems.length}
              className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
            >
              ↓ Export CSV
            </button>
          </Can>
        </div>
      </div>

      <TopContentTable
        items={filteredItems}
        accentColor={platformConfig?.primaryColor || "#4F46E5"}
      />
    </div>
  );
}