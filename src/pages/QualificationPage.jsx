import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  ChevronDown,
  CircleHelp,
  Search,
  Target,
  Users,
  X,
} from "lucide-react";
import QualificationDetailsModal from "../components/leads/QualificationDetailsModal.jsx";
import useLeads from "../hooks/useLeads.js";
import {
  calculateLeadQualification,
  getQualificationCategory,
} from "../services/leadQualificationService.js";
import { updateLeadQualifications } from "../services/leadStore.js";

const PAGE_SIZE = 10;

const categoryStyles = {
  "High Potential": "bg-emerald-50 text-emerald-700 ring-emerald-600/15",
  "Medium Potential": "bg-amber-50 text-amber-700 ring-amber-600/15",
  "Low Potential": "bg-rose-50 text-rose-700 ring-rose-600/15",
};

function ScoreBar({ score }) {
  const color =
    score >= 80 ? "bg-emerald-500" : score >= 50 ? "bg-amber-400" : "bg-rose-400";
  return (
    <span className="inline-flex min-w-[92px] items-center gap-2">
      <span className="w-7 text-xs font-semibold tabular-nums text-slate-700">
        {score}
      </span>
      <span className="h-1.5 w-12 overflow-hidden rounded-full bg-slate-100">
        <span
          className={`block h-full rounded-full transition-all ${color}`}
          style={{ width: `${score}%` }}
        />
      </span>
    </span>
  );
}

