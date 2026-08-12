import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import PulseMark from "./PulseMark";

export default function LiveChart({ data, dataKey, color = "#2CFF8F", label }) {
  const chartData = data.map((point) => ({
    time: new Date(point.timestamp).toLocaleTimeString(),
    value: point[dataKey],
  }));

  return (
    <div className="h-48 w-full">
      {label && (
        <p className="text-xs font-semibold uppercase tracking-wide text-muted mb-1">{label}</p>
      )}
      {chartData.length === 0 ? (
        <div className="h-full flex flex-col items-center justify-center gap-2 text-muted text-xs font-mono">
          <PulseMark size={32} />
          Waiting for signal…
        </div>
      ) : (
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#242A31" vertical={false} />
            <XAxis dataKey="time" hide />
            <YAxis
              width={32}
              tick={{ fontSize: 10, fill: "#6B7480", fontFamily: "IBM Plex Mono" }}
              stroke="#242A31"
              tickLine={false}
              axisLine={false}
            />
            <Tooltip
              contentStyle={{
                background: "#14181D",
                border: "1px solid #242A31",
                borderRadius: 4,
                fontSize: 12,
                fontFamily: "IBM Plex Mono",
              }}
              labelStyle={{ color: "#6B7480" }}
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
