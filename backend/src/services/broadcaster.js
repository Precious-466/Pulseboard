const connections = new Map();

export function connect(serviceId, ws) {
  if (!connections.has(serviceId)) connections.set(serviceId, new Set());
  connections.get(serviceId).add(ws);
}

export function disconnect(serviceId, ws) {
  connections.get(serviceId)?.delete(ws);
}

export function broadcast(serviceId, metric) {
  const sockets = connections.get(serviceId);
  if (!sockets) return;

  const payload = JSON.stringify(metric);
  for (const ws of sockets) {
    if (ws.readyState === ws.OPEN) {
      ws.send(payload);
    } else {
      sockets.delete(ws);
    }
  }
}
