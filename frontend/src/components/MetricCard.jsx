import { Cpu, Memory } from "@phosphor-icons/react";
import { Link } from "react-router-dom";

import LiveChart from "./LiveChart";
import StatusBadge, { deriveStatus, STATUS_HEX } from "./StatusBadge";

export default function MetricCard({ service, points }) {
  const latest = points[points.length - 1];
  const ledColor = STATUS_HEX[deriveStatus(latest)];
  const isWebsite = Boolean(service.url);
  const isUp = latest?.errorRate === 0;

  return (
    <Link
      to={`/services/${service.id}`}
      className="group block rounded-md border border-steel-line bg-steel shadow-card hover:shadow-card-hover transition-shadow duration-200 overflow-hidden"
    >
      <div
        className="h-[3px] w-full transition-colors"
        style={{ backgroundColor: ledColor }}
      />

      <div className="p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold uppercase tracking-wide text-paper">
            {service.name}
          </h3>
          <StatusBadge metric={latest} />
        </div>

        {isWebsite ? (
          <>
            <div className="flex justify-between text-sm text-muted mb-4">
              <span>{latest ? (isUp ? "UP" : "DOWN") : "Checking..."}</span>
              <span className="font-mono text-paper">
                {latest?.requestLatencyMs ?? "--"} ms
              </span>
            </div>
            <LiveChart
              data={points}
              dataKey="requestLatencyMs"
              color="#FFB627"
            />
          </>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3 text-sm text-muted mb-4">
              <div className="flex items-center gap-1.5">
                <Cpu size={14} />
                CPU
                <span className="ml-auto font-mono text-paper">
                  {latest?.cpuPercent?.toFixed(1) ?? "--"}%
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <Memory size={14} />
                Mem
                <span className="ml-auto font-mono text-paper">
                  {latest?.memoryPercent?.toFixed(1) ?? "--"}%
                </span>
              </div>
            </div>

            <LiveChart data={points} dataKey="cpuPercent" color="#2CFF8F" />
          </>
        )}
      </div>
    </Link>
  );
}
