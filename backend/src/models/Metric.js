import mongoose from "mongoose";

const metricSchema = new mongoose.Schema({
  serviceId: { type: String, required: true, index: true },
  timestamp: { type: Date, required: true, index: true },
  cpuPercent: { type: Number, required: true },
  memoryPercent: { type: Number, required: true },
  memoryUsedMb: { type: Number, required: true },
  diskPercent: { type: Number, default: null },
  requestLatencyMs: { type: Number, default: null },
  errorRate: { type: Number, default: null },
  custom: { type: Map, of: Number, default: null },
});

export const Metric = mongoose.model("Metric", metricSchema);
