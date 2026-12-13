import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ComparisonBarChart from "../../../components/charts/comparisonBarChart";
import MetricCard from "../../../components/charts/MetricCard";
import TrendAreaChart from "../../../components/charts/TrendAreaChart";
import { PLATFORMS_BY_ID } from "../../../config/platformsConfig";
import { getAllPlatformsOverview } from "../../../features/analytics/services/analyticsApi";
import { extractApiError } from "../../../features/auth/services/authApi";

function formatCompact(value) {
  const num = Number(value || 0);
  if (Math.abs(num) >= 1_000_000) return `${(num / 1_000_000).toFixed(2)}M`;
  if (Math.abs(num) >= 1_000) return `${(num / 1_000).toFixed(1)}K`;
  return num.toLocaleString();
}

export default function AllplatformsPage() {
  const [rangeDays, setRangeDays] = useState(30);
  const [overview, setOverview] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setError("");

    getAllPlatformsOverview(rangeDays)
      .then((data) => {
        if (active) setOverview(data);
      })
      .catch((err) => {
        if (active) {
          setError(extractApiError(err, "Failed to load all-platforms overview."));
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [rangeDays]);

  if (isLoading && !overview) {
    return (
      <div className="py-16 text-center text-sm text-slate-500">
        Loading cross-platform analytics...
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
        {error}
      </div>
    );
  }

  const comparisonChartData = (overview?.platforms || [])
    .filter((p) => p.is_connected)
    .map((p) => {
      const cfg = PLATFORMS_BY_ID[p.platform];
      return {
        name: cfg?.name || p.platform,
        value: p.total_views,
        color: cfg?.primaryColor || "#4F46E5",
      };
    });

  return (
    <div className="space-y-6">
      {/* Header & Date Range Selector */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            All Platforms Overview
          </h1>
          <p className="text-sm text-slate-500">
            Unified performance across {overview?.connected_count || 0} of 6 connected channels
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-xs">
          {[7, 30, 90].map((days) => (
            <button
              key={days}
              type="button"
              onClick={() => setRangeDays(days)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                rangeDays === days
                  ? "bg-indigo-600 text-white"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {days}d
            </button>
          ))}
        </div>
      </div>

      {/* Unified KPI Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Total Audience"
          value={formatCompact(overview?.total_followers)}
          subtitle={`Across ${overview?.connected_count || 0} active platforms`}
        />
        <MetricCard
          label="Combined Views & Reach"
          value={formatCompact(overview?.total_views)}
          subtitle={`Last ${rangeDays} days`}
        />
        <MetricCard
          label="Avg. Engagement Rate"
          value={`${Number(overview?.avg_engagement_rate || 0).toFixed(2)}%`}
          subtitle="Weighted across connected channels"
        />
        <MetricCard
          label="Total Interactions"
          value={formatCompact(overview?.total_interactions)}
          subtitle="Likes, comments & shares"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <h2 className="mb-1 text-base font-bold text-slate-900">
            Combined Daily Views Trend
          </h2>
          <p className="mb-4 text-xs text-slate-500">
            Aggregated reach across all connected social accounts
          </p>
          {overview?.combined_trend?.length > 0 ? (
            <TrendAreaChart
              data={overview.combined_trend}
              dataKey="views"
              color="#4F46E5"
              label="Total Views"
              height={260}
            />
          ) : (
            <div className="flex h-60 items-center justify-center text-sm text-slate-400">
              Connect at least one platform below to visualize combined trends.
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <h2 className="mb-1 text-base font-bold text-slate-900">
            Views by Platform
          </h2>
          <p className="mb-4 text-xs text-slate-500">
            Side-by-side reach comparison across connected channels
          </p>
          {comparisonChartData.length > 0 ? (
            <ComparisonBarChart
              data={comparisonChartData}
              xKey="name"
              yKey="value"
              valueLabel="Views"
              height={260}
            />
          ) : (
            <div className="flex h-60 items-center justify-center text-sm text-slate-400">
              No connected platforms to compare yet.
            </div>
          )}
        </div>
      </div>

      {/* 6-Platform Status Grid */}
      <div>
        <h2 className="mb-3 text-base font-bold text-slate-900">
          Connected Channels
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {(overview?.platforms || []).map((item) => {
            const cfg = PLATFORMS_BY_ID[item.platform];
            return (
              <div
                key={item.platform}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`flex h-9 w-9 items-center justify-center rounded-lg border text-xs font-bold ${cfg?.badgeClass}`}
                      >
                        {cfg?.shortName}
                      </span>
                      <div>
                        <h3 className="text-sm font-bold text-slate-900">
                          {cfg?.name}
                        </h3>
                        <p className="text-xs text-slate-500">
                          {item.is_connected ? item.handle : "Not connected"}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        item.is_connected
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {item.is_connected ? "Active" : "Offline"}
                    </span>
                  </div>

                  {item.is_connected && (
                    <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-3 text-xs">
                      <div>
                        <p className="text-slate-400">{cfg?.audienceLabel}</p>
                        <p className="mt-0.5 text-sm font-bold text-slate-900">
                          {formatCompact(item.followers_count)}
                        </p>
                      </div>
                      <div>
                        <p className="text-slate-400">Views ({rangeDays}d)</p>
                        <p className="mt-0.5 text-sm font-bold text-slate-900">
                          {formatCompact(item.total_views)}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                <Link
                  to={`/dashboard/${item.platform}/content-analytics`}
                  className={`mt-4 block w-full rounded-xl px-4 py-2 text-center text-xs font-semibold transition ${
                    item.is_connected
                      ? "bg-slate-900 text-white hover:bg-slate-800"
                      : "border border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100"
                  }`}
                >
                  {item.is_connected ? "Open Analytics →" : "+ Connect Channel"}
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}