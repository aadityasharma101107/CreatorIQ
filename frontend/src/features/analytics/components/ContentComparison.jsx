import ComparisonBarChart from "../../../components/charts/comparisonBarChart";

export default function ContentComparison({
  contentBreakdown = [],
  platformConfig,
}) {
  const chartData = contentBreakdown.map((item) => ({
    name: item.content_type,
    value: Number(item.avg_engagement_rate || 0),
    color: platformConfig?.primaryColor || "#4F46E5",
  }));

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
      <div className="mb-3">
        <h2 className="text-base font-bold text-slate-900">
          Engagement Rate by Content Format (%)
        </h2>
        <p className="text-xs text-slate-500">
          Compare which content style generates the deepest audience interaction
        </p>
      </div>

      {chartData.length > 0 ? (
        <ComparisonBarChart
          data={chartData}
          xKey="name"
          yKey="value"
          defaultColor={platformConfig?.primaryColor || "#4F46E5"}
          valueLabel="Avg Engagement (%)"
          height={260}
        />
      ) : (
        <div className="flex h-60 items-center justify-center text-sm text-slate-400">
          No content comparison data available yet.
        </div>
      )}
    </div>
  );
}