import { NavLink } from "react-router-dom";

export default function ServiceSidebar({ services }) {
  return (
    <nav className="w-48 shrink-0 border-r border-neutral-800 p-3 space-y-1">
      <NavLink
        to="/"
        end
        className={({ isActive }) =>
          `block rounded px-3 py-1.5 text-sm ${isActive ? "bg-neutral-800 text-white" : "text-neutral-400 hover:text-neutral-200"}`
        }
      >
        Dashboard
      </NavLink>
      <NavLink
        to="/alerts"
        className={({ isActive }) =>
          `block rounded px-3 py-1.5 text-sm ${isActive ? "bg-neutral-800 text-white" : "text-neutral-400 hover:text-neutral-200"}`
        }
      >
        Alerts
      </NavLink>

      <div className="pt-3 mt-3 border-t border-neutral-800">
        <p className="px-3 text-xs uppercase text-neutral-600 mb-1">Services</p>
        {services.map((service) => (
          <NavLink
            key={service.id}
            to={`/services/${service.id}`}
            className={({ isActive }) =>
              `block rounded px-3 py-1.5 text-sm truncate ${isActive ? "bg-neutral-800 text-white" : "text-neutral-400 hover:text-neutral-200"}`
            }
          >
            {service.name}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
