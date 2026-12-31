import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

const ROLE_COLORS = ["#10b981", "#8b5cf6", "#f59e0b", "#6366f1"];

export default function AdminCharts({
  usersByRole = [],
  accountsByPlatform = [],
}) {
  const nonZeroRoles = usersByRole.filter((r) => r.count > 0);

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
      {/* Users by Role Donut */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <h3 className="text-sm font-bold text-slate-900">Users by Role</h3>
        <p className="mb-3 text-xs text-slate-500">
          Distribution across creators, agencies, marketing teams, and admins
        </p>

        {nonZeroRoles.length === 0 ? (
          <div className="flex h-52 items-center justify-center text-xs text-slate-400">
            No user data available.
          </div>
        ) : (
          <>
            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={nonZeroRoles}
                    dataKey="count"
                    nameKey="label"
                    innerRadius={45}
                    outerRadius={70}
                    paddingAngle={3}
                  >
                    {nonZeroRoles.map((entry, idx) => (
                      <Cell
                        key={entry.role}
                        fill={ROLE_COLORS[idx % ROLE_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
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
              {nonZeroRoles.map((item, idx) => (
                <div
                  key={item.role}
                  className="flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{
                        backgroundColor: ROLE_COLORS[idx % ROLE_COLORS.length],
                      }}
                    />
                    <span className="text-slate-700">{item.label}</span>
                  </div>
                  <span className="font-semibold text-slate-900">
                    {item.count}
                  </span>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Connected Accounts by Platform Bar Chart */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs xl:col-span-2">
        <div className="mb-4">
          <h3 className="text-sm font-bold text-slate-900">
            Connected Accounts by Platform
          </h3>
          <p className="text-xs text-slate-500">
            Total active OAuth/social connections per platform across all users
          </p>
        </div>

        {accountsByPlatform.length === 0 ? (
          <div className="flex h-56 items-center justify-center text-xs text-slate-400">
            No connected social accounts yet.
          </div>
        ) : (
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={accountsByPlatform}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  dataKey="platform"
                  tick={{ fontSize: 12, fill: "#475569" }}
                  tickFormatter={(v) => v.toUpperCase()}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: "#64748b" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: "10px",
                    borderColor: "#e2e8f0",
                    fontSize: "12px",
                  }}
                />
                <Bar
                  dataKey="count"
                  name="Connected Accounts"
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
