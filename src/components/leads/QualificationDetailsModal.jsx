import React, { useEffect } from "react";
import {
  Building2,
  Check,
  Circle,
  Globe2,
  Mail,
  MapPin,
  Phone,
  X,
} from "lucide-react";
import LeadStatusBadge from "./LeadStatusBadge.jsx";

const fieldDetails = [
  { label: "Industry", key: "industry", icon: Building2 },
  { label: "Location", key: "location", icon: MapPin },
  { label: "Business email", key: "email", icon: Mail },
  { label: "Website", key: "website", icon: Globe2 },
  { label: "Phone number", key: "phone", icon: Phone },
];

function ScoreBar({ score }) {
  const color =
    score >= 80 ? "bg-emerald-500" : score >= 50 ? "bg-amber-400" : "bg-rose-400";
  return (
    <div className="flex items-center gap-3">
      <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full transition-all ${color}`}
          style={{ width: `${score}%` }}
        />
      </div>
      <span className="w-12 text-right text-sm font-semibold tabular-nums text-slate-800">
        {score}/100
      </span>
    </div>
  );
}

export default function QualificationDetailsModal({
  lead,
  qualification,
  isQualifying,
  onClose,
  onRequalify,
}) {
  useEffect(() => {
    if (!lead) return undefined;
    function handleKeyDown(event) {
      if (event.key === "Escape" && !isQualifying) onClose();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [lead, isQualifying, onClose]);

  if (!lead) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/45 p-3 sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isQualifying) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="qualification-profile-title"
        className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-950/20"
      >
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-slate-100 bg-white px-5 py-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Building2 size={20} />
            </span>
            <div className="min-w-0">
              <p className="text-[10px] font-medium text-slate-400">
                QUALIFICATION REVIEW · {lead.id}
              </p>
              <h2
                id="qualification-profile-title"
                className="mt-1 truncate text-base font-semibold text-slate-900 sm:text-lg"
              >
                {lead.businessName}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isQualifying}
            aria-label="Close qualification details"
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-40"
          >
            <X size={18} />
          </button>
        </div>

        <div className="space-y-5 px-5 py-5 sm:px-6">
          <div className="rounded-xl bg-slate-50 p-4">
            <div className="mb-2 flex items-center justify-between gap-3">
              <div>
                <p className="text-[10px] font-medium uppercase tracking-wide text-slate-400">
                  Lead qualification score
                </p>
                <p className="mt-1 text-xs font-semibold text-slate-800">
                  {qualification.category}
                </p>
              </div>
              <LeadStatusBadge status={qualification.status} />
            </div>
            <ScoreBar score={qualification.score} />
          </div>

          <div>
            <h3 className="mb-2 text-xs font-semibold text-slate-800">
              Scoring breakdown
            </h3>
            <div className="space-y-2">
              {qualification.criteria.map((criterion) => (
                <div
                  key={criterion.key}
                  className="flex items-center justify-between gap-3 rounded-lg border border-slate-100 px-3 py-2.5"
                >
                  <span className="flex min-w-0 items-center gap-2 text-xs text-slate-700">
                    {criterion.earned ? (
                      <Check
                        size={14}
                        className="shrink-0 text-emerald-600"
                      />
                    ) : (
                      <Circle
                        size={14}
                        className="shrink-0 text-slate-300"
                      />
                    )}
                    {criterion.label}
                  </span>
                  <span
                    className={`shrink-0 text-[11px] font-semibold tabular-nums ${
                      criterion.earned ? "text-emerald-700" : "text-slate-400"
                    }`}
                  >
                    {criterion.earned ? "+20" : "0"} / 20
                  </span>
                </div>
              ))}
            </div>
            <p className="mt-2 text-[10px] leading-4 text-slate-400">
              A complete profile has a business name, industry, location, and
              description. An industry is considered relevant when it matches
              the supported industry list (excluding “Other”).
            </p>
          </div>

          <div>
            <h3 className="mb-2 text-xs font-semibold text-slate-800">
              Business profile
            </h3>
            <div className="grid gap-2 sm:grid-cols-2">
              {fieldDetails.map(({ label, key, icon: Icon }) => (
                <div
                  key={key}
                  className="flex min-w-0 items-start gap-2 rounded-lg border border-slate-100 p-3"
                >
                  <Icon
                    size={14}
                    className="mt-0.5 shrink-0 text-slate-400"
                  />
                  <div className="min-w-0">
                    <p className="text-[10px] font-medium uppercase tracking-wide text-slate-400">
                      {label}
                    </p>
                    <p className="mt-1 break-words text-xs text-slate-700">
                      {lead[key] || "Not provided"}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            {lead.description && (
              <p className="mt-2 rounded-lg border border-slate-100 p-3 text-xs leading-5 text-slate-600">
                {lead.description}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-col-reverse gap-2 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p className="text-[10px] text-slate-400">
            Score based on the five displayed mock qualification criteria.
          </p>
          <button
            type="button"
            onClick={onRequalify}
            disabled={isQualifying}
            className="inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-blue-600 px-3 text-xs font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isQualifying ? (
              <>
                <span className="size-3 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                Recalculating...
              </>
            ) : (
              "Requalify Lead"
            )}
          </button>
        </div>
      </section>
    </div>
  );
}
