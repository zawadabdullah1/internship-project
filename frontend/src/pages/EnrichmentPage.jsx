import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  Clock3,
  Database,
  Search,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import EnrichmentDetailsModal from "../components/leads/EnrichmentDetailsModal.jsx";
import useLeads from "../hooks/useLeads.js";
import {
  getEnrichmentCategory,
  getEnrichmentLabel,
  simulateLeadEnrichment,
} from "../services/leadEnrichmentService.js";
import { updateLeadInStore } from "../services/leadStore.js";

const PAGE_SIZE = 10;

const statusStyles = {
  fully: "bg-emerald-50 text-emerald-700 ring-emerald-600/15",
  partial: "bg-amber-50 text-amber-700 ring-amber-600/15",
  pending: "bg-slate-100 text-slate-600 ring-slate-500/10",
};

function StatCard({ label, value, note, icon: Icon, tone }) {
  const tones = {
    blue: "bg-blue-50 text-blue-600",
    emerald: "bg-emerald-50 text-emerald-600",
    amber: "bg-amber-50 text-amber-600",
    slate: "bg-slate-100 text-slate-600",
  };
  return (
    <article className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm shadow-slate-900/[0.02]">
      <div>
        <p className="text-[11px] font-medium text-slate-500">{label}</p>
        <p className="mt-1.5 text-xl font-semibold tracking-tight text-slate-900">
          {value.toLocaleString()}
        </p>
        <p className="mt-1 text-[10px] text-slate-400">{note}</p>
      </div>
      <span
        className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${tones[tone]}`}
      >
        <Icon size={17} />
      </span>
    </article>
  );
}

function EnrichmentStatus({ status }) {
  const category = getEnrichmentCategory(status);
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-2 py-1 text-[10px] font-medium ring-1 ring-inset ${statusStyles[category]}`}
    >
      {getEnrichmentLabel(status)}
    </span>
  );
}

function Toast({ toast, onDismiss }) {
  if (!toast) return null;
  return (
    <div
      role={toast.type === "error" ? "alert" : "status"}
      className={`fixed bottom-5 right-4 z-[90] flex max-w-[calc(100vw-2rem)] items-start gap-3 rounded-xl border bg-white px-4 py-3 shadow-lg shadow-slate-900/10 sm:right-6 ${
        toast.type === "error"
          ? "border-rose-200 text-rose-700"
          : "border-emerald-200 text-emerald-700"
      }`}
    >
      {toast.type === "error" ? <X size={15} /> : <Check size={15} />}
      <p className="text-xs font-medium leading-5">{toast.message}</p>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="ml-1 rounded p-0.5 opacity-60 hover:bg-slate-100 hover:opacity-100"
      >
        <X size={14} />
      </button>
    </div>
  );
}

