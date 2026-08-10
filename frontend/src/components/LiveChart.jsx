import { CircleNotch } from "@phosphor-icons/react";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export default function LiveChart({ data, dataKey, color = "#22c55e", label }) {
  const chartData = data.map((point) => ({
    time: new Date(point.timestamp).toLocaleTimeString(),
    value: point[dataKey],
  }));

  return (
    <div className="h-48 w-full">
      {label && <p className="text-sm text-neutral-400 mb-1">{label}</p>}
      {chartData.length === 0 ? (
        <div className="h-full flex flex-col items-center justify-center gap-2 text-neutral-600 text-xs">
          <CircleNotch size={18} className="animate-spin" />
          Waiting for data…
        </div>
      ) : (
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#262626" vertical={false} />
            <XAxis dataKey="time" hide />
            <YAxis
              width={32}
              tick={{ fontSize: 10, fill: "#737373" }}
              stroke="#404040"
              tickLine={false}
              axisLine={false}
            />
            <Tooltip
              contentStyle={{
                background: "#171717",
                border: "1px solid #404040",
                borderRadius: 6,
                fontSize: 12,
              }}
              labelStyle={{ color: "#a3a3a3" }}
            />
            <Line
              type="monotone"
              dataKey="value"
              stroke={color}
              dot={false}
              strokeWidth={2}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
