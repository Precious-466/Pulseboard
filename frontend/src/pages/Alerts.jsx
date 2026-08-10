import { useEffect } from "react";

import AlertRuleForm from "../components/AlertRuleForm";
import { useDashboardStore } from "../store/dashboardStore";

const API_BASE = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

export default function Alerts() {
  const services = useDashboardStore((state) => state.services);
  const alertEvents = useDashboardStore((state) => state.alertEvents);
  const setAlertEvents = useDashboardStore((state) => state.setAlertEvents);
  const alertRules = useDashboardStore((state) => state.alertRules);
  const setAlertRules = useDashboardStore((state) => state.setAlertRules);
  const addAlertRule = useDashboardStore((state) => state.addAlertRule);
  const removeAlertRule = useDashboardStore((state) => state.removeAlertRule);

  useEffect(() => {
    fetch(`${API_BASE}/api/alerts/events`)
      .then((res) => res.json())
      .then(setAlertEvents)
      .catch(() => {});
    fetch(`${API_BASE}/api/alerts/rules`)
      .then((res) => res.json())
      .then(setAlertRules)
      .catch(() => {});
  }, [setAlertEvents, setAlertRules]);

  const handleDelete = async (ruleId) => {
    const res = await fetch(`${API_BASE}/api/alerts/rules/${ruleId}`, { method: "DELETE" });
    if (res.ok) removeAlertRule(ruleId);
  };

  if (services.length === 0) {
    return <p className="text-neutral-500">No services yet — add one before creating alert rules.</p>;
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h2 className="text-lg font-medium mb-3">New alert rule</h2>
        <AlertRuleForm services={services} onCreated={addAlertRule} />
      </div>

      <div>
        <h2 className="text-lg font-medium mb-3">Alert rules</h2>
        {alertRules.length === 0 ? (
          <p className="text-neutral-500 text-sm">No rules yet.</p>
        ) : (
          <ul className="space-y-2">
            {alertRules.map((rule) => (
              <li
                key={rule._id}
                className="flex items-center justify-between rounded border border-neutral-800 bg-neutral-900 p-3 text-sm"
              >
                <span>
                  <span className="text-neutral-200 font-medium">{rule.serviceId}</span>{" "}
                  {rule.metric} {rule.operator} {rule.threshold}
                </span>
                <button
                  onClick={() => handleDelete(rule._id)}
                  className="rounded border border-critical/40 bg-critical/20 text-critical px-2 py-1 text-xs hover:bg-critical/30"
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div>
        <h2 className="text-lg font-medium mb-3">Alert history</h2>
        {alertEvents.length === 0 ? (
          <p className="text-neutral-500 text-sm">No alerts fired yet.</p>
        ) : (
          <ul className="space-y-2">
            {alertEvents.map((event) => (
              <li key={event._id} className="rounded border border-neutral-800 bg-neutral-900 p-3 text-sm">
                <span className="text-critical font-medium">{event.serviceId}</span>{" "}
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
