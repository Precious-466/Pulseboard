import { Link } from "react-router-dom";

import LiveChart from "./LiveChart";
import StatusBadge from "./StatusBadge";

export default function MetricCard({ service, points }) {
  const latest = points[points.length - 1];

  return (
    <Link
      to={`/services/${service.id}`}
      className="block rounded-lg border border-neutral-800 bg-neutral-900 p-4 hover:border-neutral-700 transition-colors"
    >
      <div className="flex items-center justify-between mb-2">
        <h3 className="font-medium">{service.name}</h3>
        <StatusBadge metric={latest} />
      </div>

      <div className="grid grid-cols-2 gap-2 text-sm text-neutral-400 mb-3">
        <div>CPU: <span className="text-neutral-200">{latest?.cpuPercent?.toFixed(1) ?? "--"}%</span></div>
        <div>Mem: <span className="text-neutral-200">{latest?.memoryPercent?.toFixed(1) ?? "--"}%</span></div>
      </div>

      <LiveChart data={points} dataKey="cpuPercent" color="#22c55e" />
    </Link>
  );
}
