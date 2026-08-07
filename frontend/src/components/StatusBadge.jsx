const THRESHOLDS = { warning: 70, critical: 90 };

function deriveStatus(metric) {
  if (!metric) return "UNKNOWN";
  const worst = Math.max(metric.cpuPercent ?? 0, metric.memoryPercent ?? 0);
  if (worst >= THRESHOLDS.critical) return "CRITICAL";
  if (worst >= THRESHOLDS.warning) return "WARNING";
  return "HEALTHY";
}

const STYLES = {
  HEALTHY: "bg-healthy/20 text-healthy border-healthy/40",
  WARNING: "bg-warning/20 text-warning border-warning/40",
  CRITICAL: "bg-critical/20 text-critical border-critical/40",
  UNKNOWN: "bg-neutral-700/30 text-neutral-400 border-neutral-600",
};

export default function StatusBadge({ metric }) {
  const status = deriveStatus(metric);
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-medium border ${STYLES[status]}`}>
      {status}
    </span>
  );
}
