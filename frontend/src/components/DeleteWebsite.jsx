import { Trash } from "@phosphor-icons/react";
import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import { useDashboardStore } from "../store/dashboardStore";

const API_BASE = import.meta.env.VITE_API_URL ?? "";

export default function DeleteWebsite({ serviceId }) {
  const popupRef = useRef(null);
  const navigate = useNavigate();
  const services = useDashboardStore((state) => state.services);
  const setServices = useDashboardStore((state) => state.setServices);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(false);

  const service = services.find((s) => s.id === serviceId);
  if (!service?.url) return null;

  const openPopup = () => {
    setError("");
    popupRef.current.showModal();
  };

  const handleDelete = async () => {
    setError("");
    setDeleting(true);
    try {
      const res = await fetch(`${API_BASE}/api/services/${encodeURIComponent(serviceId)}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error(`delete failed with ${res.status}`);
      setServices(services.filter((s) => s.id !== serviceId));
      navigate("/");
    } catch {
      setError("Could not delete this website");
      setDeleting(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={openPopup}
        className="ml-auto inline-flex items-center gap-1 rounded-md border border-critical/30 bg-critical/10 text-critical px-2 py-1 text-xs font-semibold uppercase tracking-wide hover:bg-critical/20 transition-colors"
      >
        <Trash size={13} />
        Delete
      </button>

      <dialog
        ref={popupRef}
        aria-labelledby="delete-title"
        className="m-auto w-80 rounded-md border border-steel-line bg-steel p-5 text-paper backdrop:bg-black/70"
      >
        <h2 id="delete-title" className="text-lg font-bold break-words">
          Delete {service.name}?
        </h2>
        <p className="mt-1 text-sm text-muted">Pulseboard will stop checking this website.</p>
        {error && (
          <p role="alert" className="mt-2 text-sm text-critical">
            {error}
          </p>
        )}
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => popupRef.current.close()}
            className="rounded-md border border-steel-line px-3 py-1.5 text-sm hover:bg-steel-line transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleDelete}
            disabled={deleting}
            className="rounded-md bg-critical px-3 py-1.5 text-sm font-semibold text-void disabled:opacity-50"
          >
            {deleting ? "Deleting..." : "Delete"}
          </button>
        </div>
      </dialog>
    </>
  );
}
