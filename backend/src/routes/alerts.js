import { Router } from "express";

import { AlertEvent } from "../models/AlertEvent.js";
import { AlertRule } from "../models/AlertRule.js";

export const router = Router();

router.get("/rules", async (_req, res) => {
  res.json(await AlertRule.find());
});

router.post("/rules", async (req, res) => {
  const row = await AlertRule.create(req.body);
  res.status(201).json(row);
});

router.delete("/rules/:ruleId", async (req, res) => {
  const row = await AlertRule.findByIdAndDelete(req.params.ruleId);
  if (!row) {
    return res.status(404).json({ detail: `rule ${req.params.ruleId} not found` });
  }
  res.status(204).end();
});

router.get("/events", async (req, res) => {
  const filter = req.query.service_id ? { serviceId: req.query.service_id } : {};
  const events = await AlertEvent.find(filter).sort({ triggeredAt: -1 });
  res.json(events);
});
