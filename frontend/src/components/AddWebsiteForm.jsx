import { useState } from "react";

import { useDashboardStore } from "../store/dashboardStore";

const API_BASE = import.meta.env.VITE_API_URL ?? "";
const inputClass =
  "bg-void border border-steel-line rounded-md px-2.5 py-1.5 text-sm text-paper";

export default function AddWebsiteForm() {
  const services = useDashboardStore((state) => state.services);
  const setServices = useDashboardStore((state) => state.setServices);
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const id = name.trim().toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, "-");
      const res = await fetch(`${API_BASE}/api/services`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, name: name.trim(), url }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.detail);
        return;
      }
      setServices([...services, { ...data, id: data._id }]);
      setName("");
      setUrl("");
    } catch {
      setError("Could not reach the backend");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-wrap items-center gap-2 mb-4">
      <input
        className={inputClass}
        aria-label="Website name"
        placeholder="Google"
        value={name}
        onChange={(e) => setName(e.target.value)}
        required
      />
      <input
        className={inputClass}
        aria-label="Website URL"
        type="url"
        placeholder="https://www.google.com"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        required
      />
      <button
        type="submit"
        disabled={saving}
        className="rounded-md bg-healthy/15 text-healthy border border-healthy/30 px-3 py-1.5 text-sm font-semibold cursor-pointer disabled:opacity-50"
      >
        {saving ? "Adding..." : "Add website"}
      </button>
      {error && (
        <p role="alert" className="w-full text-sm text-critical">
          {error}
        </p>
      )}
    </form>
  );
}
