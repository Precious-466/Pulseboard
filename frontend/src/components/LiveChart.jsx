import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export default function LiveChart({ data, dataKey, color = "#22c55e", label }) {
  const chartData = data.map((point) => ({
    time: new Date(point.timestamp).toLocaleTimeString(),
    value: point[dataKey],
  }));

  return (
    <div className="h-48 w-full">
      {label && <p className="text-sm text-neutral-400 mb-1">{label}</p>}
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData}>
          <XAxis dataKey="time" hide />
          <YAxis width={32} tick={{ fontSize: 10 }} stroke="#525252" />
          <Tooltip
            contentStyle={{ background: "#171717", border: "1px solid #404040", fontSize: 12 }}
          />
          <Line type="monotone" dataKey="value" stroke={color} dot={false} strokeWidth={2} isAnimationActive={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
