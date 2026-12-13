import ReachDonutChart from "../../../components/charts/ReachDonutChart";

const FORMAT_COLORS = ["#4F46E5", "#06B6D4", "#EC4899", "#F59E0B", "#10B981"];

export default function Reachanalysis({
  contentBreakdown = [],
  platformConfig,
}) {
  const chartData = contentBreakdown.map((item, idx) => ({
    name: `${item.content_type} (${item.count})`,
    value: item.total_views,
    color:
      idx === 0
        ? platformConfig?.primaryColor || FORMAT_COLORS[0]
        : FORMAT_COLORS[idx % FORMAT_COLORS.length],
  }));

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
      <div className="mb-3">
        <h2 className="text-base font-bold text-slate-900">
          {platformConfig?.viewsLabel || "Reach"} Share by Format
        </h2>
        <p className="text-xs text-slate-500">
          Distribution of total views across published content types
        </p>
      </div>

      {chartData.length > 0 ? (
        <ReachDonutChart
          data={chartData}
          nameKey="name"
          valueKey="value"
          height={260}
        />
      ) : (
        <div className="flex h-60 items-center justify-center text-sm text-slate-400">
          No format breakdown available yet.
        </div>
      )}
    </div>
  );
}