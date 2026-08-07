import { Route, Routes } from "react-router-dom";

import ServiceSidebar from "./components/ServiceSidebar";
import { useDashboardStore } from "./store/dashboardStore";
import Alerts from "./pages/Alerts";
import Dashboard from "./pages/Dashboard";
import ServiceDetail from "./pages/ServiceDetail";

export default function App() {
  const services = useDashboardStore((state) => state.services);

  return (
    <div className="flex min-h-screen">
      <ServiceSidebar services={services} />
      <main className="flex-1 p-6">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/services/:serviceId" element={<ServiceDetail />} />
          <Route path="/alerts" element={<Alerts />} />
        </Routes>
      </main>
    </div>
  );
}
