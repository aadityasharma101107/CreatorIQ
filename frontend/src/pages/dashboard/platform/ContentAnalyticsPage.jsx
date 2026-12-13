import { useOutletContext } from "react-router-dom";
import ContentComparison from "../../../features/analytics/components/ContentComparison";
import EngagementMonitor from "../../../features/analytics/components/EngagementMonitor";
import PerformanceTrends from "../../../features/analytics/components/PerformanceTrends";
import Reachanalysis from "../../../features/analytics/components/Reachanalysis";
import TopPerforming from "../../../features/analytics/components/TopPerforming";

export default function ContentAnalyticsPage() {
  const { analytics, platformConfig, rangeDays } = useOutletContext();

  if (!analytics?.account?.is_connected) return null;

  return (
    <div className="space-y-6">
      {/* 1. KPI Summary Cards + Views Area Trend */}
      <PerformanceTrends
        kpis={analytics.kpis}
        trend={analytics.trend}
        platformConfig={platformConfig}
        rangeDays={rangeDays}
      />

      {/* 2. Engagement & Interaction Velocity */}
      <EngagementMonitor
        kpis={analytics.kpis}
        trend={analytics.trend}
        platformConfig={platformConfig}
        rangeDays={rangeDays}
      />

      {/* 3. Reach Share Donut + Format Engagement Comparison Bar */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Reachanalysis
          contentBreakdown={analytics.content_breakdown}
          platformConfig={platformConfig}
        />
        <ContentComparison
          contentBreakdown={analytics.content_breakdown}
          platformConfig={platformConfig}
        />
      </div>

      {/* 4. Filterable Top Performing Content Table + CSV Export */}
      <TopPerforming
        items={analytics.top_content}
        platformConfig={platformConfig}
      />
    </div>
  );
}