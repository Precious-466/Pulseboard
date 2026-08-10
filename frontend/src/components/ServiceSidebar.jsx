import { Bell, ChartLineUp, CircleDashed, Pulse } from "@phosphor-icons/react";
import { NavLink } from "react-router-dom";

const navLinkClass = ({ isActive }) =>
  `flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
    isActive
      ? "bg-accent/15 text-accent"
      : "text-neutral-400 hover:bg-neutral-900 hover:text-neutral-200"
  }`;

export default function ServiceSidebar({ services }) {
  return (
    <nav className="w-56 shrink-0 border-r border-neutral-900 bg-neutral-950 p-4 flex flex-col gap-6">
      <div className="flex items-center gap-2 px-1">
        <ChartLineUp weight="bold" size={20} className="text-accent" />
        <span className="font-semibold tracking-tight">Pulseboard</span>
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
        <p className="px-3 text-xs font-medium uppercase tracking-wider text-neutral-600 mb-1">
          Services
        </p>
        {services.length === 0 ? (
          <p className="px-3 text-sm text-neutral-600 flex items-center gap-2">
            <CircleDashed size={16} />
            None yet
          </p>
        ) : (
          <div className="space-y-1">
            {services.map((service) => (
              <NavLink key={service.id} to={`/services/${service.id}`} className={navLinkClass}>
                <Pulse size={16} className="text-healthy shrink-0" />
                <span className="truncate">{service.name}</span>
              </NavLink>
            ))}
          </div>
        )}
      </div>
    </nav>
  );
}
