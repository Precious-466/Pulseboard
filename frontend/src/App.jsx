import { useEffect } from "react";
import { Route, Routes } from "react-router-dom";

import ServiceSidebar from "./components/ServiceSidebar";
import { useDashboardStore } from "./store/dashboardStore";
import Alerts from "./pages/Alerts";
import Dashboard from "./pages/Dashboard";
import ServiceDetail from "./pages/ServiceDetail";

const API_BASE = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

export default function App() {
  const services = useDashboardStore((state) => state.services);
  const setServices = useDashboardStore((state) => state.setServices);

  useEffect(() => {
    fetch(`${API_BASE}/api/services`)
      .then((res) => res.json())
      .then((data) => setServices(data.map((s) => ({ ...s, id: s._id }))))
      .catch(() => {});
  }, [setServices]);

  return (
    <div className="flex min-h-screen bg-neutral-950">
      <ServiceSidebar services={services} />
      <main className="flex-1 p-6 lg:p-8 max-w-7xl">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/services/:serviceId" element={<ServiceDetail />} />
          <Route path="/alerts" element={<Alerts />} />
        </Routes>
      </main>
    </div>
  );
}
