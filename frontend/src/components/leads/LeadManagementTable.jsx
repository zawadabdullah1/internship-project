import React, { useEffect, useMemo, useState } from "react";
import { ArrowDown, ArrowUp, Eye, MoreHorizontal, Trash2 } from "lucide-react";
import LeadScoreBadge from "./LeadScoreBadge.jsx";
import LeadStatusBadge from "./LeadStatusBadge.jsx";

const columns = [
  ["businessName", "Business Name"],
  ["industry", "Industry"],
  ["email", "Email"],
  ["phone", "Phone"],
  ["website", "Website"],
  ["location", "Location"],
  ["leadScore", "Lead Score"],
  ["status", "Status"],
  ["dateAdded", "Date Added"],
];

export default function LeadManagementTable({
  leads,
  filters,
  onFiltersChange,
  selectedIds,
  onSelectionChange,
  onView,
  onDelete,
  isAdmin = false,
}) {
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const filteredLeads = useMemo(() => {
    const needle = filters.query.trim().toLowerCase();
    const minimumScore =
      filters.minimumScore === "" ? 0 : Number(filters.minimumScore);
    const maximumScore =
      filters.maximumScore === "" ? 100 : Number(filters.maximumScore);
    return leads
      .filter((lead) => {
        const matchesQuery =
          !needle ||
          [
            lead.businessName,
            lead.email,
            lead.phone,
            lead.website,
            lead.industry,
            lead.location,
          ]
            .join(" ")
            .toLowerCase()
            .includes(needle);
        return (
          matchesQuery &&
          (!filters.industry || lead.industry === filters.industry) &&
          (!filters.location || lead.location === filters.location) &&
          (!filters.status || lead.status === filters.status) &&
          lead.leadScore >= minimumScore &&
          lead.leadScore <= maximumScore
        );
      })
      .sort((a, b) => {
        const { sortBy, sortDirection } = filters;
        const direction = sortDirection === "asc" ? 1 : -1;
        const left = a[sortBy] ?? "";
        const right = b[sortBy] ?? "";
        const comparison =
          sortBy === "leadScore"
            ? Number(left) - Number(right)
            : String(left).localeCompare(String(right));
        return comparison * direction;
      });
  }, [filters, leads]);

  const pageCount = Math.max(1, Math.ceil(filteredLeads.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const pageLeads = filteredLeads.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );
  const pageIds = pageLeads.map((lead) => lead.id);
  const allVisibleSelected =
    pageIds.length > 0 && pageIds.every((id) => selectedIds.includes(id));

  useEffect(() => setPage(1), [filters]);

  function toggleVisible() {
    onSelectionChange(
      allVisibleSelected
        ? selectedIds.filter((id) => !pageIds.includes(id))
        : [...new Set([...selectedIds, ...pageIds])],
    );
  }

  function toggleOne(id) {
    onSelectionChange(
      selectedIds.includes(id)
        ? selectedIds.filter((selectedId) => selectedId !== id)
        : [...selectedIds, id],
    );
  }

  function toggleSort(key) {
    const direction =
      filters.sortBy === key && filters.sortDirection === "asc"
        ? "desc"
        : "asc";
    onFiltersChange({ ...filters, sortBy: key, sortDirection: direction });
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-sm shadow-slate-900/[0.02]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-3.5 sm:px-6">
        <p className="text-xs font-medium text-slate-600">
          Showing {filteredLeads.length} of {leads.length} leads
        </p>
        <p className="text-[10px] text-slate-400">
          Select rows for bulk actions
        </p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1250px] border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/70">
              <th scope="col" className="w-10 px-4 py-3 pl-5">
                <input
                  type="checkbox"
                  aria-label="Select all visible leads"
                  checked={allVisibleSelected}
                  onChange={toggleVisible}
                  className="size-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
              </th>
              {(isAdmin ? [...columns, ["ownerName", "Account Owner"]] : columns).map(([key, title]) => (
                <th
                  key={key}
                  scope="col"
                  className="whitespace-nowrap px-3 py-3 text-[10px] font-semibold uppercase tracking-wide text-slate-400"
                >
                  <button
                    type="button"
                    onClick={() => toggleSort(key)}
                    className="inline-flex items-center gap-1 transition hover:text-slate-700"
                  >
                    {title}
                    {filters.sortBy === key &&
                      (filters.sortDirection === "asc" ? (
                        <ArrowUp size={11} />
                      ) : (
                        <ArrowDown size={11} />
                      ))}
                  </button>
                </th>
              ))}
              <th
                scope="col"
                className="whitespace-nowrap px-3 py-3 pr-5 text-[10px] font-semibold uppercase tracking-wide text-slate-400"
              >
                Actions
              </th>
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
                    onChange={() => toggleOne(lead.id)}
                    aria-label={`Select ${lead.businessName}`}
                    className="size-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                </td>
                <td className="whitespace-nowrap px-3 py-3.5">
                  <button
                    type="button"
                    onClick={() => onView(lead)}
                    className="text-left text-xs font-semibold text-slate-800 underline-offset-2 hover:text-blue-700 hover:underline"
                  >
                    {lead.businessName}
                  </button>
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
                <td className="max-w-40 truncate px-3 py-3.5 text-xs text-slate-500">
                  {lead.website || "—"}
                </td>
                <td className="whitespace-nowrap px-3 py-3.5 text-xs text-slate-600">
                  {lead.location || "—"}
                </td>
                <td className="whitespace-nowrap px-3 py-3.5">
                  <LeadScoreBadge score={lead.leadScore} />
                </td>
                <td className="whitespace-nowrap px-3 py-3.5">
                  <LeadStatusBadge status={lead.status} />
                </td>
                <td className="whitespace-nowrap px-3 py-3.5 text-xs text-slate-500">
                  {lead.dateAdded || "—"}
                </td>
                {isAdmin && (
                  <td className="whitespace-nowrap px-3 py-3.5 text-xs text-slate-600">
                    <span className="block font-medium">
                      {lead.ownerName || "Unassigned"}
                    </span>
                    {lead.ownerEmail && (
                      <span className="mt-1 block text-[10px] text-slate-400">
                        {lead.ownerEmail}
                      </span>
                    )}
                  </td>
                )}
                <td className="whitespace-nowrap px-3 py-3.5 pr-5">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onView(lead)}
                      title={`View details for ${lead.businessName}`}
                      aria-label={`View details for ${lead.businessName}`}
                      className="rounded-md p-1.5 text-slate-400 transition hover:bg-blue-50 hover:text-blue-700"
                    >
                      <Eye size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(lead)}
                      title={`Delete ${lead.businessName}`}
                      aria-label={`Delete ${lead.businessName}`}
                      className="rounded-md p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onView(lead)}
                      title={`More details for ${lead.businessName}`}
                      aria-label={`More details for ${lead.businessName}`}
                      className="rounded-md p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                    >
                      <MoreHorizontal size={15} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {pageLeads.length === 0 && (
              <tr>
                <td colSpan={columns.length + (isAdmin ? 3 : 2)} className="px-6 py-14 text-center">
                  <p className="text-sm font-medium text-slate-700">
                    No leads found
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Try changing your search or filters.
                  </p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-3 sm:px-6">
        <p className="text-[11px] text-slate-500">
          {filteredLeads.length
            ? `Page ${currentPage} of ${pageCount}`
            : "No results"}
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={currentPage === 1}
            onClick={() => setPage((value) => Math.max(1, value - 1))}
            className="h-8 rounded-md border border-slate-200 px-2.5 text-[11px] text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Previous
          </button>
          <button
            type="button"
            disabled={currentPage === pageCount || filteredLeads.length === 0}
            onClick={() =>
              setPage((value) => Math.min(pageCount, value + 1))
            }
            className="h-8 rounded-md border border-slate-200 px-2.5 text-[11px] text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
