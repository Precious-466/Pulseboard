import { AlertEvent } from "../models/AlertEvent.js";
import { AlertRule } from "../models/AlertRule.js";

const COMPARE = {
  gt: (value, threshold) => value > threshold,
  lt: (value, threshold) => value < threshold,
  gte: (value, threshold) => value >= threshold,
  lte: (value, threshold) => value <= threshold,
};

export async function evaluateRules(metric) {
  const rules = await AlertRule.find({ serviceId: metric.serviceId });

  for (const rule of rules) {
    const value = metric[rule.metric];
    if (value === undefined || value === null) continue;
    if (!COMPARE[rule.operator](value, rule.threshold)) continue;
    if (await inCooldown(rule)) continue;

    await AlertEvent.create({
      ruleId: rule._id,
      serviceId: rule.serviceId,
      metric: rule.metric,
      value,
      threshold: rule.threshold,
    });

    await fireWebhook(rule, value);
  }
}

async function inCooldown(rule) {
  const cutoff = new Date(Date.now() - rule.cooldownMinutes * 60_000);
  const recent = await AlertEvent.findOne({ ruleId: rule._id, triggeredAt: { $gte: cutoff } });
  return recent !== null;
}

async function fireWebhook(rule, value) {
  const body = {
    content: `**${rule.serviceId}**: \`${rule.metric}\` is \`${value}\` (${rule.operator} ${rule.threshold})`,
  };
  try {
    await fetch(rule.webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(5000),
    });
  } catch {
    // webhook delivery is best-effort; a dead endpoint shouldn't break ingest
  }
}
