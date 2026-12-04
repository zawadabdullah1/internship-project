import React, { useEffect } from "react";
import { Building2, Check, Globe2, Mail, MapPin, Phone, X } from "lucide-react";
import LeadScoreBadge from "./LeadScoreBadge.jsx";

export default function LeadDetailsModal({
  lead,
  onClose,
  onAddToAllLeads,
  isSaved,
}) {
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
    { label: "Email", value: lead.email || "Not available", icon: Mail },
    { label: "Phone", value: lead.phone || "Not available", icon: Phone },
    { label: "Website", value: lead.website || "Not available", icon: Globe2 },
    { label: "Location", value: lead.location, icon: MapPin },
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
        aria-labelledby="discovery-lead-title"
        className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-950/20"
      >
        <div className="sticky top-0 flex items-start justify-between gap-4 border-b border-slate-100 bg-white px-5 py-4 sm:px-6">
          <div className="flex min-w-0 items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Building2 size={19} />
            </span>
            <div className="min-w-0">
              <p className="text-[10px] font-medium uppercase tracking-wide text-slate-400">
                {lead.id} · fictional sample
              </p>
              <h2
                id="discovery-lead-title"
                className="mt-1 truncate text-base font-semibold text-slate-900 sm:text-lg"
              >
                {lead.businessName}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close lead details"
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X size={18} />
          </button>
        </div>

        <div className="space-y-5 px-5 py-5 sm:px-6">
          <div className="grid gap-3 sm:grid-cols-2">
            {details.map(({ label, value, icon: Icon }) => (
              <div
                key={label}
                className="flex min-w-0 items-start gap-2.5 rounded-lg border border-slate-100 bg-slate-50/60 p-3"
              >
                <Icon size={15} className="mt-0.5 shrink-0 text-slate-400" />
                <div className="min-w-0">
                  <p className="text-[10px] font-medium uppercase tracking-wide text-slate-400">
                    {label}
                  </p>
                  <p className="mt-1 break-all text-xs text-slate-700">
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
            <p className="mt-1.5 text-xs leading-5 text-slate-600">
              {lead.description}
            </p>
          </div>

          <div className="grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2">
            <div>
              <h3 className="text-xs font-semibold text-slate-800">
                Lead score
              </h3>
              <div className="mt-2">
                <LeadScoreBadge score={lead.leadScore} />
              </div>
            </div>
            <div>
              <h3 className="text-xs font-semibold text-slate-800">
                Qualification status
              </h3>
              <p className="mt-2 text-xs text-slate-600">{lead.status}</p>
            </div>
            <div>
              <h3 className="text-xs font-semibold text-slate-800">
                Date added
              </h3>
              <p className="mt-1.5 text-xs text-slate-600">{lead.dateAdded}</p>
            </div>
            <div>
              <h3 className="text-xs font-semibold text-slate-800">
                Data source
              </h3>
              <p className="mt-1.5 text-xs text-slate-600">{lead.source}</p>
            </div>
            <div className="sm:col-span-2">
              <h3 className="text-xs font-semibold text-slate-800">
                Social media links
              </h3>
              {lead.hasSocialMedia ? (
                <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-xs">
                  {["Instagram", "LinkedIn", "Facebook"].map((network) => (
                    <a
                      key={network}
                      href={`https://social.example/${lead.id.toLowerCase()}/${network.toLowerCase()}`}
                      target="_blank"
                      rel="noreferrer"
                      className="font-medium text-blue-600 underline-offset-2 hover:underline"
                    >
                      {network} placeholder
                    </a>
                  ))}
                </div>
              ) : (
                <p className="mt-1.5 text-xs text-slate-600">
                  Not listed in this sample record
                </p>
              )}
            </div>
          </div>

          <p className="rounded-lg bg-amber-50 px-3 py-2.5 text-[11px] leading-5 text-amber-800">
            This is fictional demonstration data. Contact details and profiles
            are reserved example placeholders, not actual business records.
          </p>
        </div>

        <div className="flex flex-col-reverse gap-2 border-t border-slate-100 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
          <button
            type="button"
            onClick={onClose}
            className="h-9 rounded-lg border border-slate-200 px-3 text-xs font-medium text-slate-600 transition hover:bg-slate-50"
          >
            Close
          </button>
          <button
            type="button"
            disabled={isSaved}
            onClick={() => onAddToAllLeads(lead)}
            className="inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-blue-600 px-3 text-xs font-semibold text-white transition hover:bg-blue-700 disabled:cursor-default disabled:bg-emerald-600"
          >
            {isSaved ? <Check size={14} /> : null}
            {isSaved ? "Added to All Leads" : "Add to All Leads"}
          </button>
        </div>
      </section>
    </div>
  );
}
