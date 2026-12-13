import { useState } from "react";
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from "recharts";
import {
  TrendingUp,
  Zap,
  Hash,
  Target,
  Users,
  Sparkles,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";

const STATUS_BADGES = {
  Rising: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Stable: "bg-sky-50 text-sky-700 border-sky-200",
  Saturated: "bg-amber-50 text-amber-700 border-amber-200",
};

const MOMENTUM_BADGES = {
  Accelerating: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Steady: "bg-indigo-50 text-indigo-700 border-indigo-200",
  Cooling: "bg-rose-50 text-rose-700 border-rose-200",
};

export default function GrowthTrendAnalysis({ data, platformConfig }) {
  const [forecastMode, setForecastMode] = useState("reach"); // "reach" | "followers"

  if (!data) return null;

  const {
    kpis = {},
    forecast_series = [],
    trend_spikes = [],
    hashtags = [],
    content_growth = [],
    forecast_days = 14,
  } = data;

  const accentColor = platformConfig?.primaryColor || "#6366f1";

  const formattedSeries = forecast_series.map((pt) => ({
    ...pt,
    shortDate: new Date(pt.date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    }),
  }));

  return (
    <div className="space-y-6">
      {/* Row 1: Growth Monitoring & Forecasting KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wider">
              Daily Velocity
            </span>
            <TrendingUp className="h-4 w-4 text-indigo-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            +{Number(kpis.daily_follower_velocity || 0).toLocaleString()}/day
          </p>
          <p className="mt-1 flex items-center gap-1 text-xs font-medium text-emerald-600">
            <ArrowUpRight className="h-3.5 w-3.5" />
            {kpis.follower_growth_pct >= 0 ? "+" : ""}
            {kpis.follower_growth_pct}% vs prior period
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wider">
              Predicted 30d Reach
            </span>
            <Target className="h-4 w-4 text-sky-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {Number(kpis.predicted_30d_reach || 0).toLocaleString()}
          </p>
          <p className="mt-1 flex items-center gap-1 text-xs font-medium text-sky-600">
            <ArrowUpRight className="h-3.5 w-3.5" />
            {kpis.reach_momentum_pct >= 0 ? "+" : ""}
            {kpis.reach_momentum_pct}% reach momentum
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wider">
              Projected 30d {platformConfig?.audienceLabel || "Followers"}
            </span>
            <Users className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {Number(kpis.projected_30d_followers || 0).toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            OLS trend projection milestone
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wider">
              Breakout Spikes
            </span>
            <Zap className="h-4 w-4 text-amber-500" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {kpis.breakout_days_count || 0} Detected
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Days exceeding 1.25σ reach baseline
          </p>
        </div>
      </div>

      {/* Row 2: Reach Prediction & Audience Growth Forecast Chart */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              {forecastMode === "reach"
                ? `Reach Prediction (${forecast_days}-Day Forecast)`
                : `Audience Growth Forecast (${forecast_days}-Day Projection)`}
            </h3>
            <p className="text-xs text-slate-500">
              Solid line shows historical actuals; dashed line indicates OLS
              forecast trajectory
            </p>
          </div>

          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1">
            <button
              type="button"
              onClick={() => setForecastMode("reach")}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                forecastMode === "reach"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Reach Prediction
            </button>
            <button
              type="button"
              onClick={() => setForecastMode("followers")}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                forecastMode === "followers"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Audience Forecast
            </button>
          </div>
        </div>

        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            {forecastMode === "reach" ? (
              <ComposedChart data={formattedSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="shortDate" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={12} />
                <Tooltip
                  formatter={(value, name) => [
                    Number(value).toLocaleString(),
                    name,
                  ]}
                />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="views_upper"
                  name="Upper Confidence"
                  stroke="none"
                  fill="#e0e7ff"
                  fillOpacity={0.5}
                />
                <Line
                  type="monotone"
                  dataKey="actual_views"
                  name="Actual Reach"
                  stroke={accentColor}
                  strokeWidth={2.5}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="predicted_views"
                  name="Predicted Reach"
                  stroke="#f59e0b"
                  strokeWidth={2.5}
                  strokeDasharray="6 4"
                  dot={false}
                />
              </ComposedChart>
            ) : (
              <ComposedChart data={formattedSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="shortDate" stroke="#64748b" fontSize={12} />
                <YAxis
                  domain={["auto", "auto"]}
                  stroke="#64748b"
                  fontSize={12}
                />
                <Tooltip
                  formatter={(value, name) => [
                    Number(value).toLocaleString(),
                    name,
                  ]}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="actual_followers"
                  name="Actual Audience"
                  stroke={accentColor}
                  strokeWidth={2.5}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="predicted_followers"
                  name="Projected Audience"
                  stroke="#10b981"
                  strokeWidth={2.5}
                  strokeDasharray="6 4"
                  dot={false}
                />
              </ComposedChart>
            )}
          </ResponsiveContainer>
        </div>
      </div>

      {/* Row 3: Trend Detection Spikes + Content Growth Tracking */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Trend Detection */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Trend Detection & Breakout Surges
              </h3>
              <p className="text-xs text-slate-500">
                High-velocity anomalous spikes & top-driving content
              </p>
            </div>
            <Sparkles className="h-5 w-5 text-amber-500" />
          </div>

          <div className="space-y-3">
            {trend_spikes.map((spike, idx) => (
              <div
                key={`${spike.date}-${idx}`}
                className="flex items-start justify-between gap-4 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">
                      {spike.multiplier_vs_avg}x Avg
                    </span>
                    <span className="text-xs font-medium text-slate-500">
                      {spike.date} • {spike.metric_label}
                    </span>
                  </div>
                  <p className="mt-1 truncate text-sm font-semibold text-slate-800">
                    {spike.driver_title}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-slate-900">
                    {Number(spike.value).toLocaleString()}
                  </p>
                  <p className="text-[11px] text-slate-500">views</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Content Growth Tracking */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="mb-4">
            <h3 className="text-base font-bold text-slate-900">
              Content Growth Tracking by Format
            </h3>
            <p className="text-xs text-slate-500">
              Recent vs. baseline average reach per content format
            </p>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={content_growth}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="content_type" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={12} />
                <Tooltip
                  formatter={(value) => Number(value).toLocaleString()}
                />
                <Legend />
                <Bar
                  dataKey="previous_avg_views"
                  name="Baseline Avg"
                  fill="#cbd5e1"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  dataKey="recent_avg_views"
                  name="Recent Avg"
                  fill={accentColor}
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {content_growth.map((item) => (
              <span
                key={item.content_type}
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold ${
                  MOMENTUM_BADGES[item.momentum_label] ||
                  MOMENTUM_BADGES.Steady
                }`}
              >
                {item.content_type}: {item.growth_pct >= 0 ? "+" : ""}
                {item.growth_pct}% ({item.momentum_label})
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Row 4: Hashtag Analysis Table */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Hashtag Analysis & Topic Velocity
            </h3>
            <p className="text-xs text-slate-500">
              Reach contribution, engagement rate, and trend momentum by tag
            </p>
          </div>
          <Hash className="h-5 w-5 text-indigo-600" />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <th className="pb-3 pr-4">Hashtag</th>
                <th className="pb-3 px-4">Posts</th>
                <th className="pb-3 px-4">Total Reach</th>
                <th className="pb-3 px-4">Avg Engagement</th>
                <th className="pb-3 px-4">Growth</th>
                <th className="pb-3 pl-4 text-right">Trend Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {hashtags.map((tag) => (
                <tr key={tag.hashtag} className="hover:bg-slate-50/70">
                  <td className="py-3 pr-4 font-semibold text-indigo-600">
                    {tag.hashtag}
                  </td>
                  <td className="py-3 px-4 text-slate-600">{tag.post_count}</td>
                  <td className="py-3 px-4 font-medium text-slate-900">
                    {Number(tag.total_reach).toLocaleString()}
                  </td>
                  <td className="py-3 px-4 text-slate-700">
                    {tag.avg_engagement_rate}%
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`inline-flex items-center gap-0.5 font-semibold ${
                        tag.growth_pct >= 0
                          ? "text-emerald-600"
                          : "text-rose-600"
                      }`}
                    >
                      {tag.growth_pct >= 0 ? (
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      ) : (
                        <ArrowDownRight className="h-3.5 w-3.5" />
                      )}
                      {tag.growth_pct >= 0 ? "+" : ""}
                      {tag.growth_pct}%
                    </span>
                  </td>
                  <td className="py-3 pl-4 text-right">
                    <span
                      className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                        STATUS_BADGES[tag.trend_status] || STATUS_BADGES.Stable
                      }`}
                    >
                      {tag.trend_status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}