import React, { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Eye, Search } from "lucide-react";
import LeadScoreBadge from "./LeadScoreBadge.jsx";

const statusStyles = {
  Qualified: "bg-emerald-50 text-emerald-700 ring-emerald-600/15",
  Unqualified: "bg-slate-100 text-slate-600 ring-slate-500/15",
  Pending: "bg-amber-50 text-amber-700 ring-amber-600/15",
};

export default function SearchResultsTable({
  leads,
  selectedIds,
  onSelectionChange,
  onViewDetails,
}) {
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState("dateAdded");
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const filteredLeads = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const matching = leads.filter((lead) =>
      [
        lead.businessName,
        lead.industry,
        lead.email,
        lead.phone,
        lead.website,
        lead.location,
        lead.status,
      ]
        .join(" ")
        .toLowerCase()
        .includes(needle),
    );

    return [...matching].sort((a, b) => {
      if (sortBy === "leadScore") return b.leadScore - a.leadScore;
      if (sortBy === "businessName")
        return a.businessName.localeCompare(b.businessName);
      return b.dateAdded.localeCompare(a.dateAdded);
    });
  }, [leads, query, sortBy]);

  const pageCount = Math.max(1, Math.ceil(filteredLeads.length / pageSize));
  const pageLeads = filteredLeads.slice((page - 1) * pageSize, page * pageSize);
  const pageIds = pageLeads.map((lead) => lead.id);
  const allOnPageSelected =
    pageIds.length > 0 && pageIds.every((id) => selectedIds.includes(id));

  useEffect(() => {
    setPage(1);
  }, [query, leads.length]);

  function togglePageSelection() {
    if (allOnPageSelected) {
      onSelectionChange(selectedIds.filter((id) => !pageIds.includes(id)));
    } else {
      onSelectionChange([...new Set([...selectedIds, ...pageIds])]);
    }
  }

  function toggleLead(id) {
    onSelectionChange(
      selectedIds.includes(id)
        ? selectedIds.filter((selectedId) => selectedId !== id)
        : [...selectedIds, id],
    );
  }

  return (
    <section className="min-w-0 overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-sm shadow-slate-900/[0.02]">
      <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <p className="text-xs text-slate-500">
          {leads.length} matching sample {leads.length === 1 ? "lead" : "leads"}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <label className="relative min-w-0 flex-1 sm:w-52 sm:flex-none">
            <Search
              size={14}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              aria-label="Filter search results"
              placeholder="Filter results..."
              className="h-9 w-full rounded-lg border border-slate-200 pl-9 pr-3 text-xs outline-none focus:border-blue-300 focus:ring-4 focus:ring-blue-500/10"
            />
          </label>
          <label className="sr-only" htmlFor="results-sort">
            Sort search results
          </label>
          <select
            id="results-sort"
            value={sortBy}
            onChange={(event) => setSortBy(event.target.value)}
            className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-600 outline-none focus:border-blue-300"
          >
            <option value="dateAdded">Sort: Newest</option>
            <option value="leadScore">Sort: Score</option>
            <option value="businessName">Sort: Name</option>
          </select>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[1060px] border-collapse text-left">
          <thead>
            <tr className="border-y border-slate-100 bg-slate-50/70">
              <th scope="col" className="w-10 px-4 py-3 pl-5">
                <input
                  type="checkbox"
                  aria-label="Select all leads on this page"
                  checked={allOnPageSelected}
                  onChange={togglePageSelection}
                  className="size-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
              </th>
              {[
                "Business Name",
                "Industry",
                "Email",
                "Phone",
                "Website",
                "Location",
                "Lead Score",
                "Status",
                "Actions",
              ].map((heading) => (
                <th
                  key={heading}
                  scope="col"
                  className="whitespace-nowrap px-3 py-3 text-[10px] font-semibold uppercase tracking-wide text-slate-400 last:pr-5"
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {pageLeads.map((lead) => (
              <tr
                key={lead.id}
                className="transition-colors hover:bg-slate-50/70"
              >
                <td className="px-4 py-3.5 pl-5">
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(lead.id)}
                    onChange={() => toggleLead(lead.id)}
                    aria-label={`Select ${lead.businessName}`}
                    className="size-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                </td>
                <td className="whitespace-nowrap px-3 py-3.5">
                  <span className="block text-xs font-semibold text-slate-800">
                    {lead.businessName}
                  </span>
                  <span className="mt-1 block text-[10px] text-slate-400">
                    {lead.id}
                  </span>
                </td>
                <td className="whitespace-nowrap px-3 py-3.5 text-xs text-slate-600">
                  {lead.industry}
                </td>
                <td className="whitespace-nowrap px-3 py-3.5 text-xs text-slate-500">
                  {lead.email || "—"}
                </td>
                <td className="whitespace-nowrap px-3 py-3.5 text-xs text-slate-500">
                  {lead.phone || "—"}
                </td>
                <td className="whitespace-nowrap px-3 py-3.5 text-xs text-slate-500">
                  {lead.website || "—"}
                </td>
                <td className="whitespace-nowrap px-3 py-3.5 text-xs text-slate-600">
                  {lead.location}
                </td>
                <td className="whitespace-nowrap px-3 py-3.5">
                  <LeadScoreBadge score={lead.leadScore} />
                </td>
                <td className="whitespace-nowrap px-3 py-3.5">
                  <span
                    className={`inline-flex rounded-full px-2 py-1 text-[10px] font-medium ring-1 ring-inset ${
                      statusStyles[lead.status] ?? statusStyles.Pending
                    }`}
                  >
                    {lead.status}
                  </span>
                </td>
                <td className="whitespace-nowrap px-3 py-3.5 pr-5">
                  <button
                    type="button"
                    onClick={() => onViewDetails(lead)}
                    aria-label={`View details for ${lead.businessName}`}
                    className="rounded-md p-1.5 text-slate-400 transition hover:bg-blue-50 hover:text-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                  >
                    <Eye size={16} />
                  </button>
                </td>
              </tr>
            ))}
            {pageLeads.length === 0 && (
              <tr>
                <td
                  colSpan={10}
                  className="px-5 py-12 text-center text-sm text-slate-500"
                >
                  No leads match the current search and filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-3 sm:px-6">
        <p className="text-[11px] text-slate-500">
          {filteredLeads.length
            ? `Showing ${(page - 1) * pageSize + 1}–${Math.min(
                page * pageSize,
                filteredLeads.length,
              )} of ${filteredLeads.length}`
            : "No results"}
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((current) => Math.max(1, current - 1))}
            aria-label="Previous results page"
            className="rounded-md border border-slate-200 p-1.5 text-slate-500 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft size={15} />
          </button>
          <span className="text-[11px] text-slate-500">
            Page {Math.min(page, pageCount)} of {pageCount}
          </span>
          <button
            type="button"
            disabled={page >= pageCount}
            onClick={() => setPage((current) => Math.min(pageCount, current + 1))}
            aria-label="Next results page"
            className="rounded-md border border-slate-200 p-1.5 text-slate-500 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronRight size={15} />
          </button>
        </div>
      </div>
      <p className="px-5 pb-3 text-[10px] text-slate-400 sm:px-6">
        Fictional records · illustrative mock data only
      </p>
    </section>
  );
}
