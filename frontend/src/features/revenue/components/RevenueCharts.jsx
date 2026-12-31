import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
} from "recharts";

const SOURCE_COLORS = ["#6366f1", "#10b981", "#f59e0b", "#ec4899", "#0ea5e9"];

export default function RevenueCharts({
  trends = [],
  sourceBreakdown = [],
  platformBreakdown = [],
}) {
  const nonZeroSources = sourceBreakdown.filter((s) => s.amount > 0);

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
      {/* Revenue Trend Area Chart */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs xl:col-span-2">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Revenue Trends</h3>
            <p className="text-xs text-slate-500">
              Daily total earnings / sponsorship allocation over time
            </p>
          </div>
        </div>

        {trends.length === 0 ? (
          <div className="flex h-64 items-center justify-center text-xs text-slate-400">
            No trend data yet for the selected period.
          </div>
        ) : (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trends}>
                <defs>
                  <linearGradient id="revTotalFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 11, fill: "#64748b" }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: "#64748b" }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: "12px",
                    borderColor: "#e2e8f0",
                    fontSize: "12px",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="total"
                  name="Total"
                  stroke="#6366f1"
                  strokeWidth={2.5}
                  fill="url(#revTotalFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Revenue Sources Donut Chart */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <h3 className="text-sm font-bold text-slate-900">Revenue Sources</h3>
        <p className="mb-3 text-xs text-slate-500">
          Share across the 5 monetization streams
        </p>

        {nonZeroSources.length === 0 ? (
          <div className="flex h-56 items-center justify-center text-xs text-slate-400">
            Log entries to see source breakdown.
          </div>
        ) : (
          <>
            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={nonZeroSources}
                    dataKey="amount"
                    nameKey="label"
                    innerRadius={45}
                    outerRadius={70}
                    paddingAngle={3}
                  >
                    {nonZeroSources.map((entry, idx) => (
                      <Cell
                        key={entry.source}
                        fill={SOURCE_COLORS[idx % SOURCE_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value) => `$${Number(value).toLocaleString()}`}
                    contentStyle={{
                      borderRadius: "10px",
                      borderColor: "#e2e8f0",
                      fontSize: "12px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="mt-2 space-y-1.5">
              {nonZeroSources.map((item, idx) => (
                <div
                  key={item.source}
                  className="flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-2 truncate">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{
                        backgroundColor:
                          SOURCE_COLORS[idx % SOURCE_COLORS.length],
                      }}
                    />
                    <span className="truncate text-slate-700">{item.label}</span>
                  </div>
                  <span className="font-semibold text-slate-900">
                    {item.percentage}%
                  </span>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Platform Comparison Bar Chart */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs xl:col-span-3">
        <div className="mb-4">
          <h3 className="text-sm font-bold text-slate-900">
            Platform Monetization Comparison
          </h3>
          <p className="text-xs text-slate-500">
            Total revenue / sponsorship value grouped by social platform
          </p>
        </div>

        {platformBreakdown.length === 0 ? (
          <div className="flex h-48 items-center justify-center text-xs text-slate-400">
            No platform monetization data yet.
          </div>
        ) : (
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={platformBreakdown}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  dataKey="platform"
                  tick={{ fontSize: 12, fill: "#475569" }}
                  tickFormatter={(v) => v.toUpperCase()}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: "#64748b" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(value) => `$${Number(value).toLocaleString()}`}
                  contentStyle={{
                    borderRadius: "10px",
                    borderColor: "#e2e8f0",
                    fontSize: "12px",
                  }}
                />
                <Bar
                  dataKey="amount"
                  name="Revenue"
                  fill="#6366f1"
                  radius={[8, 8, 0, 0]}
                  barSize={42}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}
