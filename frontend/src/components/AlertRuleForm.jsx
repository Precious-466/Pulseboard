import { useState } from "react";

const METRICS = ["cpuPercent", "memoryPercent", "errorRate", "requestLatencyMs"];
const OPERATORS = ["gt", "lt", "gte", "lte"];

const API_BASE = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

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
    <form onSubmit={handleSubmit} className="space-y-3 rounded-lg border border-neutral-800 bg-neutral-900 p-4">
      <div className="grid grid-cols-2 gap-3">
        <select className="bg-neutral-800 rounded px-2 py-1.5 text-sm" value={form.serviceId} onChange={update("serviceId")}>
          {services.map((s) => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>

        <select className="bg-neutral-800 rounded px-2 py-1.5 text-sm" value={form.metric} onChange={update("metric")}>
          {METRICS.map((m) => (
            <option key={m} value={m}>{m}</option>
          ))}
        </select>

        <select className="bg-neutral-800 rounded px-2 py-1.5 text-sm" value={form.operator} onChange={update("operator")}>
          {OPERATORS.map((op) => (
            <option key={op} value={op}>{op}</option>
          ))}
        </select>

        <input
          type="number"
          className="bg-neutral-800 rounded px-2 py-1.5 text-sm"
          value={form.threshold}
          onChange={update("threshold")}
          placeholder="threshold"
        />

        <input
          className="bg-neutral-800 rounded px-2 py-1.5 text-sm col-span-2"
          value={form.webhookUrl}
          onChange={update("webhookUrl")}
          placeholder="webhook url"
          required
        />

        <input
          type="number"
          className="bg-neutral-800 rounded px-2 py-1.5 text-sm"
          value={form.cooldownMinutes}
          onChange={update("cooldownMinutes")}
          placeholder="cooldown (min)"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="rounded bg-healthy/20 text-healthy border border-healthy/40 px-3 py-1.5 text-sm hover:bg-healthy/30 disabled:opacity-50"
      >
        {submitting ? "Creating..." : "Create rule"}
      </button>
    </form>
  );
}
