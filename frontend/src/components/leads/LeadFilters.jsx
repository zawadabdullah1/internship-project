import React from "react";
import { RotateCcw } from "lucide-react";
import { leadIndustries } from "../../data/leadOptions.js";

export const initialLeadFilters = {
  query: "",
  industry: "",
  location: "",
  status: "",
  minimumScore: "",
  maximumScore: "",
  sortBy: "dateAdded",
  sortDirection: "desc",
};

export default function LeadFilters({
  locations,
  filters,
  onChange,
  onReset,
  onAddLead,
  onExport,
}) {
  function update(name, value) {
    onChange({ ...filters, [name]: value });
  }

  const fieldClass =
    "h-9 min-w-0 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-700 outline-none transition focus:border-blue-300 focus:ring-4 focus:ring-blue-500/10";

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-6">
        <label className="relative sm:col-span-2 xl:col-span-2">
          <span className="sr-only">Search leads</span>
          <input
            type="search"
            value={filters.query}
            onChange={(event) => update("query", event.target.value)}
            placeholder="Search business, email, or phone..."
            aria-label="Search leads"
            className={`${fieldClass} w-full pl-3`}
          />
        </label>
        <label>
          <span className="sr-only">Filter by industry</span>
          <select
            value={filters.industry}
            onChange={(event) => update("industry", event.target.value)}
            aria-label="Filter by industry"
            className={`${fieldClass} w-full`}
          >
            <option value="">All industries</option>
            {leadIndustries.map((industry) => (
              <option key={industry} value={industry}>
                {industry}
              </option>
            ))}
            <option value="Restaurants">Restaurants</option>
          </select>
        </label>
        <label>
          <span className="sr-only">Filter by location</span>
          <select
            value={filters.location}
            onChange={(event) => update("location", event.target.value)}
            aria-label="Filter by location"
            className={`${fieldClass} w-full`}
          >
            <option value="">All locations</option>
            {locations.map((location) => (
              <option key={location} value={location}>
                {location}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="sr-only">Filter by lead status</span>
          <select
            value={filters.status}
            onChange={(event) => update("status", event.target.value)}
            aria-label="Filter by lead status"
            className={`${fieldClass} w-full`}
          >
            <option value="">All statuses</option>
            <option value="Qualified">Qualified</option>
            <option value="Unqualified">Unqualified</option>
            <option value="Pending">Pending</option>
          </select>
        </label>
        <label>
          <span className="sr-only">Sort leads</span>
          <select
            value={`${filters.sortBy}:${filters.sortDirection}`}
            onChange={(event) => {
              const [sortBy, sortDirection] = event.target.value.split(":");
              onChange({ ...filters, sortBy, sortDirection });
            }}
            aria-label="Sort leads"
            className={`${fieldClass} w-full`}
          >
            <option value="dateAdded:desc">Newest first</option>
            <option value="dateAdded:asc">Oldest first</option>
            <option value="businessName:asc">Name A–Z</option>
            <option value="businessName:desc">Name Z–A</option>
            <option value="leadScore:desc">Score: high to low</option>
            <option value="leadScore:asc">Score: low to high</option>
          </select>
        </label>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-1.5 text-[10px] font-medium text-slate-500">
            Lead score range
          </p>
          <div className="flex items-center gap-2">
            <label>
              <span className="sr-only">Minimum lead score</span>
              <input
                type="number"
                min="0"
                max="100"
                value={filters.minimumScore}
                onChange={(event) => update("minimumScore", event.target.value)}
                placeholder="Min"
                aria-label="Minimum lead score"
                className={`${fieldClass} w-[76px]`}
              />
            </label>
            <span className="text-xs text-slate-400">to</span>
            <label>
              <span className="sr-only">Maximum lead score</span>
              <input
                type="number"
                min="0"
                max="100"
                value={filters.maximumScore}
                onChange={(event) => update("maximumScore", event.target.value)}
                placeholder="Max"
                aria-label="Maximum lead score"
                className={`${fieldClass} w-[76px]`}
              />
            </label>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-600 transition hover:bg-slate-50"
          >
            <RotateCcw size={13} />
            Reset Filters
          </button>
          <button
            type="button"
            onClick={onExport}
            className="inline-flex h-9 items-center rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-600 transition hover:bg-slate-50"
          >
            Export CSV
          </button>
          <button
            type="button"
            onClick={onAddLead}
            className="inline-flex h-9 items-center justify-center rounded-lg bg-blue-600 px-3.5 text-xs font-semibold text-white transition hover:bg-blue-700"
          >
            Add New Lead
          </button>
        </div>
      </div>
    </div>
  );
}
