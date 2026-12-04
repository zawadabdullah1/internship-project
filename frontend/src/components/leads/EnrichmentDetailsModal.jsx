import React, { useEffect } from "react";
import {
  Building2,
  Check,
  Clock3,
  Globe2,
  Mail,
  MapPin,
  Phone,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import {
  getEnrichmentCategory,
  getEnrichmentLabel,
} from "../../services/leadEnrichmentService.js";

const fields = [
  { key: "email", label: "Business email", icon: Mail },
  { key: "phone", label: "Phone number", icon: Phone },
  { key: "website", label: "Website", icon: Globe2 },
  { key: "location", label: "Location", icon: MapPin },
  { key: "socialLinks", label: "Social links", icon: Users },
  { key: "description", label: "Business description", icon: Building2 },
];

function getValue(lead, key) {
  if (key === "socialLinks") {
    return Array.isArray(lead.socialLinks) && lead.socialLinks.length
      ? lead.socialLinks.map((link) => link.platform).join(", ")
      : lead.hasSocialMedia
        ? "Social presence recorded"
        : "";
  }
  return lead[key] || "";
}

export default function EnrichmentDetailsModal({
  lead,
  result,
  isEnriching,
  onClose,
  onEnrich,
}) {
  useEffect(() => {
    if (!lead) return undefined;
    function handleKeyDown(event) {
      if (event.key === "Escape" && !isEnriching) onClose();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [lead, isEnriching, onClose]);

  if (!lead) return null;

  const category = getEnrichmentCategory(lead.enrichmentStatus);
  const changedFields = new Set(result?.updatedFields || []);

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/45 p-3 sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isEnriching) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="enrichment-profile-title"
        className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-950/20"
      >
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-slate-100 bg-white px-5 py-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Building2 size={20} />
            </span>
            <div className="min-w-0">
              <p className="text-[10px] font-medium text-slate-400">
                PROFILE REVIEW · {lead.id}
              </p>
              <h2
                id="enrichment-profile-title"
                className="mt-1 truncate text-base font-semibold text-slate-900 sm:text-lg"
              >
                {lead.businessName}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isEnriching}
            aria-label="Close enrichment details"
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-40"
          >
            <X size={18} />
          </button>
        </div>

        <div className="space-y-5 px-5 py-5 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 p-4">
            <div>
              <p className="text-[10px] font-medium uppercase tracking-wide text-slate-400">
                Enrichment status
              </p>
              <p
                className={`mt-1.5 inline-flex items-center gap-1.5 text-xs font-semibold ${
                  category === "fully"
                    ? "text-emerald-700"
                    : category === "partial"
                      ? "text-amber-700"
                      : "text-slate-600"
                }`}
              >
                <span className="size-1.5 rounded-full bg-current" />
                {getEnrichmentLabel(lead.enrichmentStatus)}
              </p>
            </div>
            <p className="text-[10px] text-slate-500">
              {lead.industry} · {lead.location || "Location not provided"}
            </p>
          </div>

          {result && (
            <div
              role="status"
              className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-xs text-emerald-800"
            >
              Demo run complete. {result.updatedFields.length} field
              {result.updatedFields.length === 1 ? "" : "s"} updated using
              fictional sample data.
            </div>
          )}

          <div>
            <div className="mb-2 flex items-center justify-between">
              <h3 className="text-xs font-semibold text-slate-800">
                Profile fields
              </h3>
              <span className="text-[10px] text-slate-400">
                Available · Missing · Updated
              </span>
            </div>
            <div className="space-y-2">
              {fields.map(({ key, label, icon: Icon }) => {
                const value = getValue(lead, key);
                const wasUpdated = changedFields.has(key);
                const state = wasUpdated
                  ? "Updated"
                  : value
                    ? "Available"
                    : "Missing";
                return (
                  <div
                    key={key}
                    className="flex items-start gap-3 rounded-lg border border-slate-100 p-3"
                  >
                    <Icon
                      size={15}
                      className="mt-0.5 shrink-0 text-slate-400"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] font-medium uppercase tracking-wide text-slate-400">
                        {label}
                      </p>
                      <p className="mt-1 break-words text-xs text-slate-700">
                        {value || "No information in this profile"}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-medium ${
                        state === "Updated"
                          ? "bg-blue-50 text-blue-700"
                          : state === "Available"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {state}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex items-start gap-2 rounded-lg border border-blue-100 bg-blue-50/70 p-3 text-[11px] leading-5 text-blue-800">
            <Sparkles size={14} className="mt-0.5 shrink-0" />
            <p>
              Simulation only: no external websites, directories, or APIs are
              contacted. Any added details are clearly fictional demo values.
            </p>
          </div>
        </div>

        <div className="flex flex-col-reverse gap-2 border-t border-slate-100 px-5 py-4 sm:flex-row sm:justify-between sm:px-6">
          <p className="flex items-center gap-1.5 text-[10px] text-slate-400">
            <Clock3 size={12} />
            Last updated {lead.lastUpdated || lead.dateAdded || "not recorded"}
          </p>
          <button
            type="button"
            onClick={onEnrich}
            disabled={isEnriching}
            className="inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-blue-600 px-3 text-xs font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isEnriching ? (
              <>
                <span className="size-3 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                Simulating...
              </>
            ) : (
              <>
                {result ? <Check size={14} /> : <Sparkles size={14} />}
                {result ? "Run Again" : "Enrich Profile"}
              </>
            )}
          </button>
        </div>
      </section>
    </div>
  );
}
