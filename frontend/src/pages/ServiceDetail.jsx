import { useCallback } from "react";
import { useParams } from "react-router-dom";

import LiveChart from "../components/LiveChart";
import StatusBadge from "../components/StatusBadge";
import { useMetrics } from "../hooks/useMetrics";
import { useWebSocket } from "../hooks/useWebSocket";
import { useDashboardStore } from "../store/dashboardStore";

export default function ServiceDetail() {
  const { serviceId } = useParams();
  const points = useDashboardStore((state) => state.liveMetrics[serviceId] ?? []);
  const pushMetric = useDashboardStore((state) => state.pushMetric);

  useMetrics(serviceId, 60);

  const handleMessage = useCallback(
    (metric) => pushMetric(serviceId, metric),
    [serviceId, pushMetric]
  );
  useWebSocket(serviceId, handleMessage);

  const latest = points[points.length - 1];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <h2 className="text-lg font-medium">{serviceId}</h2>
        <StatusBadge metric={latest} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-lg border border-neutral-800 bg-neutral-900 p-4">
          <LiveChart data={points} dataKey="cpuPercent" color="#22c55e" label="CPU %" />
        </div>
        <div className="rounded-lg border border-neutral-800 bg-neutral-900 p-4">
          <LiveChart data={points} dataKey="memoryPercent" color="#3b82f6" label="Memory %" />
        </div>
        {points.some((p) => p.requestLatencyMs != null) && (
          <div className="rounded-lg border border-neutral-800 bg-neutral-900 p-4">
            <LiveChart data={points} dataKey="requestLatencyMs" color="#a855f7" label="Latency (ms)" />
          </div>
        )}
        {points.some((p) => p.errorRate != null) && (
          <div className="rounded-lg border border-neutral-800 bg-neutral-900 p-4">
            <LiveChart data={points} dataKey="errorRate" color="#ef4444" label="Error rate" />
          </div>
        )}
      </div>
    </div>
  );
}
