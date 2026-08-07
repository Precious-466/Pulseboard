# Pulseboard — Real-Time System Monitoring Dashboard
> Claude Code project instructions. Read this entire file before touching any code.

---

## What This Project Is

**Pulseboard** is a self-hosted, real-time system monitoring dashboard. It collects metrics (CPU, memory, request latency, error rates, custom metrics) from one or more servers, streams them live to a clean React UI via WebSockets, persists historical data in PostgreSQL, caches recent data in Redis, and fires webhook alerts when thresholds are breached.

Think a mini Datadog — built entirely by you, runs with one command.

This is built by Yashraj Shrestha (CS Honours @ Taylor's University). Every architectural decision should reflect production thinking: proper separation of concerns, real error handling, code a senior engineer would respect.

---

## Stack

| Layer | Technology | Why |
|---|---|---|
| Frontend | React 18 + Vite + Tailwind + Recharts | Live charts, clean UI |
| Backend | Express (Node.js) | Familiar, huge ecosystem |
| Real-time | `ws` (raw WebSocket server, HTTP upgrade) | Push, not polling |
| Cache | Redis (ioredis) | Fast time-series storage for recent metrics |
| Database | MongoDB (Mongoose) | Historical data + alert rules |
| Workers | `setInterval` loop in the Node process | Scheduled metric collection |
| Alerting | Webhooks (Discord / Slack) | Real notifications |
| Deployment | Docker Compose | One command, everything runs |

---

## Project Structure

```
pulseboard/
├── CLAUDE.md                        ← you are here
├── README.md
├── docker-compose.yml               ← spins up everything
├── .env.example
├── .gitignore
│
├── backend/
│   ├── src/
│   │   ├── server.js                ← Express app entrypoint + HTTP/WS server
│   │   ├── config.js                ← env vars, settings
│   │   ├── ws.js                    ← WebSocket upgrade handling, /ws/{serviceId}
│   │   │
│   │   ├── routes/
│   │   │   ├── metrics.js           ← GET /api/metrics/:id, POST /api/metrics/ingest
│   │   │   ├── services.js          ← CRUD for monitored services
│   │   │   └── alerts.js            ← CRUD for alert rules + alert history
│   │   │
│   │   ├── services/
│   │   │   ├── collector.js         ← setInterval loop: collect local system metrics
│   │   │   ├── redisService.js      ← read/write recent metrics (sliding window)
│   │   │   ├── alertService.js      ← evaluate rules, fire webhooks
│   │   │   ├── broadcaster.js       ← push metric updates to all WS connections
│   │   │   └── ingest.js            ← shared ingest pipeline (Mongo → Redis → alerts → broadcast)
│   │   │
│   │   ├── db/
│   │   │   ├── mongoose.js          ← Mongoose connection
│   │   │   └── redis.js             ← ioredis client
│   │   │
│   │   └── models/
│   │       ├── Metric.js            ← Mongoose schema
│   │       ├── Service.js
│   │       ├── AlertRule.js
│   │       └── AlertEvent.js
│   │
│   ├── package.json
│   └── Dockerfile
│
└── frontend/
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    ├── package.json
    │
    └── src/
        ├── main.jsx
        ├── App.jsx
        │
        ├── pages/
        │   ├── Dashboard.jsx        ← main live view, all services
        │   ├── ServiceDetail.jsx    ← deep dive on one service, full history
        │   └── Alerts.jsx           ← alert rules config + alert history log
        │
        ├── components/
        │   ├── MetricCard.jsx       ← single metric tile (value + sparkline)
        │   ├── LiveChart.jsx        ← Recharts line chart, updates in real-time
        │   ├── StatusBadge.jsx      ← HEALTHY / WARNING / CRITICAL
        │   ├── AlertRuleForm.jsx    ← create/edit alert rule
        │   └── ServiceSidebar.jsx   ← list of monitored services
        │
        ├── hooks/
        │   ├── useWebSocket.js      ← manages WS connection + reconnect logic
        │   └── useMetrics.js        ← fetches historical data on mount
        │
        └── store/
            └── dashboardStore.js    ← Zustand: services, live metrics, alerts
```

---

## Data Flow — How It All Connects

```
┌─────────────────────────────────────────────────────┐
│  Metric Sources                                      │
│  (local systeminformation collector OR external POST) │
└────────────────────┬────────────────────────────────┘
                     │  raw metric payload
                     ▼
┌────────────────────────────────┐
│  Express Backend               │
│                                │
│  1. Validate metric (manual)   │
│  2. Write to Redis (last 24h)  │──────► Redis sliding window
│  3. Write to MongoDB           │──────► MongoDB (permanent)
│  4. Evaluate alert rules       │──────► Webhook if threshold breached
│  5. Broadcast to WebSockets    │──────► All connected browser clients
└────────────────────────────────┘
                     │
                     │  WebSocket push
                     ▼
┌────────────────────────────────┐
│  React Frontend                │
│                                │
│  useWebSocket hook receives    │
│  metric → updates Zustand      │
│  store → LiveChart re-renders  │
└────────────────────────────────┘
```

Every metric goes through steps 1–5 in sequence. Never skip steps.

---

## Key Data Schemas

### `Metric` (backend/src/models/Metric.js)
```js
const metricSchema = new mongoose.Schema({
  serviceId: { type: String, required: true, index: true },
  timestamp: { type: Date, required: true, index: true },
  cpuPercent: { type: Number, required: true },
  memoryPercent: { type: Number, required: true },
  memoryUsedMb: { type: Number, required: true },
  diskPercent: { type: Number, default: null },
  requestLatencyMs: { type: Number, default: null },
  errorRate: { type: Number, default: null },
  custom: { type: Map, of: Number, default: null },
});
```

### `AlertRule` / `AlertEvent` (backend/src/models/AlertRule.js, AlertEvent.js)
```js
const alertRuleSchema = new mongoose.Schema({
  serviceId: { type: String, required: true, index: true },
  metric: { type: String, enum: METRIC_NAMES, required: true }, // "cpuPercent" | "memoryPercent" | "errorRate" | "requestLatencyMs"
  operator: { type: String, enum: ["gt", "lt", "gte", "lte"], required: true },
  threshold: { type: Number, required: true },
  webhookUrl: { type: String, required: true },
  cooldownMinutes: { type: Number, default: 5 },
});

const alertEventSchema = new mongoose.Schema({
  ruleId: { type: mongoose.Schema.Types.ObjectId, ref: "AlertRule", required: true, index: true },
  serviceId: { type: String, required: true, index: true },
  triggeredAt: { type: Date, default: Date.now },
  metric: { type: String, enum: METRIC_NAMES, required: true },
  value: { type: Number, required: true },
  threshold: { type: Number, required: true },
  resolvedAt: { type: Date, default: null },
});
```

---

## Redis Strategy

Redis stores the last 24 hours of metrics per service as a sorted set, scored by Unix timestamp (ms). This powers live charts — no DB query needed.

```js
const key = `metrics:${serviceId}`;

// Write
await redis.zadd(key, timestampMs, JSON.stringify(metricObj));

// Read last N minutes
await redis.zrangebyscore(key, nowMs - minutes * 60_000, nowMs);

// Trim to 24h on every write
await redis.zremrangebyscore(key, 0, timestampMs - 86400000);
```

Never read from MongoDB for the live chart. Always use Redis for anything under 24h.

---

## WebSocket Design

One WebSocket endpoint per service: `ws://localhost:8000/ws/{serviceId}`, handled via a raw HTTP `upgrade` listener (no separate port, same Express server).

```js
// broadcaster.js
const connections = new Map(); // serviceId -> Set<WebSocket>

export function connect(serviceId, ws) {
  if (!connections.has(serviceId)) connections.set(serviceId, new Set());
  connections.get(serviceId).add(ws);
}

export function broadcast(serviceId, metric) {
  const sockets = connections.get(serviceId);
  if (!sockets) return;
  const payload = JSON.stringify(metric);
  for (const ws of sockets) {
    if (ws.readyState === ws.OPEN) ws.send(payload);
    else sockets.delete(ws);
  }
}
```

Always clean up dead connections. Never let the registry grow unbounded.

---

## Background Metric Collector

Runs as a `setInterval` loop started after the Express server boots. Collects local system metrics every 5 seconds via `systeminformation` and feeds them into the ingest pipeline directly (no HTTP self-call).

```js
export async function start(serviceId = config.collectorServiceId) {
  await registerService(serviceId);
  setInterval(async () => {
    const [cpu, mem, fsSize] = await Promise.all([si.currentLoad(), si.mem(), si.fsSize()]);
    await ingestMetric({
      serviceId,
      timestamp: new Date(),
      cpuPercent: cpu.currentLoad,
      memoryPercent: (mem.active / mem.total) * 100,
      memoryUsedMb: mem.active / 1024 / 1024,
      diskPercent: fsSize[0]?.use ?? null,
    });
  }, config.collectorIntervalSeconds * 1000);
}
```

---

## Docker Compose

```yaml
services:
  backend:
    build: ./backend
    ports: ["8000:8000"]
    depends_on: [mongo, redis]
    env_file: .env

  frontend:
    build: ./frontend
    ports: ["5173:5173"]
    depends_on: [backend]

  mongo:
    image: mongo:7
    volumes:
      - mongodata:/data/db

  redis:
    image: redis:7-alpine
    volumes:
      - redisdata:/data

volumes:
  mongodata:
  redisdata:
```

The Docker Compose setup is non-negotiable — it's what makes this feel production-grade.

---

## Environment Variables

```bash
MONGO_URI=mongodb://mongo:27017/pulseboard
REDIS_URL=redis://redis:6379
PORT=8000
COLLECTOR_SERVICE_ID=local
COLLECTOR_INTERVAL_SECONDS=5
FRONTEND_URL=http://localhost:5173
```

---

## Week-by-Week Milestones

### Week 1 — Core Backend
- [ ] Mongoose models (Service, Metric, AlertRule, AlertEvent)
- [ ] Redis service (zadd, zrangebyscore, trim)
- [ ] `POST /api/metrics/ingest` — validate, write to Redis + MongoDB
- [ ] `GET /api/metrics/{serviceId}` — historical data with time range params
- [ ] `collector.js` — systeminformation background loop, auto-registers "local" service on startup

### Week 2 — Real-Time Layer
- [ ] WebSocket endpoint + broadcaster (connection registry, broadcast, cleanup)
- [ ] Wire broadcaster into ingest pipeline
- [ ] Alert evaluation + webhook firing (Discord format)
- [ ] CRUD endpoints for Services and AlertRules

### Week 3 — Frontend
- [ ] `useWebSocket` hook — connect, receive, reconnect on drop
- [ ] Zustand store — services list, live metric buffer per service (keep last 60 points)
- [ ] `LiveChart.jsx` — Recharts LineChart that appends new WS points in real-time
- [ ] `Dashboard.jsx` — grid of MetricCards per monitored service
- [ ] `ServiceDetail.jsx` — full history chart using REST API on mount

### Week 4 — Polish + Docker
- [ ] `Alerts.jsx` — create/edit alert rules, view alert history log
- [ ] StatusBadge logic — HEALTHY / WARNING / CRITICAL derived from latest metrics
- [ ] Docker Compose — containerise backend + frontend, one-command boot confirmed
- [ ] README with architecture diagram, demo GIF, setup instructions

---

## Code Standards

- **Node**: ESM throughout (`type: module`), async/await, no callback-style code
- **Mongoose**: schemas with explicit validation — no unchecked `req.body` writes
- **React**: functional components, custom hooks for all side effects
- **Error handling**: every endpoint returns meaningful HTTP errors with context
- **No magic strings**: metric names, operators, status values are enums or constants
- **Commits**: `feat:`, `fix:`, `refactor:`, `docs:` prefixes

---

## What Makes This CV-Worthy

Lead with these in interviews:

1. **"WebSocket push architecture"** — not polling. You know the difference and built it.
2. **"Redis as a time-series cache"** — right tool for the right job, not MongoDB for everything.
3. **"Background task orchestration"** — scheduled collection alongside the API server.
4. **"Docker Compose deployment"** — production mindset, not just localhost.
5. **"Full observability stack"** — ingest → store → stream → alert is a complete system.

**CV headline:** *"Built a real-time monitoring dashboard with WebSocket streaming, Redis time-series caching, MongoDB persistence, and webhook alerting — fully containerised with Docker Compose."*

---

## Questions Claude Code Should Ask Before Writing Code

1. Is this sync when it should be async?
2. Am I reading from Redis (recent) vs MongoDB (historical) correctly?
3. What happens when Redis is down? When MongoDB is down?
4. Am I cleaning up WebSocket connections properly?
5. Would a hiring manager reading this think "this person understands systems"?

---

*Built by Yashraj Shrestha — Computer Science Honours, Taylor's University*
*Stack: React · Express · Redis · MongoDB · WebSockets · Docker*

---

## Git & Commit Rules — CRITICAL

This project must look like it was built entirely by Yashraj, solo. No trace of AI assistance anywhere in the repo.

### Files that must NEVER be committed
Always verify these are in `.gitignore` before any commit:
```
.claude/
CLAUDE.md
```

### Commit message style
Write commit messages like a developer who built this themselves — casual, first person, specific to what actually changed. Never generic.

Good:
```
got websocket broadcaster working, cleans up dead connections
fixed redis trim not running on every ingest
added cpu/memory cards to dashboard, recharts setup done
docker compose works end to end finally
```

Bad:
```
Add WebSocket broadcaster module
Implement Redis sliding window strategy
Initial commit
Update files
```

### Code comments
- No `# Generated by Claude`, `# AI assisted`, `# TODO: implement this` or any placeholder comments
- Comments should read like a developer explaining their own thinking
- If a comment wouldn't make sense coming from you, remove it

### Before every commit, Claude Code must check:
1. `git status` — are `.claude/` or `CLAUDE.md` showing up? If yes, stop and fix `.gitignore` first
2. No AI-flavoured comments in staged files
3. Commit message sounds like Yashraj wrote it, not an assistant

### .gitignore minimum
```
.claude/
CLAUDE.md
.env
__pycache__/
*.pyc
node_modules/
dist/
.DS_Store
```
