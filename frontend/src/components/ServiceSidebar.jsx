import { Bell, ChartLineUp, CircleDashed } from "@phosphor-icons/react";
import { NavLink } from "react-router-dom";

import PulseMark from "./PulseMark";

const navLinkClass = ({ isActive }) =>
  `flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-semibold uppercase tracking-wide transition-colors ${
    isActive
      ? "bg-healthy/10 text-healthy"
      : "text-muted hover:bg-steel hover:text-paper"
  }`;

export default function ServiceSidebar({ services }) {
  return (
    <nav className="w-56 shrink-0 border-r border-steel-line bg-void p-4 flex flex-col gap-6">
      <div className="flex items-center gap-2 px-1">
        <PulseMark size={26} />
        <span className="font-bold uppercase tracking-widest text-paper text-sm">Pulseboard</span>
      </div>

      <div className="space-y-1">
        <NavLink to="/" end className={navLinkClass}>
          <ChartLineUp size={18} />
          Dashboard
        </NavLink>
        <NavLink to="/alerts" className={navLinkClass}>
          <Bell size={18} />
          Alerts
        </NavLink>
      </div>

      <div>
        <p className="px-3 text-xs font-semibold uppercase tracking-widest text-muted mb-1">
          Services
        </p>
        {services.length === 0 ? (
          <p className="px-3 text-sm text-muted flex items-center gap-2">
            <CircleDashed size={16} />
            None yet
          </p>
        ) : (
          <div className="space-y-1">
            {services.map((service) => (
              <NavLink key={service.id} to={`/services/${service.id}`} className={navLinkClass}>
                <span className="w-1.5 h-1.5 rounded-full bg-healthy shrink-0 animate-pulse-dot" />
                <span className="truncate">{service.name}</span>
              </NavLink>
            ))}
          </div>
        )}
      </div>
    </nav>
  );
}
