import React, { useEffect, useState } from "react";
import { X } from "lucide-react";
import { leadIndustries, leadSources } from "../../data/leadOptions.js";

const emptyLead = {
  businessName: "",
  industry: "",
  email: "",
  phone: "",
  website: "",
  location: "",
  description: "",
  leadScore: 50,
  status: "Pending",
  source: leadSources[0],
};

export default function AddLeadModal({
  open,
  lead,
  onClose,
  onSave,
  title = "Add New Lead",
}) {
  const [form, setForm] = useState(emptyLead);
  const [errors, setErrors] = useState({});
  const isEditing = Boolean(lead);

  useEffect(() => {
    if (!open) return;
    setForm(lead ? { ...emptyLead, ...lead } : emptyLead);
    setErrors({});
  }, [lead, open]);

  useEffect(() => {
    if (!open) return undefined;
    function handleKeyDown(event) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  function update(name, value) {
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: "" }));
  }

  function submit(event) {
    event.preventDefault();
    const nextErrors = {};
    if (!form.businessName.trim()) {
      nextErrors.businessName = "Business name is required.";
    }
    if (!form.industry) {
      nextErrors.industry = "Choose an industry.";
    }
    if (
      form.email.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())
    ) {
      nextErrors.email = "Enter a valid email address.";
    }
    if (form.website.trim()) {
      try {
        const url = new URL(
          /^https?:\/\//i.test(form.website.trim())
            ? form.website.trim()
            : `https://${form.website.trim()}`,
        );
        if (!url.hostname.includes(".")) throw new Error("Invalid website");
      } catch {
        nextErrors.website = "Enter a valid website address.";
      }
    }
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }
    onSave({
      ...form,
      businessName: form.businessName.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      website: form.website.trim()
        ? /^https?:\/\//i.test(form.website.trim())
          ? form.website.trim()
          : `https://${form.website.trim()}`
        : "",
      location: form.location.trim(),
      description: form.description.trim(),
      leadScore: Number(form.leadScore),
      hasEmail: Boolean(form.email.trim()),
      hasPhone: Boolean(form.phone.trim()),
      hasWebsite: Boolean(form.website.trim()),
      hasSocialMedia: Boolean(form.hasSocialMedia),
      enrichmentStatus: form.enrichmentStatus || "Not enriched",
    });
  }

  const inputClass =
    "mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-300 focus:ring-4 focus:ring-blue-500/10";
  const labelClass = "block text-xs font-medium text-slate-700";

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/45 p-3 sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="lead-form-title"
        className="max-h-[94vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-950/20"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-5 py-4 sm:px-6">
          <div>
            <h2
              id="lead-form-title"
              className="text-base font-semibold text-slate-900"
            >
              {title}
            </h2>
            <p className="mt-1 text-[11px] text-slate-500">
              Lead changes are saved in this browser only.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close lead form"
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={submit} className="space-y-4 px-5 py-5 sm:px-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className={labelClass}>
              Business Name *
              <input
                autoFocus
                value={form.businessName}
                onChange={(event) => update("businessName", event.target.value)}
                aria-invalid={Boolean(errors.businessName)}
                className={inputClass}
                placeholder="e.g. Sample Studio"
              />
              {errors.businessName && (
                <span className="mt-1 block text-[11px] text-rose-600">
                  {errors.businessName}
                </span>
              )}
            </label>
            <label className={labelClass}>
              Industry *
              <select
                value={form.industry}
                onChange={(event) => update("industry", event.target.value)}
                aria-invalid={Boolean(errors.industry)}
                className={inputClass}
              >
                <option value="">Choose an industry</option>
                {leadIndustries.map((industry) => (
                  <option key={industry} value={industry}>
                    {industry}
                  </option>
                ))}
                <option value="Restaurants">Restaurants</option>
              </select>
              {errors.industry && (
                <span className="mt-1 block text-[11px] text-rose-600">
                  {errors.industry}
                </span>
              )}
            </label>
            <label className={labelClass}>
              Business Email
              <input
                type="email"
                value={form.email}
                onChange={(event) => update("email", event.target.value)}
                aria-invalid={Boolean(errors.email)}
                className={inputClass}
                placeholder="hello@example.com"
              />
              {errors.email && (
                <span className="mt-1 block text-[11px] text-rose-600">
                  {errors.email}
                </span>
              )}
            </label>
            <label className={labelClass}>
              Phone Number
              <input
                value={form.phone}
                onChange={(event) => update("phone", event.target.value)}
                className={inputClass}
                placeholder="+1 555 0100"
              />
            </label>
            <label className={labelClass}>
              Website
              <input
                value={form.website}
                onChange={(event) => update("website", event.target.value)}
                aria-invalid={Boolean(errors.website)}
                className={inputClass}
                placeholder="https://example.com"
              />
              {errors.website && (
                <span className="mt-1 block text-[11px] text-rose-600">
                  {errors.website}
                </span>
              )}
            </label>
            <label className={labelClass}>
              Location
              <input
                value={form.location}
                onChange={(event) => update("location", event.target.value)}
                className={inputClass}
                placeholder="City, Country"
              />
            </label>
            <label className={`${labelClass} sm:col-span-2`}>
              Business Description
              <textarea
                value={form.description}
                onChange={(event) =>
                  update("description", event.target.value)
                }
                rows={3}
                className="mt-1.5 w-full resize-y rounded-lg border border-slate-200 px-3 py-2.5 text-xs text-slate-700 outline-none focus:border-blue-300 focus:ring-4 focus:ring-blue-500/10"
                placeholder="Add a short business summary..."
              />
            </label>
            <label className={labelClass}>
              Lead Score: {form.leadScore}
              <input
                type="range"
                min="0"
                max="100"
                value={form.leadScore}
                onChange={(event) =>
                  update("leadScore", Number(event.target.value))
                }
                className="mt-3 block w-full accent-blue-600"
              />
            </label>
            <label className={labelClass}>
              Lead Status
              <select
                value={form.status}
                onChange={(event) => update("status", event.target.value)}
                className={inputClass}
              >
                <option>Qualified</option>
                <option>Unqualified</option>
                <option>Pending</option>
              </select>
            </label>
            <label className={labelClass}>
              Data Source
              <select
                value={form.source}
                onChange={(event) => update("source", event.target.value)}
                className={inputClass}
              >
                {leadSources.map((source) => (
                  <option key={source} value={source}>
                    {source}
                  </option>
                ))}
                {form.source &&
                  !leadSources.includes(form.source) && (
                    <option value={form.source}>{form.source}</option>
                  )}
              </select>
            </label>
            <label className={labelClass}>
              Enrichment Status
              <select
                value={form.enrichmentStatus || "Not enriched"}
                onChange={(event) =>
                  update("enrichmentStatus", event.target.value)
                }
                className={inputClass}
              >
                <option>Not enriched</option>
                <option>Enriched</option>
                <option>In progress</option>
              </select>
            </label>
          </div>
          <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="h-9 rounded-lg border border-slate-200 px-3 text-xs font-medium text-slate-600 transition hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="h-9 rounded-lg bg-blue-600 px-4 text-xs font-semibold text-white transition hover:bg-blue-700"
            >
              {isEditing ? "Save Changes" : "Save Lead"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
