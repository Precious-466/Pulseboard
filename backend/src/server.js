import cors from "cors";
import express from "express";
import http from "node:http";

import { config } from "./config.js";
import { connectMongo } from "./db/mongoose.js";
import { router as alertsRouter } from "./routes/alerts.js";
import { router as metricsRouter } from "./routes/metrics.js";
import { router as servicesRouter } from "./routes/services.js";
import * as collector from "./services/collector.js";
import * as uptimeChecker from "./services/uptimeChecker.js";
import { attachWebSocketServer } from "./ws.js";

const app = express();
app.use(cors({ origin: config.frontendUrl }));
app.use(express.json());

app.use("/api/metrics", metricsRouter);
app.use("/api/services", servicesRouter);
app.use("/api/alerts", alertsRouter);

app.get("/health", (_req, res) => res.json({ status: "ok" }));

const server = http.createServer(app);
attachWebSocketServer(server);

await connectMongo();
await collector.start();
uptimeChecker.start();

server.listen(config.port, () => {
  console.log(`pulseboard backend listening on :${config.port}`);
});

process.on("SIGTERM", () => {
  collector.stop();
  uptimeChecker.stop();
  server.close(() => process.exit(0));
});
