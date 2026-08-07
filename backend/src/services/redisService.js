import { redis } from "../db/redis.js";

const WINDOW_MS = 24 * 60 * 60 * 1000;

const key = (serviceId) => `metrics:${serviceId}`;

export async function writeMetric(serviceId, metricObj, timestampMs) {
  const k = key(serviceId);
  await redis.zadd(k, timestampMs, JSON.stringify(metricObj));
  await redis.zremrangebyscore(k, 0, timestampMs - WINDOW_MS);
}

export async function readRecent(serviceId, minutes) {
  const k = key(serviceId);
  const nowMs = Date.now();
  const raw = await redis.zrangebyscore(k, nowMs - minutes * 60_000, nowMs);
  return raw.map((item) => JSON.parse(item));
}

export async function readLatest(serviceId) {
  const k = key(serviceId);
  const raw = await redis.zrevrange(k, 0, 0);
  return raw.length ? JSON.parse(raw[0]) : null;
}
