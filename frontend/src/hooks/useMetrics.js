import { useEffect } from "react";

import { useDashboardStore } from "../store/dashboardStore";

const API_BASE = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

export function useMetrics(serviceId, minutes = 60) {
  const setHistory = useDashboardStore((state) => state.setHistory);

  useEffect(() => {
    if (!serviceId) return;

    fetch(`${API_BASE}/api/metrics/${serviceId}?minutes=${minutes}`)
      .then((res) => res.json())
      .then((data) => setHistory(serviceId, data))
      .catch(() => {});
  }, [serviceId, minutes, setHistory]);
}
