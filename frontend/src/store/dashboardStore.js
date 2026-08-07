import { create } from "zustand";

const MAX_POINTS = 60;

export const useDashboardStore = create((set) => ({
  services: [],
  liveMetrics: {},
  alertEvents: [],

  setServices: (services) => set({ services }),

  pushMetric: (serviceId, metric) =>
    set((state) => {
      const existing = state.liveMetrics[serviceId] ?? [];
      const updated = [...existing, metric].slice(-MAX_POINTS);
      return { liveMetrics: { ...state.liveMetrics, [serviceId]: updated } };
    }),

  setHistory: (serviceId, metrics) =>
    set((state) => ({
      liveMetrics: { ...state.liveMetrics, [serviceId]: metrics.slice(-MAX_POINTS) },
    })),

  setAlertEvents: (alertEvents) => set({ alertEvents }),
}));
