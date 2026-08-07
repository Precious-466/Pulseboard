import { useEffect, useRef } from "react";

const WS_BASE = import.meta.env.VITE_WS_URL ?? "ws://localhost:8000";
const RECONNECT_DELAY_MS = 2000;

export function useWebSocket(serviceId, onMessage) {
  const socketRef = useRef(null);
  const shouldReconnectRef = useRef(true);

  useEffect(() => {
    if (!serviceId) return undefined;

    shouldReconnectRef.current = true;

    const connect = () => {
      const socket = new WebSocket(`${WS_BASE}/ws/${serviceId}`);
      socketRef.current = socket;

      socket.onmessage = (event) => {
        onMessage(JSON.parse(event.data));
      };

      socket.onclose = () => {
        if (shouldReconnectRef.current) {
          setTimeout(connect, RECONNECT_DELAY_MS);
        }
      };
    };

    connect();

    return () => {
      shouldReconnectRef.current = false;
      socketRef.current?.close();
    };
  }, [serviceId, onMessage]);
}
