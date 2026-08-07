import { useEffect } from "react";

import AlertRuleForm from "../components/AlertRuleForm";
import { useDashboardStore } from "../store/dashboardStore";

const API_BASE = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

export default function Alerts() {
  const services = useDashboardStore((state) => state.services);
  const alertEvents = useDashboardStore((state) => state.alertEvents);
  const setAlertEvents = useDashboardStore((state) => state.setAlertEvents);

  useEffect(() => {
    fetch(`${API_BASE}/api/alerts/events`)
      .then((res) => res.json())
      .then(setAlertEvents)
      .catch(() => {});
  }, [setAlertEvents]);

  if (services.length === 0) {
    return <p className="text-neutral-500">No services yet — add one before creating alert rules.</p>;
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h2 className="text-lg font-medium mb-3">New alert rule</h2>
        <AlertRuleForm services={services} />
      </div>

      <div>
        <h2 className="text-lg font-medium mb-3">Alert history</h2>
        {alertEvents.length === 0 ? (
          <p className="text-neutral-500 text-sm">No alerts fired yet.</p>
        ) : (
          <ul className="space-y-2">
            {alertEvents.map((event) => (
              <li key={event.id} className="rounded border border-neutral-800 bg-neutral-900 p-3 text-sm">
                <span className="text-critical font-medium">{event.service_id}</span>{" "}
                {event.metric} = {event.value} (threshold {event.threshold}) —{" "}
                {new Date(event.triggeredAt).toLocaleString()}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
