import { WebSocketServer } from "ws";

import { connect, disconnect } from "./services/broadcaster.js";

export function attachWebSocketServer(httpServer) {
  const wss = new WebSocketServer({ noServer: true });

  httpServer.on("upgrade", (request, socket, head) => {
    const match = request.url.match(/^\/ws\/([^/]+)$/);
    if (!match) {
      socket.destroy();
      return;
    }

    const serviceId = decodeURIComponent(match[1]);
    wss.handleUpgrade(request, socket, head, (ws) => {
      connect(serviceId, ws);
      ws.on("close", () => disconnect(serviceId, ws));
      ws.on("error", () => disconnect(serviceId, ws));
    });
  });

  return wss;
}
