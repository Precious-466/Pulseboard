import { CircleNotch } from "@phosphor-icons/react";
import { useCallback } from "react";

import MetricCard from "../components/MetricCard";
import { useWebSocket } from "../hooks/useWebSocket";
import { useDashboardStore } from "../store/dashboardStore";

function ServiceLiveTile({ service }) {
  const points = useDashboardStore((state) => state.liveMetrics[service.id] ?? []);
  const pushMetric = useDashboardStore((state) => state.pushMetric);

  const handleMessage = useCallback(
    (metric) => pushMetric(service.id, metric),
    [service.id, pushMetric]
  );

  useWebSocket(service.id, handleMessage);

  return <MetricCard service={service} points={points} />;
}

export default function Dashboard() {
  const services = useDashboardStore((state) => state.services);

  if (services.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-24 text-center">
        <CircleNotch size={28} className="animate-spin text-neutral-700" />
        <p className="text-neutral-500 text-sm max-w-xs">
          No services yet. The local collector registers itself on startup.
        </p>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-lg font-semibold text-neutral-100 mb-4">Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {services.map((service) => (
          <ServiceLiveTile key={service.id} service={service} />
        ))}
      </div>
    </div>
  );
}
