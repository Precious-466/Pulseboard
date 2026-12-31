import { Router } from "express";

import { Service } from "../models/Service.js";

export const router = Router();

router.get("/", async (_req, res) => {
  res.json(await Service.find());
});

router.post("/", async (req, res) => {
  const { id, name, url } = req.body;
  if (!id || !name) {
    return res.status(422).json({ detail: "id and name are required" });
  }
  if (url && !(URL.canParse(url) && /^https?:/i.test(url))) {
    return res
      .status(422)
      .json({ details: "url must start with http:// or https://" });
  }

  const existing = await Service.findById(id);
  if (existing) {
    return res.status(409).json({ detail: `service '${id}' already exists` });
  }

  const row = await Service.create({ _id: id, name, url });
  res.status(201).json(row);
});

router.delete("/:serviceId", async (req, res) => {
  const row = await Service.findByIdAndDelete(req.params.serviceId);
  if (!row) {
    return res
      .status(404)
      .json({ detail: `service '${req.params.serviceId}' not found` });
  }
  res.status(204).end();
});
