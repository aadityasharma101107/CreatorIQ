import {
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

const FALLBACK_COLORS = ["#4F46E5", "#06B6D4", "#EC4899", "#F59E0B", "#10B981"];

export default function ReachDonutChart({
  data = [],
  nameKey = "name",
  valueKey = "value",
  height = 260,
}) {
  return (
    <div style={{ width: "100%", height }}>
      <ResponsiveContainer>
        <PieChart>
          <Pie
            data={data}
            dataKey={valueKey}
            nameKey={nameKey}
            cx="50%"
            cy="50%"
            innerRadius={62}
            outerRadius={92}
            paddingAngle={3}
          >
            {data.map((entry, idx) => (
              <Cell
                key={idx}
                fill={entry.color || FALLBACK_COLORS[idx % FALLBACK_COLORS.length]}
              />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              borderRadius: "12px",
              borderColor: "#E2E8F0",
              fontSize: "12px",
            }}
            formatter={(val) => Number(val).toLocaleString()}
          />
          <Legend wrapperStyle={{ fontSize: "12px" }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}