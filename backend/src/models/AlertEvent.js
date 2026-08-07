import mongoose from "mongoose";

import { METRIC_NAMES } from "./AlertRule.js";

const alertEventSchema = new mongoose.Schema({
  ruleId: { type: mongoose.Schema.Types.ObjectId, ref: "AlertRule", required: true, index: true },
  serviceId: { type: String, required: true, index: true },
  triggeredAt: { type: Date, default: Date.now },
  metric: { type: String, enum: METRIC_NAMES, required: true },
  value: { type: Number, required: true },
  threshold: { type: Number, required: true },
  resolvedAt: { type: Date, default: null },
});

export const AlertEvent = mongoose.model("AlertEvent", alertEventSchema);
