import { Plus } from "@phosphor-icons/react";
import { useState } from "react";

const METRICS = [
  "cpuPercent",
  "memoryPercent",
  "errorRate",
  "requestLatencyMs",
];
const OPERATORS = ["gt", "lt", "gte", "lte"];

const API_BASE = import.meta.env.VITE_API_URL ?? "";

const selectClass =
  "w-full bg-void border border-steel-line rounded-md px-2.5 py-1.5 text-sm text-paper focus:border-healthy transition-colors";
const labelClass =
  "block text-xs font-semibold uppercase tracking-wide text-muted mb-1";

export default function AlertRuleForm({ services, onCreated }) {
  const [form, setForm] = useState({
    serviceId: services[0]?._id ?? "",
    metric: METRICS[0],
    operator: "gt",
    threshold: 80,
    webhookUrl: "",
    cooldownMinutes: 5,
  });
  const [submitting, setSubmitting] = useState(false);

  const update = (key) => (e) =>
    setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/api/alerts/rules`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          threshold: Number(form.threshold),
          cooldownMinutes: Number(form.cooldownMinutes),
        }),
      });
      if (res.ok) {
        onCreated?.(await res.json());
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-md border border-steel-line bg-steel p-4 shadow-card"
    >
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={labelClass} htmlFor="rule-service">
            Service
          </label>
          <select
            id="rule-service"
            className={selectClass}
            value={form.serviceId}
            onChange={update("serviceId")}
          >
            {services.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className={labelClass} htmlFor="rule-metric">
            Metric
          </label>
          <select
            id="rule-metric"
            className={selectClass}
            value={form.metric}
            onChange={update("metric")}
          >
            {METRICS.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className={labelClass} htmlFor="rule-operator">
            Condition
          </label>
          <select
            id="rule-operator"
            className={selectClass}
            value={form.operator}
            onChange={update("operator")}
          >
            {OPERATORS.map((op) => (
              <option key={op} value={op}>
                {op}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className={labelClass} htmlFor="rule-threshold">
            Threshold
          </label>
          <input
            id="rule-threshold"
            type="number"
            className={`${selectClass} font-mono`}
            value={form.threshold}
            onChange={update("threshold")}
          />
        </div>

        <div className="col-span-2">
          <label className={labelClass} htmlFor="rule-webhook">
            Webhook URL
          </label>
          <input
            id="rule-webhook"
            className={selectClass}
            value={form.webhookUrl}
            onChange={update("webhookUrl")}
            placeholder="https://discord.com/api/webhooks/…"
            required
          />
        </div>

        <div>
          <label className={labelClass} htmlFor="rule-cooldown">
            Cooldown (min)
          </label>
          <input
            id="rule-cooldown"
            type="number"
            className={`${selectClass} font-mono`}
            value={form.cooldownMinutes}
            onChange={update("cooldownMinutes")}
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex items-center gap-1.5 rounded-md bg-healthy/15 text-healthy border border-healthy/30 px-3 py-1.5 text-sm font-semibold uppercase tracking-wide hover:bg-healthy/25 disabled:opacity-50 transition-colors cursor-pointer disabled:cursor-not-allowed"
      >
        <Plus weight="bold" size={14} />
        {submitting ? "Creating…" : "Create rule"}
      </button>
    </form>
  );
}
