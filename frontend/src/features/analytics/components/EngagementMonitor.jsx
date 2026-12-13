import TrendAreaChart from "../../../components/charts/TrendAreaChart";

export default function EngagementMonitor({
  kpis,
  trend = [],
  platformConfig,
  rangeDays = 30,
}) {
  if (!kpis) return null;

  const interactionsPerThousand =
    kpis.total_views > 0
      ? ((kpis.total_interactions / kpis.total_views) * 1000).toFixed(1)
      : "0.0";

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
      <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Engagement & Interaction Velocity
          </h2>
          <p className="text-xs text-slate-500">
            Daily likes, comments, and shares over the last {rangeDays} days
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <div className="rounded-lg bg-slate-50 px-3 py-1.5">
            <span className="text-slate-500">Total Interactions: </span>
            <span className="font-bold text-slate-900">
              {Number(kpis.total_interactions || 0).toLocaleString()}
            </span>
          </div>
          <div className="rounded-lg bg-slate-50 px-3 py-1.5">
            <span className="text-slate-500">Per 1K Views: </span>
            <span className="font-bold text-slate-900">
              {interactionsPerThousand}
            </span>
          </div>
        </div>
      </div>

      <TrendAreaChart
        data={trend}
        dataKey="engagements"
        color="#10B981"
        label="Interactions"
        height={250}
      />
    </div>
  );
}