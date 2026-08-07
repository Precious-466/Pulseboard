import mongoose from "mongoose";

export const METRIC_NAMES = ["cpuPercent", "memoryPercent", "errorRate", "requestLatencyMs"];
export const OPERATORS = ["gt", "lt", "gte", "lte"];

const alertRuleSchema = new mongoose.Schema({
  serviceId: { type: String, required: true, index: true },
  metric: { type: String, enum: METRIC_NAMES, required: true },
  operator: { type: String, enum: OPERATORS, required: true },
  threshold: { type: Number, required: true },
  webhookUrl: { type: String, required: true },
  cooldownMinutes: { type: Number, default: 5 },
});

export const AlertRule = mongoose.model("AlertRule", alertRuleSchema);
