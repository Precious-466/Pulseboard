import { ArrowLeft } from "@phosphor-icons/react";
import { useCallback } from "react";
import { Link, useParams } from "react-router-dom";

import DeleteWebsite from "../components/DeleteWebsite";
import LiveChart from "../components/LiveChart";
import StatusBadge from "../components/StatusBadge";
import { useMetrics } from "../hooks/useMetrics";
import { useWebSocket } from "../hooks/useWebSocket";
import { useDashboardStore } from "../store/dashboardStore";

export default function ServiceDetail() {
  const { serviceId } = useParams();
  const points = useDashboardStore(
    (state) => state.liveMetrics[serviceId] ?? [],
  );
  const pushMetric = useDashboardStore((state) => state.pushMetric);

  useMetrics(serviceId, 60);

  const handleMessage = useCallback(
    (metric) => pushMetric(serviceId, metric),
    [serviceId, pushMetric],
  );
  useWebSocket(serviceId, handleMessage);

  const latest = points[points.length - 1];

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/"
          className="inline-flex items-center gap-1 text-xs font-mono text-muted hover:text-paper transition-colors mb-2"
        >
          <ArrowLeft size={12} />
          Dashboard
        </Link>
        <div className="flex items-center gap-3">
          <h1 className="text-xl font-bold uppercase tracking-wide text-paper">
            {serviceId}
          </h1>
          <StatusBadge metric={latest} />
          <DeleteWebsite serviceId={serviceId} />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-md border border-steel-line bg-steel p-4 shadow-card">
          <LiveChart
            data={points}
            dataKey="cpuPercent"
            color="#2CFF8F"
            label="CPU %"
          />
        </div>
        <div className="rounded-md border border-steel-line bg-steel p-4 shadow-card">
          <LiveChart
            data={points}
            dataKey="memoryPercent"
            color="#3DD6F5"
            label="Memory %"
          />
        </div>
        {points.some((p) => p.requestLatencyMs != null) && (
          <div className="rounded-md border border-steel-line bg-steel p-4 shadow-card">
            <LiveChart
              data={points}
              dataKey="requestLatencyMs"
              color="#FFB627"
              label="Latency (ms)"
            />
          </div>
        )}
        {points.some((p) => p.errorRate != null) && (
          <div className="rounded-md border border-steel-line bg-steel p-4 shadow-card">
            <LiveChart
              data={points}
              dataKey="errorRate"
              color="#FF3B4E"
              label="Error rate"
            />
          </div>
        )}
      </div>
    </div>
  );
}
