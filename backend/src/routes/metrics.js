import { Router } from "express";

import { Metric } from "../models/Metric.js";
import { Service } from "../models/Service.js";
import { ingestMetric } from "../services/ingest.js";
import { readLatest } from "../services/redisService.js";

export const router = Router();

const REQUIRED_FIELDS = ["serviceId", "timestamp", "cpuPercent", "memoryPercent", "memoryUsedMb"];

router.post("/ingest", async (req, res) => {
  const missing = REQUIRED_FIELDS.filter((field) => req.body[field] === undefined);
  if (missing.length > 0) {
    return res.status(422).json({ detail: `missing fields: ${missing.join(", ")}` });
  }

  await Service.updateOne(
    { _id: req.body.serviceId },
    { $setOnInsert: { _id: req.body.serviceId, name: req.body.serviceId } },
    { upsert: true }
  );

  const response = await ingestMetric({
    serviceId: req.body.serviceId,
    timestamp: new Date(req.body.timestamp),
    cpuPercent: req.body.cpuPercent,
    memoryPercent: req.body.memoryPercent,
    memoryUsedMb: req.body.memoryUsedMb,
    diskPercent: req.body.diskPercent ?? null,
    requestLatencyMs: req.body.requestLatencyMs ?? null,
    errorRate: req.body.errorRate ?? null,
    custom: req.body.custom ?? null,
  });

  res.status(201).json(response);
});

router.get("/:serviceId", async (req, res) => {
  const minutes = Math.min(Number(req.query.minutes ?? 60), 1440);
  const cutoff = new Date(Date.now() - minutes * 60_000);

  const rows = await Metric.find({ serviceId: req.params.serviceId, timestamp: { $gte: cutoff } }).sort({
    timestamp: 1,
  });

  res.json(rows);
});

router.get("/:serviceId/latest", async (req, res) => {
  res.json(await readLatest(req.params.serviceId));
});
