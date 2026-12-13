import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from "recharts";
import { Users, Globe, Clock, UserCheck, Smartphone } from "lucide-react";

const GENDER_COLORS = ["#6366f1", "#ec4899", "#14b8a6", "#f59e0b"];
const DEVICE_COLORS = ["#4f46e5", "#0ea5e9", "#10b981", "#f97316"];

export default function AudienceDemographics({ data, platformConfig }) {
  if (!data) return null;

  const {
    summary = {},
    age_groups = [],
    gender_split = [],
    top_geographies = [],
    peak_active_hours = [],
    device_usage = [],
  } = data;

  const accentColor = platformConfig?.primarycolor || "#6366f1";

  return (
    <div className="space-y-6">
      {/* Row 1: Audience Summary KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wider">
              Dominant Age
            </span>
            <Users className="h-4 w-4 text-indigo-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {summary.dominant_age_group || "N/A"}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Sampled: {(summary.total_sampled_audience || 0).toLocaleString()}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wider">
              Primary Gender
            </span>
            <UserCheck className="h-4 w-4 text-pink-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {summary.dominant_gender || "N/A"}
          </p>
          <p className="mt-1 text-xs text-slate-500">Largest audience split</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wider">
              Top Geography
            </span>
            <Globe className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {summary.top_country || "N/A"}
          </p>
          <p className="mt-1 text-xs text-slate-500">Highest regional reach</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wider">
              Peak Active Hour
            </span>
            <Clock className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {summary.peak_active_window || "N/A"}
          </p>
          <p className="mt-1 text-xs text-slate-500">Best posting window</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wider">
              Primary Device
            </span>
            <Smartphone className="h-4 w-4 text-sky-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {summary.primary_device || "N/A"}
          </p>
          <p className="mt-1 text-xs text-slate-500">Top viewing platform</p>
        </div>
      </div>

      {/* Row 2: Age Distribution Bar Chart + Gender Split Donut Chart */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
          <h3 className="text-base font-semibold text-slate-900">
            Age Group Distribution (%)
          </h3>
          <p className="mb-4 text-xs text-slate-500">
            Follower share across age brackets
          </p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={age_groups}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="age_group" stroke="#64748b" fontSize={12} />
                <YAxis unit="%" stroke="#64748b" fontSize={12} />
                <Tooltip
                  formatter={(value, _name, props) => [
                    `${value}% (${props.payload.audience_count.toLocaleString()})`,
                    "Audience Share",
                  ]}
                />
                <Bar
                  dataKey="percentage"
                  fill={accentColor}
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-base font-semibold text-slate-900">
            Gender Split
          </h3>
          <p className="mb-4 text-xs text-slate-500">
            Audience composition by gender
          </p>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={gender_split}
                  dataKey="percentage"
                  nameKey="gender"
                  cx="50%"
                  cy="50%"
                  innerRadius={48}
                  outerRadius={76}
                  paddingAngle={4}
                >
                  {gender_split.map((entry, idx) => (
                    <Cell
                      key={entry.gender}
                      fill={GENDER_COLORS[idx % GENDER_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip formatter={(val) => `${val}%`} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-3 space-y-2">
            {gender_split.map((item, idx) => (
              <div
                key={item.gender}
                className="flex items-center justify-between text-sm"
              >
                <div className="flex items-center gap-2">
                  <span
                    className="h-3 w-3 rounded-full"
                    style={{
                      backgroundColor:
                        GENDER_COLORS[idx % GENDER_COLORS.length],
                    }}
                  />
                  <span className="text-slate-700">{item.gender}</span>
                </div>
                <span className="font-semibold text-slate-900">
                  {item.percentage}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Row 3: Top Geographies + Peak Active Hours + Device Usage */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-base font-semibold text-slate-900">
            Top Geographies
          </h3>
          <p className="mb-4 text-xs text-slate-500">
            Audience concentration by country
          </p>
          <div className="space-y-4">
            {top_geographies.map((geo) => (
              <div key={geo.country}>
                <div className="mb-1 flex justify-between text-sm">
                  <span className="font-medium text-slate-700">
                    {geo.country}
                  </span>
                  <span className="text-slate-600">
                    {geo.percentage}% ({geo.audience_count.toLocaleString()})
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-emerald-500"
                    style={{ width: `${Math.min(geo.percentage, 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-base font-semibold text-slate-900">
            Peak Active Hours
          </h3>
          <p className="mb-4 text-xs text-slate-500">
            Hourly online audience activity
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={peak_active_hours}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="hour_slot" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={12} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="active_users"
                  stroke="#f59e0b"
                  fill="#fef3c7"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-base font-semibold text-slate-900">
            Device Usage
          </h3>
          <p className="mb-4 text-xs text-slate-500">
            How your audience consumes content
          </p>
          <div className="space-y-4">
            {device_usage.map((dev, idx) => (
              <div key={dev.device}>
                <div className="mb-1 flex justify-between text-sm">
                  <span className="font-medium text-slate-700">
                    {dev.device}
                  </span>
                  <span className="text-slate-600">
                    {dev.percentage}% ({dev.audience_count.toLocaleString()})
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${Math.min(dev.percentage, 100)}%`,
                      backgroundColor:
                        DEVICE_COLORS[idx % DEVICE_COLORS.length],
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}