export default function EnrichmentPage() {
  const leads = useLeads();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedIds, setSelectedIds] = useState([]);
  const [page, setPage] = useState(1);
  const [profileLeadId, setProfileLeadId] = useState(null);
  const [profileResult, setProfileResult] = useState(null);
  const [activeLeadId, setActiveLeadId] = useState(null);
  const [progress, setProgress] = useState(null);
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  const counts = useMemo(() => {
    const categorized = leads.reduce(
      (result, lead) => {
        result[getEnrichmentCategory(lead.enrichmentStatus)] += 1;
        return result;
      },
      { fully: 0, partial: 0, pending: 0 },
    );
    return categorized;
  }, [leads]);

  const filteredLeads = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return leads.filter((lead) => {
      const matchesQuery =
        !needle ||
        [
          lead.businessName,
          lead.industry,
          lead.email,
          lead.phone,
          lead.website,
          lead.location,
        ]
          .join(" ")
          .toLowerCase()
          .includes(needle);
      const matchesStatus =
        statusFilter === "all" ||
        getEnrichmentCategory(lead.enrichmentStatus) === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [leads, query, statusFilter]);

  const pageCount = Math.max(1, Math.ceil(filteredLeads.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const pageLeads = filteredLeads.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );
  const pageIds = pageLeads.map((lead) => lead.id);
  const allVisibleSelected =
    pageIds.length > 0 && pageIds.every((id) => selectedIds.includes(id));
  const profileLead =
    leads.find((lead) => lead.id === profileLeadId) || null;
  const isBusy = Boolean(activeLeadId);

  useEffect(() => setPage(1), [query, statusFilter]);

  function showToast(message, type = "success") {
    window.clearTimeout(toastTimer.current);
    setToast({ message, type });
    toastTimer.current = window.setTimeout(() => setToast(null), 4200);
  }

  async function enrichOne(lead) {
    if (isBusy || !lead) return;
    setActiveLeadId(lead.id);
    setProgress({ current: 0, total: 1, businessName: lead.businessName });
    try {
      const result = await simulateLeadEnrichment(lead);
      saveEnrichment(lead, result);
      setProfileResult({ leadId: lead.id, updatedFields: result.updatedFields });
      showToast(
        result.updatedFields.length
          ? `${lead.businessName} updated with simulated demo information.`
          : `${lead.businessName} already has the available demo fields.`,
      );
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : "Unable to enrich this profile.",
        "error",
      );
    } finally {
      setActiveLeadId(null);
      setProgress(null);
    }
  }

  async function enrichSelected() {
    if (isBusy || selectedIds.length === 0) return;
    const selectedLeads = leads.filter((lead) => selectedIds.includes(lead.id));
    let updated = 0;
    let failed = 0;
    let firstError = "";
    setActiveLeadId("bulk");
    setProgress({ current: 0, total: selectedLeads.length, businessName: "" });

    for (const [index, lead] of selectedLeads.entries()) {
      setProgress({
        current: index,
        total: selectedLeads.length,
        businessName: lead.businessName,
      });
      try {
        const result = await simulateLeadEnrichment(lead);
        saveEnrichment(lead, result);
        updated += 1;
      } catch (error) {
        failed += 1;
        if (!firstError) {
          firstError =
            error instanceof Error ? error.message : "A profile could not be saved.";
        }
      }
      setProgress({
        current: index + 1,
        total: selectedLeads.length,
        businessName: lead.businessName,
      });
    }

    setSelectedIds([]);
    setActiveLeadId(null);
    setProgress(null);
    if (failed) {
      showToast(
        `${updated} profile${updated === 1 ? "" : "s"} updated; ${failed} could not be saved. ${firstError}`,
        "error",
      );
    } else {
      showToast(`${updated} selected profile${updated === 1 ? "" : "s"} enriched with simulated data.`);
    }
  }

  function toggleVisible() {
    setSelectedIds((ids) =>
      allVisibleSelected
        ? ids.filter((id) => !pageIds.includes(id))
        : [...new Set([...ids, ...pageIds])],
    );
  }

  function toggleLead(id) {
    setSelectedIds((ids) =>
      ids.includes(id) ? ids.filter((selectedId) => selectedId !== id) : [...ids, id],
    );
  }

  function openProfile(lead) {
    setProfileLeadId(lead.id);
    setProfileResult(null);
  }

  function saveEnrichment(lead, result) {
    const saved = updateLeadInStore(lead.id, result.updates);
    if (saved.duplicate || !saved.lead) {
      throw new Error(
        "The simulated details conflict with another saved lead and were not applied.",
      );
    }
  }

  return (
    <section className="space-y-5" aria-labelledby="enrichment-heading">
      <div>
        <p className="text-xs font-medium text-slate-500">
          LeadFlow <span className="mx-1.5 text-slate-300">/</span> Data quality
        </p>
        <h2
          id="enrichment-heading"
          className="mt-2 text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl"
        >
          Lead Enrichment
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Review saved profiles and simulate filling in missing business details.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Profiles"
          value={leads.length}
          note="Shared saved lead profiles"
          icon={Database}
          tone="blue"
        />
        <StatCard
          label="Fully Enriched"
          value={counts.fully}
          note="Marked complete"
          icon={Check}
          tone="emerald"
        />
        <StatCard
          label="Partially Enriched"
          value={counts.partial}
          note="Some details still missing"
          icon={Sparkles}
          tone="amber"
        />
        <StatCard
          label="Pending Enrichment"
          value={counts.pending}
          note="Ready for a demo run"
          icon={Clock3}
          tone="slate"
        />
      </div>

      {progress && (
        <section
          aria-label="Enrichment progress"
          aria-live="polite"
          className="rounded-xl border border-blue-200 bg-blue-50/70 p-4"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2 text-xs font-semibold text-blue-900">
              <span className="size-3 shrink-0 animate-spin rounded-full border-2 border-blue-300 border-t-blue-700" />
              <span className="truncate">
                {progress.total > 1
                  ? `Enriching ${progress.current + 1} of ${progress.total}: ${progress.businessName}`
                  : `Simulating enrichment for ${progress.businessName}`}
              </span>
            </div>
            {progress.total > 1 && (
              <span className="shrink-0 text-[10px] font-medium text-blue-700">
                {Math.round((progress.current / progress.total) * 100)}%
              </span>
            )}
          </div>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-blue-100">
            <div
              className="h-full rounded-full bg-blue-600 transition-all duration-300"
              style={{
                width: `${
                  progress.total > 1
                    ? (progress.current / progress.total) * 100
                    : 45
                }%`,
              }}
            />
          </div>
          <p className="mt-2 text-[10px] text-blue-700">
            Demo simulation only; no external data sources are contacted.
          </p>
        </section>
      )}

      <section className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-sm shadow-slate-900/[0.02]">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Business profiles
            </h3>
            <p className="mt-1 text-[10px] text-slate-400">
              {filteredLeads.length} of {leads.length} profiles
            </p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <label className="relative min-w-0 sm:w-64">
              <Search
                size={14}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="search"
                aria-label="Search businesses"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search businesses..."
                className="h-9 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-xs text-slate-700 outline-none transition focus:border-blue-300 focus:ring-4 focus:ring-blue-500/10"
              />
            </label>
            <label>
              <span className="sr-only">Filter by enrichment status</span>
              <select
                aria-label="Filter by enrichment status"
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-700 outline-none focus:border-blue-300 focus:ring-4 focus:ring-blue-500/10 sm:w-48"
              >
                <option value="all">All statuses</option>
                <option value="fully">Fully enriched</option>
                <option value="partial">Partially enriched</option>
                <option value="pending">Pending</option>
              </select>
            </label>
          </div>
        </div>

        {selectedIds.length > 0 && (
          <div className="flex flex-col gap-2 border-b border-blue-100 bg-blue-50/70 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <p className="text-xs font-medium text-blue-900">
              {selectedIds.length} profile{selectedIds.length === 1 ? "" : "s"} selected
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={enrichSelected}
                disabled={isBusy}
                className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-3 text-[11px] font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
              >
                <Sparkles size={13} />
                Enrich Selected
              </button>
              <button
                type="button"
                onClick={() => setSelectedIds([])}
                disabled={isBusy}
                className="inline-flex h-8 items-center justify-center rounded-lg border border-slate-200 bg-white px-3 text-[11px] font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
              >
                Clear Selection
              </button>
            </div>
          </div>
        )}

        {filteredLeads.length === 0 ? (
          <div className="flex flex-col items-center px-5 py-14 text-center">
            <span className="flex size-11 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
              <Search size={19} />
            </span>
            <p className="mt-3 text-sm font-semibold text-slate-800">
              No profiles found
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Try another search term or enrichment status.
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1120px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70">
                    <th scope="col" className="w-10 px-4 py-3 pl-5">
                      <input
                        type="checkbox"
                        aria-label="Select all visible profiles"
                        checked={allVisibleSelected}
                        onChange={toggleVisible}
                        disabled={isBusy}
                        className="size-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                      />
                    </th>
                    {[
                      "Business Name",
                      "Industry",
                      "Email",
                      "Phone",
                      "Website",
                      "Social Links",
                      "Enrichment Status",
                      "Last Updated",
                      "Actions",
                    ].map((column) => (
                      <th
                        key={column}
                        scope="col"
                        className="whitespace-nowrap px-3 py-3 text-[10px] font-semibold uppercase tracking-wide text-slate-400"
                      >
                        {column}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {pageLeads.map((lead) => {
                    const category = getEnrichmentCategory(lead.enrichmentStatus);
                    const socialCount = Array.isArray(lead.socialLinks)
                      ? lead.socialLinks.length
                      : lead.hasSocialMedia
                        ? 1
                        : 0;
                    return (
                      <tr key={lead.id} className="transition hover:bg-slate-50/70">
                        <td className="px-4 py-3.5 pl-5">
                          <input
                            type="checkbox"
                            aria-label={`Select ${lead.businessName}`}
                            checked={selectedIds.includes(lead.id)}
                            onChange={() => toggleLead(lead.id)}
                            disabled={isBusy}
                            className="size-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                          />
                        </td>
                        <td className="max-w-[190px] px-3 py-3.5">
                          <button
                            type="button"
                            onClick={() => openProfile(lead)}
                            className="truncate text-left text-xs font-semibold text-slate-800 hover:text-blue-700"
                          >
                            {lead.businessName}
                          </button>
                        </td>
                        <td className="whitespace-nowrap px-3 py-3.5 text-xs text-slate-600">
                          {lead.industry}
                        </td>
                        <td className="max-w-[190px] truncate px-3 py-3.5 text-xs text-slate-600">
                          {lead.email || "—"}
                        </td>
                        <td className="whitespace-nowrap px-3 py-3.5 text-xs text-slate-600">
                          {lead.phone || "—"}
                        </td>
                        <td className="max-w-[170px] truncate px-3 py-3.5 text-xs text-slate-600">
                          {lead.website || "—"}
                        </td>
                        <td className="whitespace-nowrap px-3 py-3.5 text-xs text-slate-600">
                          {socialCount
                            ? `${socialCount} link${socialCount === 1 ? "" : "s"}`
                            : "—"}
                        </td>
                        <td className="px-3 py-3.5">
                          <EnrichmentStatus status={lead.enrichmentStatus} />
                        </td>
                        <td className="whitespace-nowrap px-3 py-3.5 text-xs text-slate-500">
                          {lead.lastUpdated || lead.dateAdded || "—"}
                        </td>
                        <td className="px-3 py-3.5">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openProfile(lead)}
                              className="h-8 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-2.5 text-[11px] font-medium text-slate-600 transition hover:bg-slate-50"
                            >
                              View
                            </button>
                            <button
                              type="button"
                              onClick={() => enrichOne(lead)}
                              disabled={isBusy}
                              className="inline-flex h-8 items-center gap-1 whitespace-nowrap rounded-lg bg-blue-600 px-2.5 text-[11px] font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {activeLeadId === lead.id ? (
                                <span className="size-3 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                              ) : (
                                <Sparkles size={12} />
                              )}
                              Enrich
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col gap-2 border-t border-slate-100 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
              <p className="text-[10px] text-slate-500">
                Showing {(currentPage - 1) * PAGE_SIZE + 1}–
                {Math.min(currentPage * PAGE_SIZE, filteredLeads.length)} of{" "}
                {filteredLeads.length} profiles
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPage((value) => Math.max(1, value - 1))}
                  disabled={currentPage === 1}
                  className="h-8 rounded-lg border border-slate-200 px-2.5 text-[11px] font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                >
                  Previous
                </button>
                <span className="text-[10px] text-slate-500">
                  Page {currentPage} of {pageCount}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setPage((value) => Math.min(pageCount, value + 1))
                  }
                  disabled={currentPage === pageCount}
                  className="h-8 rounded-lg border border-slate-200 px-2.5 text-[11px] font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </section>

      <p className="px-1 text-[10px] leading-4 text-slate-400">
        Enrichment is simulated using fictional sample values saved in this
        browser. No real external data is retrieved.
      </p>

      <EnrichmentDetailsModal
        lead={profileLead}
        result={
          profileResult?.leadId === profileLead?.id ? profileResult : null
        }
        isEnriching={activeLeadId === profileLeadId}
        onClose={() => {
          setProfileLeadId(null);
          setProfileResult(null);
        }}
        onEnrich={() => enrichOne(profileLead)}
      />
      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </section>
  );
}
