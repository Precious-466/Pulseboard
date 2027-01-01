import {
  Check,
  Question,
  Warning,
  WarningOctagon,
} from "@phosphor-icons/react";

const THRESHOLDS = { warning: 70, critical: 90 };

export function deriveStatus(metric) {
  if (!metric) return "UNKNOWN";
  if (metric.cpuPercent == null && metric.errorRate != null) {
    return metric.errorRate > 0 ? "CRITICAL" : "HEALTHY";
  }
  const worst = Math.max(metric.cpuPercent ?? 0, metric.memoryPercent ?? 0);
  if (worst >= THRESHOLDS.critical) return "CRITICAL";
  if (worst >= THRESHOLDS.warning) return "WARNING";
  return "HEALTHY";
}

export const STATUS_HEX = {
  HEALTHY: "#2CFF8F",
  WARNING: "#FFB627",
  CRITICAL: "#FF3B4E",
  UNKNOWN: "#6B7480",
};

const CONFIG = {
  HEALTHY: {
    style: "bg-healthy/15 text-healthy border-healthy/30",
    icon: Check,
  },
  WARNING: {
    style: "bg-warning/15 text-warning border-warning/30",
    icon: Warning,
  },
  CRITICAL: {
    style: "bg-critical/15 text-critical border-critical/30",
    icon: WarningOctagon,
  },
  UNKNOWN: {
    style: "bg-steel-line/50 text-muted border-steel-line",
    icon: Question,
  },
};

export default function StatusBadge({ metric }) {
  const status = deriveStatus(metric);
  const { style, icon: Icon } = CONFIG[status];
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium font-mono tracking-wide border ${style}`}
    >
      <Icon weight="bold" size={12} />
      {status}
    </span>
  );
}
