# Pulseboard

Self-hosted real-time system monitoring dashboard. Collects CPU/memory/latency/error-rate metrics, streams them live over WebSockets, persists history in MongoDB, caches the last 24h in Redis, and fires webhook alerts when thresholds are breached.

## Stack

React + Vite + Tailwind + Recharts · Express (Node.js) · MongoDB (Mongoose) · Redis · WebSockets · Docker Compose

## Running it

```bash
cp .env.example .env
docker compose up --build
```

- Frontend: http://localhost:5173
- Backend: http://localhost:8000
- The `local` service (this machine's own metrics) registers itself automatically on startup.

## Architecture

Every ingested metric goes through the same pipeline:

1. Validate (manual, in the route handler)
2. Write to Redis (sliding 24h window, sorted set by timestamp)
3. Write to MongoDB (permanent history)
4. Evaluate alert rules, fire webhook if a threshold is breached (cooldown-aware)
5. Broadcast to all WebSocket clients subscribed to that service

Live charts read from the WebSocket feed / Redis. `ServiceDetail` also pulls history from MongoDB via REST on mount.
