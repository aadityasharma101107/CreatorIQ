// 1. frontend/src/pages/dashboard/platform/overviewPage.jsx
import { useOutletContext } from "react-router-dom";
import GrowthTrendAnalysis from "../../../features/analytics/components/GrowthTrendAnalysis";
import PerformanceTrends from "../../../features/analytics/components/PerformanceTrends";
import TopPerforming from "../../../features/analytics/components/TopPerforming";


export default function OverviewPage() {
  const { analytics, growth, platformConfig, rangeDays, isLoading } = useOutletContext();
  if (!analytics?.account?.is_connected) return null;

  return (
    <div className="space-y-6">
      <PerformanceTrends
        kpis={analytics.kpis}
        trend={analytics.trend}
        platformConfig={platformConfig}
        rangeDays={rangeDays}
      />
      {/* Module 4: Growth Monitoring, Trend Detection, Hashtags & Forecasting */}
      {isLoading && !growth ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Loading {platformConfig.name} growth trends &amp; forecasts...
        </div>
      ) : (
        <GrowthTrendAnalysis
          data={growth}
          platformConfig={platformConfig}
        />
      )}
      <TopPerforming
        items={(analytics.top_content || []).slice(0, 3)}
        platformConfig={platformConfig}
      />
    </div>
  );
}