function CategoryBadge({ category }) {
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-2 py-1 text-[10px] font-medium ring-1 ring-inset ${categoryStyles[category]}`}
    >
      {category}
    </span>
  );
}

function StatCard({ label, value, note, icon: Icon, tone }) {
  const tones = {
    blue: "bg-blue-50 text-blue-600",
    emerald: "bg-emerald-50 text-emerald-600",
    amber: "bg-amber-50 text-amber-600",
    rose: "bg-rose-50 text-rose-600",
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

export default function QualificationPage() {
  const leads = useLeads();
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [industryFilter, setIndustryFilter] = useState("");
  const [sortDirection, setSortDirection] = useState("desc");
  const [selectedIds, setSelectedIds] = useState([]);
  const [page, setPage] = useState(1);
  const [profileLeadId, setProfileLeadId] = useState(null);
  const [activeLeadId, setActiveLeadId] = useState(null);
  const [progress, setProgress] = useState(null);
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  const qualifiedLeads = useMemo(
    () =>
      leads.map((lead) => ({
        ...lead,
        qualification: calculateLeadQualification(lead),
      })),
    [leads],
  );
  const stats = useMemo(
    () =>
      qualifiedLeads.reduce(
        (counts, lead) => {
          const category = getQualificationCategory(lead.qualification.score);
          if (category === "High Potential") counts.high += 1;
          else if (category === "Medium Potential") counts.medium += 1;
          else counts.low += 1;
          return counts;
        },
        { high: 0, medium: 0, low: 0 },
      ),
    [qualifiedLeads],
  );
  const industries = useMemo(
    () =>
      [...new Set(leads.map((lead) => lead.industry).filter(Boolean))].sort(),
    [leads],
  );
  const filteredLeads = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return qualifiedLeads
      .filter((lead) => {
        const category = lead.qualification.category;
        const matchesQuery =
          !needle ||
          [
            lead.businessName,
            lead.industry,
            lead.location,
            lead.email,
            lead.website,
          ]
            .join(" ")
            .toLowerCase()
            .includes(needle);
        return (
          matchesQuery &&
          (categoryFilter === "all" || category === categoryFilter) &&
          (!industryFilter || lead.industry === industryFilter)
        );
      })
      .sort(
        (left, right) =>
          (left.qualification.score - right.qualification.score) *
          (sortDirection === "asc" ? 1 : -1),
      );
  }, [qualifiedLeads, query, categoryFilter, industryFilter, sortDirection]);

  const pageCount = Math.max(1, Math.ceil(filteredLeads.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const pageLeads = filteredLeads.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );
  const pageIds = pageLeads.map((lead) => lead.id);
  const allVisibleSelected =
    pageIds.length > 0 && pageIds.every((id) => selectedIds.includes(id));
  const selectedLeads = qualifiedLeads.filter((lead) =>
    selectedIds.includes(lead.id),
  );
  const profileLead =
    qualifiedLeads.find((lead) => lead.id === profileLeadId) || null;
  const isBusy = Boolean(activeLeadId);

  useEffect(
    () => setPage(1),
    [query, categoryFilter, industryFilter, sortDirection],
  );

  function showToast(message, type = "success") {
    window.clearTimeout(toastTimer.current);
    setToast({ message, type });
    toastTimer.current = window.setTimeout(() => setToast(null), 4200);
  }

  function saveQualifications(items) {
    const updated = updateLeadQualifications(
      items.map((item) => ({
        id: item.id,
        leadScore: item.qualification.score,
        status: item.qualification.status,
      })),
    );
    if (updated !== items.length) {
      throw new Error(
        "Some leads could not be updated. Refresh the page and try again.",
      );
    }
    return updated;
  }

  async function requalifyOne(lead) {
    if (isBusy || !lead) return;
    setActiveLeadId(lead.id);
    setProgress({ current: 0, total: 1, businessName: lead.businessName });
    try {
      await new Promise((resolve) => window.setTimeout(resolve, 450));
      const qualification = calculateLeadQualification(lead);
      saveQualifications([{ ...lead, qualification }]);
      showToast(
        `${lead.businessName} requalified: ${qualification.score}/100 · ${qualification.category}.`,
      );
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : "Unable to requalify this lead.",
        "error",
      );
    } finally {
      setActiveLeadId(null);
      setProgress(null);
    }
  }

  async function requalifySelected(items = selectedLeads) {
    if (isBusy || items.length === 0) return;
    setActiveLeadId("bulk");
    setProgress({ current: 0, total: items.length, businessName: "" });
    try {
      for (let index = 0; index < items.length; index += 1) {
        const lead = items[index];
        setProgress({
          current: index,
          total: items.length,
          businessName: lead.businessName,
        });
        await new Promise((resolve) => window.setTimeout(resolve, 350));
      }
      const updated = saveQualifications(items);
      setSelectedIds([]);
      setProfileLeadId(null);
      showToast(
        `${updated} lead${updated === 1 ? "" : "s"} requalified and saved.`,
      );
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : "Unable to qualify selected leads.",
        "error",
      );
    } finally {
      setActiveLeadId(null);
      setProgress(null);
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
      ids.includes(id)
        ? ids.filter((selectedId) => selectedId !== id)
        : [...ids, id],
    );
  }

  return (
    <section className="space-y-5" aria-labelledby="qualification-heading">
      <div>
        <p className="text-xs font-medium text-slate-500">
          LeadFlow <span className="mx-1.5 text-slate-300">/</span> Prioritization
        </p>
        <h2
          id="qualification-heading"
          className="mt-2 text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl"
        >
          Lead Qualification
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Score and prioritize saved business leads using transparent demo criteria.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Leads"
          value={qualifiedLeads.length}
          note="In the shared lead workspace"
          icon={Users}
          tone="blue"
        />
        <StatCard
          label="High-Potential Leads"
          value={stats.high}
          note="Scores from 80 to 100"
          icon={Target}
          tone="emerald"
        />
        <StatCard
          label="Medium-Potential Leads"
          value={stats.medium}
          note="Scores from 50 to 79"
          icon={CircleHelp}
          tone="amber"
        />
        <StatCard
          label="Low-Potential Leads"
          value={stats.low}
          note="Scores from 0 to 49"
          icon={ChevronDown}
          tone="rose"
        />
      </div>

      {progress && (
        <section
          aria-label="Qualification progress"
          aria-live="polite"
          className="rounded-xl border border-blue-200 bg-blue-50/70 p-4"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2 text-xs font-semibold text-blue-900">
              <span className="size-3 shrink-0 animate-spin rounded-full border-2 border-blue-300 border-t-blue-700" />
              <span className="truncate">
                {progress.total > 1
                  ? `Qualifying ${Math.min(progress.current + 1, progress.total)} of ${progress.total}: ${progress.businessName || "Preparing leads"}`
                  : `Recalculating ${progress.businessName}`}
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
        </section>
      )}

      <section className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-sm shadow-slate-900/[0.02]">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:px-5 sm:py-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Qualification results
              </h3>
              <p className="mt-1 text-[10px] text-slate-400">
                {filteredLeads.length} of {leads.length} shared leads
              </p>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-4">
              <label className="relative min-w-0 sm:col-span-2 xl:col-span-1">
                <span className="sr-only">Search qualification leads</span>
                <Search
                  size={14}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="search"
                  aria-label="Search qualification leads"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search leads..."
                  className="h-9 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-xs text-slate-700 outline-none transition focus:border-blue-300 focus:ring-4 focus:ring-blue-500/10"
                />
              </label>
              <label>
                <span className="sr-only">Filter by potential</span>
                <select
                  aria-label="Filter by potential"
                  value={categoryFilter}
                  onChange={(event) => setCategoryFilter(event.target.value)}
                  className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-700 outline-none focus:border-blue-300 focus:ring-4 focus:ring-blue-500/10"
                >
                  <option value="all">All potential</option>
                  <option value="High Potential">High potential</option>
                  <option value="Medium Potential">Medium potential</option>
                  <option value="Low Potential">Low potential</option>
                </select>
              </label>
              <label>
                <span className="sr-only">Filter by industry</span>
                <select
                  aria-label="Filter by industry"
                  value={industryFilter}
                  onChange={(event) => setIndustryFilter(event.target.value)}
                  className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-700 outline-none focus:border-blue-300 focus:ring-4 focus:ring-blue-500/10"
                >
                  <option value="">All industries</option>
                  {industries.map((industry) => (
                    <option key={industry} value={industry}>
                      {industry}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>
          <div className="flex flex-col gap-2 border-t border-slate-100 pt-3 sm:flex-row sm:items-center sm:justify-between">
            <label className="flex items-center gap-2 text-[10px] font-medium text-slate-500">
              Sort by score
              <select
                aria-label="Sort by lead score"
                value={sortDirection}
                onChange={(event) => setSortDirection(event.target.value)}
                className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-[11px] text-slate-700 outline-none focus:border-blue-300"
              >
                <option value="desc">Highest first</option>
                <option value="asc">Lowest first</option>
              </select>
            </label>
            <button
              type="button"
              onClick={() => requalifySelected(qualifiedLeads)}
              disabled={isBusy || leads.length === 0}
              className="inline-flex h-8 items-center justify-center gap-1.5 self-start rounded-lg border border-slate-200 bg-white px-3 text-[11px] font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-50 sm:self-auto"
            >
              <Target size={13} />
              Recalculate All
            </button>
          </div>
        </div>

        {selectedIds.length > 0 && (
          <div className="flex flex-col gap-2 border-b border-blue-100 bg-blue-50/70 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <p className="text-xs font-medium text-blue-900">
              {selectedIds.length} lead{selectedIds.length === 1 ? "" : "s"} selected
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => requalifySelected()}
                disabled={isBusy}
                className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-3 text-[11px] font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
              >
                <Target size={13} />
                Qualify Selected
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
              No leads found
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Try a different search or qualification filter.
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[980px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70">
                    <th scope="col" className="w-10 px-4 py-3 pl-5">
                      <input
                        type="checkbox"
                        aria-label="Select all visible leads"
                        checked={allVisibleSelected}
                        onChange={toggleVisible}
                        disabled={isBusy}
                        className="size-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                      />
                    </th>
                    {[
                      "Business Name",
                      "Industry",
                      "Location",
                      "Email",
                      "Website",
                      "Lead Score",
                      "Qualification Category",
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
                    const category = lead.qualification.category;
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
                        <td className="max-w-[200px] px-3 py-3.5">
                          <button
                            type="button"
                            onClick={() => setProfileLeadId(lead.id)}
                            className="truncate text-left text-xs font-semibold text-slate-800 hover:text-blue-700"
                          >
                            {lead.businessName}
                          </button>
                        </td>
                        <td className="whitespace-nowrap px-3 py-3.5 text-xs text-slate-600">
                          {lead.industry}
                        </td>
                        <td className="whitespace-nowrap px-3 py-3.5 text-xs text-slate-600">
                          {lead.location || "—"}
                        </td>
                        <td className="max-w-[190px] truncate px-3 py-3.5 text-xs text-slate-600">
                          {lead.email || "—"}
                        </td>
                        <td className="max-w-[170px] truncate px-3 py-3.5 text-xs text-slate-600">
                          {lead.website || "—"}
                        </td>
                        <td className="px-3 py-3.5">
                          <ScoreBar score={lead.qualification.score} />
                        </td>
                        <td className="px-3 py-3.5">
                          <CategoryBadge category={category} />
                        </td>
                        <td className="px-3 py-3.5">
                          <button
                            type="button"
                            onClick={() => requalifyOne(lead)}
                            disabled={isBusy}
                            className="inline-flex h-8 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-blue-600 px-2.5 text-[11px] font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {activeLeadId === lead.id ? (
                              <span className="size-3 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                            ) : (
                              <Target size={12} />
                            )}
                            Requalify
                          </button>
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
                {filteredLeads.length} leads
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
        Scores and categories are illustrative frontend calculations, not a
        guarantee of business value. Requalification updates the shared score
        and status in this browser.
      </p>

      <QualificationDetailsModal
        lead={profileLead}
        qualification={profileLead?.qualification || null}
        isQualifying={activeLeadId === profileLeadId}
        onClose={() => setProfileLeadId(null)}
        onRequalify={() => requalifyOne(profileLead)}
      />
      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </section>
  );
}
