import React, { useEffect } from "react";
import {
  Building2,
  CalendarDays,
  Globe2,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Sparkles,
  X,
} from "lucide-react";
import LeadScoreBadge from "./LeadScoreBadge.jsx";
import LeadStatusBadge from "./LeadStatusBadge.jsx";

export default function LeadProfileModal({ lead, onClose, onEdit }) {
  useEffect(() => {
    if (!lead) return undefined;
    function handleKeyDown(event) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [lead, onClose]);

  if (!lead) return null;

  const details = [
    { label: "Industry", value: lead.industry, icon: Building2 },
    { label: "Business email", value: lead.email || "Not provided", icon: Mail },
    { label: "Phone number", value: lead.phone || "Not provided", icon: Phone },
    { label: "Website", value: lead.website || "Not provided", icon: Globe2 },
    { label: "Location", value: lead.location || "Not provided", icon: MapPin },
    {
      label: "Enrichment status",
      value: lead.enrichmentStatus || "Not enriched",
      icon: Sparkles,
    },
    {
      label: "Date added",
      value: lead.dateAdded || "Not recorded",
      icon: CalendarDays,
    },
    {
      label: "Last updated",
      value: lead.lastUpdated || lead.dateAdded || "Not recorded",
      icon: CalendarDays,
    },
  ];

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
        aria-labelledby="lead-profile-title"
        className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-950/20"
      >
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-slate-100 bg-white px-5 py-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Building2 size={20} />
            </span>
            <div className="min-w-0">
              <p className="text-[10px] font-medium text-slate-400">
                LEAD PROFILE · {lead.id}
              </p>
              <h2
                id="lead-profile-title"
                className="mt-1 truncate text-base font-semibold text-slate-900 sm:text-lg"
              >
                {lead.businessName}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close lead profile"
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X size={18} />
          </button>
        </div>

        <div className="space-y-5 px-5 py-5 sm:px-6">
          <div className="flex flex-wrap items-center gap-4 rounded-xl bg-slate-50 p-4">
            <div>
              <p className="text-[10px] font-medium uppercase tracking-wide text-slate-400">
                Lead score
              </p>
              <div className="mt-1.5">
                <LeadScoreBadge score={lead.leadScore} />
              </div>
            </div>
            <div className="h-9 w-px bg-slate-200" />
            <div>
              <p className="mb-1.5 text-[10px] font-medium uppercase tracking-wide text-slate-400">
                Qualification status
              </p>
              <LeadStatusBadge status={lead.status} />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {details.map(({ label, value, icon: Icon }) => (
              <div
                key={label}
                className="flex min-w-0 items-start gap-2.5 rounded-lg border border-slate-100 p-3"
              >
                <Icon size={15} className="mt-0.5 shrink-0 text-slate-400" />
                <div className="min-w-0">
                  <p className="text-[10px] font-medium uppercase tracking-wide text-slate-400">
                    {label}
                  </p>
                  <p className="mt-1 break-words text-xs text-slate-700">
                    {value}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div>
            <h3 className="text-xs font-semibold text-slate-800">
              Business description
            </h3>
            <p className="mt-1.5 whitespace-pre-wrap text-xs leading-5 text-slate-600">
              {lead.description || "No description provided."}
            </p>
          </div>

          <div className="border-t border-slate-100 pt-4">
            <p className="text-[10px] font-medium uppercase tracking-wide text-slate-400">
              Data source
            </p>
            <p className="mt-1.5 text-xs text-slate-700">
              {lead.source || "Not specified"}
            </p>
          </div>
        </div>

        <div className="flex justify-end border-t border-slate-100 px-5 py-4 sm:px-6">
          <button
            type="button"
            onClick={() => onEdit(lead)}
            className="inline-flex h-9 items-center gap-2 rounded-lg bg-blue-600 px-3 text-xs font-semibold text-white transition hover:bg-blue-700"
          >
            <Pencil size={14} />
            Edit Lead
          </button>
        </div>
      </section>
    </div>
  );
}
