import { Metric } from "../models/Metric.js";
import { evaluateRules } from "./alertService.js";
import { broadcast } from "./broadcaster.js";
import { writeMetric } from "./redisService.js";

export async function ingestMetric(payload) {
  const row = await Metric.create(payload);

  const timestampMs = new Date(payload.timestamp).getTime();
  await writeMetric(payload.serviceId, payload, timestampMs);

  await evaluateRules(payload);

  const response = row.toJSON();
  broadcast(payload.serviceId, response);

  return response;
}
