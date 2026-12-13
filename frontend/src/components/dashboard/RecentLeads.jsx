import React, { useEffect, useMemo, useState } from "react";
import { Eye, Search, X } from "lucide-react";
import { Link } from "react-router-dom";

const statusStyles = {
  Qualified: "bg-emerald-50 text-emerald-700 ring-emerald-600/15",
  Enriched: "bg-blue-50 text-blue-700 ring-blue-600/15",
  New: "bg-violet-50 text-violet-700 ring-violet-600/15",
  Review: "bg-amber-50 text-amber-700 ring-amber-600/15",
  Pending: "bg-amber-50 text-amber-700 ring-amber-600/15",
  Unqualified: "bg-rose-50 text-rose-700 ring-rose-600/15",
};

function LeadDetailsDialog({ lead, isAdmin = false, onClose }) {
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape") onClose();
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  if (!lead) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/45 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="lead-details-title"
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-xl shadow-slate-950/20 sm:p-6"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-400">{lead.id}</p>
            <h3
              id="lead-details-title"
              className="mt-1 text-lg font-semibold text-slate-900"
            >
              {lead.businessName}
            </h3>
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
        <dl className="mt-5 grid grid-cols-1 gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2">
          {[
            ["Industry", lead.industry],
            ["Location", lead.location],
            ["Email", lead.email],
            ["Lead score", `${lead.leadScore} / 100`],
            ["Status", lead.status],
            ["Date added", lead.dateAdded],
            ...(isAdmin
              ? [["Account owner", lead.ownerName || "Unassigned"]]
              : []),
          ].map(([label, value]) => (
            <div key={label} className="min-w-0">
              <dt className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
                {label}
              </dt>
              <dd className="mt-1 break-words text-sm text-slate-700">
                {value}
              </dd>
            </div>
          ))}
        </dl>
        <p className="mt-5 border-t border-slate-100 pt-4 text-[11px] text-slate-400">
          {isAdmin
            ? "Visible in administrator overview."
            : "Saved in your private workspace."}
        </p>
      </section>
    </div>
  );
}

export default function RecentLeads({ leads, isAdmin = false }) {
  const [query, setQuery] = useState("");
  const [selectedLead, setSelectedLead] = useState(null);
  const filteredLeads = useMemo(() => {
    const searchTerm = query.trim().toLowerCase();
    return leads.filter((lead) =>
      [
        lead.businessName,
        lead.industry,
        lead.location,
        lead.email,
        lead.status,
        lead.leadScore,
        lead.id,
      ]
        .join(" ")
        .toLowerCase()
        .includes(searchTerm),
    );
  }, [leads, query]);
  const recentLeads = [...filteredLeads]
    .sort((left, right) =>
      String(right.lastUpdated ?? right.dateAdded).localeCompare(
        String(left.lastUpdated ?? left.dateAdded),
      ),
    )
    .slice(0, 8);

  return (
    <>
      <section className="min-w-0 overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-sm shadow-slate-900/[0.02]">
        <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div>
            <h2 className="text-[15px] font-semibold tracking-tight text-slate-900">
              Recent Leads
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {isAdmin
                ? "A quick look at the latest prospects across all accounts"
                : "A quick look at the latest prospects in your workspace"}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <label className="relative min-w-0 flex-1 sm:w-52 sm:flex-none">
              <Search
                size={15}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                aria-label="Search recent leads"
                placeholder="Search leads..."
                className="h-9 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-xs text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-300 focus:ring-4 focus:ring-blue-500/10"
              />
            </label>
            <Link
              to="/all-leads"
              className="inline-flex h-9 shrink-0 items-center rounded-lg border border-slate-200 px-3 text-xs font-medium text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
            >
              View All
            </Link>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[970px] border-collapse text-left">
            <thead>
              <tr className="border-y border-slate-100 bg-slate-50/70">
                {[
                  "Business Name",
                  "Industry",
                  "Location",
                  "Email",
                  "Lead Score",
                  "Status",
                  "Date Added",
                  "Actions",
                ].map((heading) => (
                  <th
                    key={heading}
                    scope="col"
                    className="whitespace-nowrap px-4 py-3 text-[10px] font-semibold uppercase tracking-wide text-slate-400 first:pl-6 last:pr-6"
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentLeads.map((lead) => (
                <tr
                  key={lead.id}
                  className="transition-colors hover:bg-slate-50/70"
                >
                  <td className="whitespace-nowrap py-3.5 pl-6 pr-4">
                    <span className="block text-xs font-semibold text-slate-800">
                      {lead.businessName}
                    </span>
                    <span className="mt-1 block text-[10px] text-slate-400">
                      {lead.id}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-600">
                    {lead.industry}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-600">
                    {lead.location}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-500">
                    {lead.email}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5">
                    <div className="flex items-center gap-2">
                      <span className="w-6 text-xs font-semibold tabular-nums text-slate-700">
                        {lead.leadScore}
                      </span>
                      <span className="h-1.5 w-12 overflow-hidden rounded-full bg-slate-100">
                        <span
                          className={`block h-full rounded-full ${
                            lead.leadScore >= 80
                              ? "bg-emerald-500"
                              : lead.leadScore >= 50
                                ? "bg-amber-400"
                                : "bg-slate-400"
                          }`}
                          style={{ width: `${lead.leadScore}%` }}
                        />
                      </span>
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5">
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-1 text-[10px] font-medium ring-1 ring-inset ${
                        statusStyles[lead.status] ??
                        "bg-slate-50 text-slate-600 ring-slate-500/15"
                      }`}
                    >
                      {lead.status}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-500">
                    {lead.dateAdded}
                  </td>
                  <td className="whitespace-nowrap py-3.5 pl-4 pr-6">
                    <button
                      type="button"
                      onClick={() => setSelectedLead(lead)}
                      aria-label={`View details for ${lead.businessName}`}
                      title={`View details for ${lead.businessName}`}
                      className="rounded-md p-1.5 text-slate-400 transition hover:bg-blue-50 hover:text-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                    >
                      <Eye size={16} />
                    </button>
                  </td>
                </tr>
              ))}
              {recentLeads.length === 0 && (
                <tr>
                  <td
                    colSpan={8}
                    className="px-6 py-10 text-center text-sm text-slate-500"
                  >
                    {query
                      ? `No leads match “${query}”. Try another search.`
                      : "No leads saved yet."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 px-5 py-3 sm:px-6">
          <p className="text-[11px] text-slate-400">
            Showing {recentLeads.length} of {leads.length} saved leads
          </p>
          <p className="text-[11px] text-slate-400">
            {isAdmin ? "All accounts" : "Private to your account"}
          </p>
        </div>
      </section>

      <LeadDetailsDialog
        lead={selectedLead}
        isAdmin={isAdmin}
        onClose={() => setSelectedLead(null)}
      />
    </>
  );
}
