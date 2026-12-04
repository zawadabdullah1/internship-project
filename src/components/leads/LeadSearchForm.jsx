import React, { useEffect, useRef, useState } from "react";
import {
  Check,
  ChevronDown,
  LoaderCircle,
  MapPin,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import {
  leadIndustries,
  leadLocations,
  leadSources,
  maximumLeadOptions,
} from "../../data/leadOptions.js";

const additionalFilters = [
  ["hasEmail", "Has Business Email"],
  ["hasPhone", "Has Phone Number"],
  ["hasWebsite", "Has Website"],
  ["hasSocialMedia", "Has Social Media Presence"],
];

export const initialSearchCriteria = {
  industry: "",
  location: "",
  keyword: "",
  source: leadSources[0],
  maximumLeads: 25,
  hasEmail: false,
  hasPhone: false,
  hasWebsite: false,
  hasSocialMedia: false,
};

function IndustryPicker({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const wrapperRef = useRef(null);
  const visibleIndustries = leadIndustries.filter((industry) =>
    industry.toLowerCase().includes(query.trim().toLowerCase()),
  );

  useEffect(() => {
    function closeOutside(event) {
      if (!wrapperRef.current?.contains(event.target)) setOpen(false);
    }

    document.addEventListener("mousedown", closeOutside);
    return () => document.removeEventListener("mousedown", closeOutside);
  }, []);

  return (
    <div className="relative" ref={wrapperRef}>
      <label
        htmlFor="industry-search"
        className="mb-1.5 block text-xs font-medium text-slate-700"
      >
        Industry
      </label>
      <div className="relative">
        <input
          id="industry-search"
          value={open ? query : value}
          onChange={(event) => {
            setQuery(event.target.value);
            onChange("");
            setOpen(true);
          }}
          onFocus={() => {
            setQuery("");
            setOpen(true);
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape") setOpen(false);
            if (event.key === "Enter" && visibleIndustries[0]) {
              event.preventDefault();
              onChange(visibleIndustries[0]);
              setQuery("");
              setOpen(false);
            }
          }}
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls="industry-options"
          placeholder="Search or choose an industry"
          className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 pr-9 text-xs text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-300 focus:ring-4 focus:ring-blue-500/10"
        />
        <ChevronDown
          size={15}
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
        />
      </div>
      {open && (
        <div
          id="industry-options"
          role="listbox"
          className="absolute left-0 right-0 top-[66px] z-40 max-h-56 overflow-y-auto rounded-lg border border-slate-200 bg-white p-1 shadow-lg shadow-slate-900/10"
        >
          <button
            type="button"
            role="option"
            aria-selected={!value}
            onClick={() => {
              onChange("");
              setQuery("");
              setOpen(false);
            }}
            className="flex w-full items-center justify-between rounded-md px-2.5 py-2 text-left text-xs text-slate-500 hover:bg-slate-50"
          >
            Any industry
            {!value && <Check size={14} className="text-blue-600" />}
          </button>
          {visibleIndustries.map((industry) => (
            <button
              key={industry}
              type="button"
              role="option"
              aria-selected={value === industry}
              onClick={() => {
                onChange(industry);
                setQuery("");
                setOpen(false);
              }}
              className="flex w-full items-center justify-between rounded-md px-2.5 py-2 text-left text-xs text-slate-700 hover:bg-blue-50 hover:text-blue-700"
            >
              {industry}
              {value === industry && (
                <Check size={14} className="text-blue-600" />
              )}
            </button>
          ))}
          {visibleIndustries.length === 0 && (
            <p className="px-2.5 py-3 text-xs text-slate-500">
              No industry matches your search.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export default function LeadSearchForm({
  criteria,
  onChange,
  onSubmit,
  isSearching,
}) {
  const [error, setError] = useState("");

  function updateField(name, value) {
    setError("");
    onChange({ ...criteria, [name]: value });
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (
      !criteria.industry &&
      !criteria.location.trim() &&
      !criteria.keyword.trim()
    ) {
      setError("Choose an industry or enter a location or keyword to search.");
      return;
    }
    setError("");
    onSubmit();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-900/[0.02] sm:p-6"
    >
      <div className="mb-5 flex items-start gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
          <SlidersHorizontal size={17} />
        </span>
        <div>
          <h2 className="text-sm font-semibold text-slate-900">
            Set your search criteria
          </h2>
          <p className="mt-1 text-xs leading-5 text-slate-500">
            Search runs on illustrative sample records only. No websites are
            scraped or contacted.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <IndustryPicker
          value={criteria.industry}
          onChange={(industry) => updateField("industry", industry)}
        />
        <div>
          <label
            htmlFor="lead-location"
            className="mb-1.5 block text-xs font-medium text-slate-700"
          >
            Location
          </label>
          <div className="relative">
            <MapPin
              size={15}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              id="lead-location"
              list="lead-location-options"
              value={criteria.location}
              onChange={(event) => updateField("location", event.target.value)}
              placeholder="e.g. Dhaka, Bangladesh"
              className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-xs text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-300 focus:ring-4 focus:ring-blue-500/10"
            />
            <datalist id="lead-location-options">
              {leadLocations.map((location) => (
                <option key={location} value={location} />
              ))}
            </datalist>
          </div>
        </div>
        <div>
          <label
            htmlFor="lead-keyword"
            className="mb-1.5 block text-xs font-medium text-slate-700"
          >
            Business Keywords
          </label>
          <input
            id="lead-keyword"
            value={criteria.keyword}
            onChange={(event) => updateField("keyword", event.target.value)}
            placeholder="e.g. clothing brand, online store, restaurant..."
            className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-300 focus:ring-4 focus:ring-blue-500/10"
          />
        </div>
        <div>
          <label
            htmlFor="lead-source"
            className="mb-1.5 block text-xs font-medium text-slate-700"
          >
            Data Source
          </label>
          <select
            id="lead-source"
            value={criteria.source}
            onChange={(event) => updateField("source", event.target.value)}
            className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-700 outline-none transition focus:border-blue-300 focus:ring-4 focus:ring-blue-500/10"
          >
            {leadSources.map((source) => (
              <option key={source} value={source}>
                {source}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label
            htmlFor="maximum-leads"
            className="mb-1.5 block text-xs font-medium text-slate-700"
          >
            Maximum Leads
          </label>
          <select
            id="maximum-leads"
            value={criteria.maximumLeads}
            onChange={(event) =>
              updateField("maximumLeads", Number(event.target.value))
            }
            className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-700 outline-none transition focus:border-blue-300 focus:ring-4 focus:ring-blue-500/10"
          >
            {maximumLeadOptions.map((count) => (
              <option key={count} value={count}>
                {count} leads
              </option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-2 xl:col-span-3">
          <p className="mb-2 text-xs font-medium text-slate-700">
            Additional Filters
          </p>
          <div className="flex flex-wrap gap-x-5 gap-y-2.5">
            {additionalFilters.map(([name, label]) => (
              <label
                key={name}
                className="inline-flex cursor-pointer items-center gap-2 text-xs text-slate-600"
              >
                <input
                  type="checkbox"
                  checked={criteria[name]}
                  onChange={(event) => updateField(name, event.target.checked)}
                  className="size-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                {label}
              </label>
            ))}
          </div>
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-4 text-xs font-medium text-rose-600">
          {error}
        </p>
      )}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
        <p className="text-[11px] text-slate-400">
          Demo mode · search results are generated from fictional sample data.
        </p>
        <button
          type="submit"
          disabled={isSearching}
          className="inline-flex h-10 min-w-36 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-500/20 disabled:cursor-wait disabled:opacity-70"
        >
          {isSearching ? (
            <>
              <LoaderCircle size={15} className="animate-spin" />
              Searching...
            </>
          ) : (
            <>
              <Search size={15} />
              Search Leads
            </>
          )}
        </button>
      </div>
    </form>
  );
}
