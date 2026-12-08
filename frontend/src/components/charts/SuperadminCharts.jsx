import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const ROLE_COLORS = ["#16a34a", "#f59e0b", "#0f766e"];

const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-gray-100 bg-white p-3 text-xs shadow-sm">
      {label && <p className="mb-1 font-semibold text-gray-800">{label}</p>}
      {payload.map((entry) => <p key={entry.dataKey} className="text-gray-600">{entry.name || entry.dataKey}: <span className="font-semibold text-gray-900">{entry.value}</span></p>)}
    </div>
  );
};

export const UserDistributionChart = ({ data = [] }) => (
  <ResponsiveContainer width="100%" height={280}>
    <PieChart>
      <Pie data={data} dataKey="count" nameKey="role" cx="50%" cy="48%" innerRadius={58} outerRadius={92} paddingAngle={3}>
        {data.map((entry, index) => <Cell key={entry.role} fill={ROLE_COLORS[index % ROLE_COLORS.length]} />)}
      </Pie>
      <Tooltip content={<ChartTooltip />} />
      <Legend verticalAlign="bottom" height={32} />
    </PieChart>
  </ResponsiveContainer>
);

export const RegistrationTrendChart = ({ data = [] }) => (
  <ResponsiveContainer width="100%" height={280}>
    <BarChart data={data} margin={{ top: 10, right: 8, left: -18, bottom: 0 }}>
      <CartesianGrid stroke="#f3f4f6" vertical={false} />
      <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#6b7280" }} axisLine={false} tickLine={false} />
      <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#6b7280" }} axisLine={false} tickLine={false} />
      <Tooltip content={<ChartTooltip />} />
      <Legend />
      <Bar dataKey="members" name="Members" fill="#16a34a" radius={[5, 5, 0, 0]} />
      <Bar dataKey="admins" name="Admins" fill="#f59e0b" radius={[5, 5, 0, 0]} />
      <Bar dataKey="superadmins" name="Superadmins" fill="#0f766e" radius={[5, 5, 0, 0]} />
    </BarChart>
  </ResponsiveContainer>
);

export const WasteBreakdownChart = ({ data = [], nameKey = "reason" }) => (
  <ResponsiveContainer width="100%" height={280}>
    <BarChart data={data} layout="vertical" margin={{ top: 4, right: 16, left: 12, bottom: 4 }}>
      <CartesianGrid stroke="#f3f4f6" horizontal={false} />
      <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: "#6b7280" }} axisLine={false} tickLine={false} />
      <YAxis type="category" dataKey={nameKey} width={104} tick={{ fontSize: 11, fill: "#6b7280" }} axisLine={false} tickLine={false} />
      <Tooltip content={<ChartTooltip />} />
      <Bar dataKey="count" name="Records" fill="#16a34a" radius={[0, 5, 5, 0]} />
    </BarChart>
  </ResponsiveContainer>
);
