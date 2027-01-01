import { Service } from "../models/Service.js";
import { ingestMetric } from "./ingest.js";

const INTERVAL_MS = 30_000;
let timer = null;

export async function checkUrl(url) {
  const startedAt = Date.now();
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
    const requestLatencyMs = Date.now() - startedAt;
    await res.body?.cancel();
    return { requestLatencyMs, errorRate: res.ok ? 0 : 100 };
  } catch (err) {
    console.error(`check failed for ${url}:`, err.message);
    return { requestLatencyMs: null, errorRate: 100 };
  }
}
async function checkAll() {
  const services = await Service.find({ url: { $ne: null } });
  await Promise.allSettled(
    services.map(async (service) => {
      const result = await checkUrl(service.url);
      await ingestMetric({
        serviceId: service.id,
        timestamp: new Date(),
        ...result,
      });
    }),
  );
}
export function start() {
  timer = setInterval(() => {
    checkAll().catch((err) =>
      console.error("uptime check failed", err.message),
    );
  }, INTERVAL_MS);
}
export function stop() {
  if (timer) clearInterval(timer);
}
