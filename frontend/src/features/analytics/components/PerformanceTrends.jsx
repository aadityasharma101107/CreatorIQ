import MetricCard from "../../../components/charts/MetricCard";
import TrendAreaChart from "../../../components/charts/TrendAreaChart";

function formatCompact(value) {
  const num = Number(value || 0);
  if (Math.abs(num) >= 1_000_000) return `${(num / 1_000_000).toFixed(2)}M`;
  if (Math.abs(num) >= 1_000) return `${(num / 1_000).toFixed(1)}K`;
  return num.toLocaleString();
}

export default function PerformanceTrends({
  kpis,
  trend = [],
  platformConfig,
  rangeDays = 30,
}) {
  if (!kpis) return null;

  return (
    <div className="space-y-6">
      {/* 4-Card KPI Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label={platformConfig.viewsLabel}
          value={formatCompact(kpis.total_views)}
          delta={kpis.views_change_pct}
          subtitle={`Last ${rangeDays} days`}
        />
        <MetricCard
          label="Avg. Engagement Rate"
          value={`${Number(kpis.avg_engagement_rate || 0).toFixed(2)}%`}
          delta={kpis.engagement_change_pct}
          subtitle={`${formatCompact(kpis.total_interactions)} interactions`}
        />
        <MetricCard
          label={`Net ${platformConfig.audienceLabel}`}
          value={`+${formatCompact(kpis.followers_gained)}`}
          delta={kpis.followers_change_pct}
          subtitle={`Gained in ${rangeDays} days`}
        />
        <MetricCard
          label="Watch Time"
          value={`${formatCompact(kpis.total_watch_time_hours)} hrs`}
          subtitle="Total content consumption"
        />
      </div>

      {/* Views & Reach Trend Chart */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              {platformConfig.viewsLabel} Over Time
            </h2>
            <p className="text-xs text-slate-500">
              Daily performance across the past {rangeDays} days
            </p>
          </div>
          <span
            className={`rounded-md border px-2.5 py-1 text-xs font-semibold ${platformConfig.badgeClass}`}
          >
            {platformConfig.name}
          </span>
        </div>

        <TrendAreaChart
          data={trend}
          dataKey="views"
          color={platformConfig.primaryColor}
          label={platformConfig.viewsLabel}
          height={290}
        />
      </div>
    </div>
  );
}