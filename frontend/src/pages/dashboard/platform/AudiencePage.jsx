// 2. frontend/src/pages/dashboard/platform/AudiencePage.jsx
import { useOutletContext } from "react-router-dom";
import MetricCard from "../../../components/charts/MetricCard";
import TrendAreaChart from "../../../components/charts/TrendAreaChart";
import AudienceDemographics from "../../../features/analytics/components/AudienceDemographics";

export default function AudiencePage() {
  const { analytics, audience, platformConfig, rangeDays, isLoading } = useOutletContext();
  if (!analytics?.account?.is_connected) return null;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <MetricCard
          label={`Total ${platformConfig.audienceLabel}`}
          value={Number(analytics.account.followers_count).toLocaleString()}
          subtitle={`Active on ${platformConfig.name}`}
        />
        <MetricCard
          label={`New ${platformConfig.audienceLabel} (${rangeDays}d)`}
          value={`+${Number(analytics.kpis.followers_gained).toLocaleString()}`}
          delta={analytics.kpis.followers_change_pct}
          subtitle="Period-over-period growth"
        />
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <h2 className="mb-1 text-base font-bold text-slate-900">
          Daily {platformConfig.audienceLabel} Growth
        </h2>
        <p className="mb-4 text-xs text-slate-500">
          Net new {platformConfig.audienceLabel.toLowerCase()} acquired per day
        </p>
        <TrendAreaChart
          data={analytics.trend}
          dataKey="followers_gained"
          color={platformConfig.primaryColor}
          label={`New ${platformConfig.audienceLabel}`}
          height={280}
        />
      </div>
      
      {/* Phase 4A / Milestone 2: Deep Audience Demographics */}
      {isLoading && !audience ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Loading {platformConfig.name} audience demographics...
        </div>
      ) : (
        <AudienceDemographics
          data={audience}
          platformConfig={platformConfig}
        />
      )}
    </div>
  );
}