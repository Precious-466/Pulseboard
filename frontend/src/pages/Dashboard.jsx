import { useCallback, useEffect } from "react";

import MetricCard from "../components/MetricCard";
import { useWebSocket } from "../hooks/useWebSocket";
import { useDashboardStore } from "../store/dashboardStore";

const API_BASE = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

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
  const setServices = useDashboardStore((state) => state.setServices);

  useEffect(() => {
    fetch(`${API_BASE}/api/services`)
      .then((res) => res.json())
      .then(setServices)
      .catch(() => {});
  }, [setServices]);

  if (services.length === 0) {
    return <p className="text-neutral-500">No services yet. The local collector registers itself on startup.</p>;
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {services.map((service) => (
        <ServiceLiveTile key={service.id} service={service} />
      ))}
    </div>
  );
}
