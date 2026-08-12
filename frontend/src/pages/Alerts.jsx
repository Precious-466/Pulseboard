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
        <Bell size={28} className="text-muted" />
        <p className="text-muted text-sm max-w-xs font-mono">
          No services yet — add one before creating alert rules.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-2xl">
      <h1 className="text-xl font-bold uppercase tracking-wide text-paper">Alerts</h1>

      <section>
        <h2 className="text-xs font-semibold uppercase tracking-widest text-muted mb-3">
          New alert rule
        </h2>
        <AlertRuleForm services={services} onCreated={addAlertRule} />
      </section>

      <section>
        <h2 className="text-xs font-semibold uppercase tracking-widest text-muted mb-3">
          Alert rules
        </h2>
        {alertRules.length === 0 ? (
          <p className="text-muted text-sm font-mono">No rules yet.</p>
        ) : (
          <ul className="space-y-2">
            {alertRules.map((rule) => (
              <li
                key={rule._id}
                className="flex items-center justify-between rounded-md border border-steel-line bg-steel p-3 text-sm shadow-card"
              >
                <span className="font-mono text-paper/80">
                  <span className="text-paper font-semibold uppercase tracking-wide font-sans">
                    {rule.serviceId}
                  </span>{" "}
                  {rule.metric} {rule.operator} {rule.threshold}
                </span>
                <button
                  onClick={() => handleDelete(rule._id)}
                  aria-label={`Delete rule for ${rule.serviceId} ${rule.metric}`}
                  className="inline-flex items-center gap-1 rounded-md border border-critical/30 bg-critical/10 text-critical px-2 py-1 text-xs font-semibold uppercase tracking-wide hover:bg-critical/20 transition-colors cursor-pointer"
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
        <h2 className="text-xs font-semibold uppercase tracking-widest text-muted mb-3">
          Alert history
        </h2>
        {alertEvents.length === 0 ? (
          <p className="text-muted text-sm font-mono">No alerts fired yet.</p>
        ) : (
          <ul className="space-y-2">
            {alertEvents.map((event) => (
              <li
                key={event._id}
                className="rounded-md border border-steel-line bg-steel p-3 text-sm shadow-card"
              >
                <span className="text-critical font-semibold uppercase tracking-wide">
                  {event.serviceId}
                </span>{" "}
                <span className="font-mono text-paper/80">
                  {event.metric} = {event.value} (threshold {event.threshold})
                </span>
                <div className="flex items-center gap-1 text-xs font-mono text-muted mt-1">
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
