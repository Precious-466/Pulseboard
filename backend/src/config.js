import "dotenv/config";

export const config = {
  mongoUri: process.env.MONGO_URI ?? "mongodb://localhost:27017/pulseboard",
  redisUrl: process.env.REDIS_URL ?? "redis://localhost:6379",
  port: Number(process.env.PORT ?? 8000),
  collectorServiceId: process.env.COLLECTOR_SERVICE_ID ?? "local",
  collectorIntervalSeconds: Number(process.env.COLLECTOR_INTERVAL_SECONDS ?? 5),
  frontendUrl: process.env.FRONTEND_URL ?? "http://localhost:5173",
};
