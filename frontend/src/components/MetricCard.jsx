import { Cpu, Memory } from "@phosphor-icons/react";
import { Link } from "react-router-dom";

import LiveChart from "./LiveChart";
import StatusBadge from "./StatusBadge";

export default function MetricCard({ service, points }) {
  const latest = points[points.length - 1];

  return (
    <Link
      to={`/services/${service.id}`}
      className="block rounded-lg border border-neutral-900 bg-surface p-4 shadow-card hover:border-neutral-800 hover:shadow-card-hover transition-all duration-200"
    >
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-medium text-neutral-100">{service.name}</h3>
        <StatusBadge metric={latest} />
      </div>

      <div className="grid grid-cols-2 gap-3 text-sm text-neutral-400 mb-4">
        <div className="flex items-center gap-1.5">
          <Cpu size={14} />
          CPU
          <span className="ml-auto font-mono text-neutral-100">
            {latest?.cpuPercent?.toFixed(1) ?? "--"}%
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <Memory size={14} />
          Mem
          <span className="ml-auto font-mono text-neutral-100">
            {latest?.memoryPercent?.toFixed(1) ?? "--"}%
          </span>
        </div>
      </div>

      <LiveChart data={points} dataKey="cpuPercent" color="#22c55e" />
    </Link>
  );
}
