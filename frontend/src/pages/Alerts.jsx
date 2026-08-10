import { Bell, Clock, Trash } from "@phosphor-icons/react";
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
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-24 text-center">
        <Bell size={28} className="text-neutral-700" />
        <p className="text-neutral-500 text-sm max-w-xs">
          No services yet — add one before creating alert rules.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-2xl">
      <h1 className="text-lg font-semibold text-neutral-100">Alerts</h1>

      <section>
        <h2 className="text-sm font-medium text-neutral-400 mb-3">New alert rule</h2>
        <AlertRuleForm services={services} onCreated={addAlertRule} />
      </section>

      <section>
        <h2 className="text-sm font-medium text-neutral-400 mb-3">Alert rules</h2>
        {alertRules.length === 0 ? (
          <p className="text-neutral-600 text-sm">No rules yet.</p>
        ) : (
          <ul className="space-y-2">
            {alertRules.map((rule) => (
              <li
                key={rule._id}
                className="flex items-center justify-between rounded-lg border border-neutral-900 bg-surface p-3 text-sm shadow-card"
              >
                <span className="font-mono text-neutral-300">
                  <span className="text-neutral-100 font-medium font-sans">{rule.serviceId}</span>{" "}
                  {rule.metric} {rule.operator} {rule.threshold}
                </span>
                <button
                  onClick={() => handleDelete(rule._id)}
                  aria-label={`Delete rule for ${rule.serviceId} ${rule.metric}`}
                  className="inline-flex items-center gap-1 rounded-md border border-critical/30 bg-critical/10 text-critical px-2 py-1 text-xs font-medium hover:bg-critical/20 transition-colors cursor-pointer"
                >
                  <Trash size={13} />
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="text-sm font-medium text-neutral-400 mb-3">Alert history</h2>
        {alertEvents.length === 0 ? (
          <p className="text-neutral-600 text-sm">No alerts fired yet.</p>
        ) : (
          <ul className="space-y-2">
            {alertEvents.map((event) => (
              <li
                key={event._id}
                className="rounded-lg border border-neutral-900 bg-surface p-3 text-sm shadow-card"
              >
                <span className="text-critical font-medium">{event.serviceId}</span>{" "}
                <span className="font-mono">
                  {event.metric} = {event.value} (threshold {event.threshold})
                </span>
                <div className="flex items-center gap-1 text-xs text-neutral-600 mt-1">
                  <Clock size={11} />
                  {new Date(event.triggeredAt).toLocaleString()}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
