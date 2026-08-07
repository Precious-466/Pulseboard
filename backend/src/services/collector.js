import si from "systeminformation";

import { config } from "../config.js";
import { Service } from "../models/Service.js";
import { ingestMetric } from "./ingest.js";

let timer = null;

async function registerService(serviceId) {
  await Service.updateOne(
    { _id: serviceId },
    { $setOnInsert: { _id: serviceId, name: serviceId } },
    { upsert: true }
  );
}

async function collectOnce(serviceId) {
  const [cpu, mem, fsSize] = await Promise.all([si.currentLoad(), si.mem(), si.fsSize()]);
  const disk = fsSize[0];

  await ingestMetric({
    serviceId,
    timestamp: new Date(),
    cpuPercent: cpu.currentLoad,
    memoryPercent: (mem.active / mem.total) * 100,
    memoryUsedMb: mem.active / 1024 / 1024,
    diskPercent: disk ? disk.use : null,
    requestLatencyMs: null,
    errorRate: null,
    custom: null,
  });
}

export async function start(serviceId = config.collectorServiceId) {
  await registerService(serviceId);
  timer = setInterval(() => {
    collectOnce(serviceId).catch((err) => console.error("collector tick failed:", err.message));
  }, config.collectorIntervalSeconds * 1000);
}

export function stop() {
  if (timer) clearInterval(timer);
}
