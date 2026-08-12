# Pulseboard

Self-hosted real-time system monitoring dashboard. Collects CPU/memory/latency/error-rate metrics, streams them live over WebSockets, persists history in MongoDB, caches the last 24h in Redis, and fires webhook alerts when thresholds are breached.

<!-- demo GIF: docs/demo.gif — record with `docker compose up --build` running and drop it here -->

## Stack

React + Vite + Tailwind + Recharts · Express (Node.js) · MongoDB (Mongoose) · Redis · WebSockets · Docker Compose

## Running it

```bash
cp .env.example .env
docker compose up --build
```

- Frontend: http://localhost:5173
- Backend: http://localhost:8000
- The `local` service (this machine's own metrics) registers itself automatically on startup — no manual setup needed, open the dashboard and metrics start streaming within a few seconds.

To run without Docker (e.g. for faster iteration on the frontend), you need MongoDB and Redis reachable locally, then:

```bash
cd backend && npm install && npm run dev
cd frontend && npm install && npm run dev
```

## Architecture

```
                 ┌────────────────────────┐
                 │   collector.js          │
                 │   (setInterval, 5s)     │
                 │   systeminformation     │
                 └───────────┬─────────────┘
                             │ raw metric
                             ▼
┌──────────────────────────────────────────────────┐
│                  ingestMetric()                   │
│                                                    │
│   1. write to MongoDB  ───────────────► history   │
│   2. write to Redis    ───────────────► 24h cache │
│      (best-effort — outage here doesn't           │
│       block the rest of the pipeline)             │
│   3. evaluate alert rules, fire webhook            │
│      if breached (cooldown-aware)                  │
│   4. broadcast to WebSocket clients                │
└───────────────────────┬────────────────────────────┘
                        │ ws push
                        ▼
┌──────────────────────────────────────────────────┐
│                 React frontend                    │
│  useWebSocket → Zustand store → LiveChart re-render│
│  ServiceDetail also pulls history via REST on mount │
└──────────────────────────────────────────────────┘
```

Every ingested metric — whether from the local collector or `POST /api/metrics/ingest` — goes through the same four-step pipeline above. The Redis write is wrapped so a Redis outage degrades gracefully (alerts and live updates keep working, only the 24h-window cache is affected) instead of blocking the whole request.

### Docker networking

`docker-compose.yml` puts all four services on one private network. Containers reach each other by **service name**, not `localhost` — that's why `.env` points at `mongodb://mongo:27017` and `redis://redis:6379` rather than `localhost`. Named volumes (`mongodata`, `redisdata`) persist data across `docker compose down` / `up` cycles; use `docker compose down -v` to wipe them.
