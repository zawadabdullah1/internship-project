import React from "react";
import { RotateCcw, SlidersHorizontal } from "lucide-react";
import { leadIndustries, leadLocations } from "../../data/leadOptions.js";

const checkboxClass =
  "size-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500";

export default function SearchFilters({ filters, onChange, onReset }) {
  function update(name, value) {
    onChange({ ...filters, [name]: value });
  }

  function toggleIndustry(industry) {
    const selected = filters.industries.includes(industry)
      ? filters.industries.filter((item) => item !== industry)
      : [...filters.industries, industry];
    update("industries", selected);
  }

  return (
    <aside className="space-y-5 rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-900/[0.02]">
      <div className="flex items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
          <SlidersHorizontal size={15} className="text-slate-500" />
          Filters
        </h3>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1 text-[11px] font-medium text-blue-600 transition hover:text-blue-800"
        >
          <RotateCcw size={12} />
          Reset
        </button>
      </div>

      <fieldset>
        <legend className="mb-2 text-xs font-semibold text-slate-700">
          Industry
        </legend>
        <div className="max-h-44 space-y-2 overflow-y-auto pr-1">
          {leadIndustries.map((industry) => (
            <label
              key={industry}
              className="flex cursor-pointer items-center gap-2 text-[11px] text-slate-600"
            >
              <input
                type="checkbox"
                checked={filters.industries.includes(industry)}
                onChange={() => toggleIndustry(industry)}
                className={checkboxClass}
              />
              {industry}
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <label
          htmlFor="filter-location"
          className="mb-2 block text-xs font-semibold text-slate-700"
        >
          Location
        </label>
        <select
          id="filter-location"
          value={filters.location}
          onChange={(event) => update("location", event.target.value)}
          className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-[11px] text-slate-700 outline-none focus:border-blue-300 focus:ring-4 focus:ring-blue-500/10"
        >
          <option value="">All locations</option>
          {leadLocations.map((location) => (
            <option key={location} value={location}>
              {location}
            </option>
          ))}
        </select>
      </div>

      {[
        ["email", "Email availability"],
        ["website", "Website availability"],
        ["status", "Lead status"],
      ].map(([name, title]) => {
        const options =
          name === "status"
            ? [
                ["", "All"],
                ["Qualified", "Qualified"],
                ["Unqualified", "Unqualified"],
                ["Pending", "Pending"],
              ]
            : [
                ["all", "All"],
                ["available", "Available"],
                ["unavailable", "Not available"],
              ];
        return (
          <fieldset key={name}>
            <legend className="mb-2 text-xs font-semibold text-slate-700">
              {title}
            </legend>
            <div className="flex flex-wrap gap-x-3 gap-y-2">
              {options.map(([value, label]) => (
                <label
                  key={value || "all"}
                  className="inline-flex cursor-pointer items-center gap-1.5 text-[10px] text-slate-600"
                >
                  <input
                    type="radio"
                    name={`filter-${name}`}
                    value={value}
                    checked={filters[name] === value}
                    onChange={() => update(name, value)}
                    className="size-3.5 border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>
        );
      })}

      <fieldset>
        <legend className="mb-2 text-xs font-semibold text-slate-700">
          Lead score: {filters.minimumScore}–{filters.maximumScore}
        </legend>
        <label className="mb-2 block text-[10px] text-slate-500">
          Minimum score
          <input
            type="range"
            min="0"
            max={filters.maximumScore}
            value={filters.minimumScore}
            onChange={(event) =>
              update("minimumScore", Number(event.target.value))
            }
            className="mt-1 block w-full accent-blue-600"
          />
        </label>
        <label className="block text-[10px] text-slate-500">
          Maximum score
          <input
            type="range"
            min={filters.minimumScore}
            max="100"
            value={filters.maximumScore}
            onChange={(event) =>
              update("maximumScore", Number(event.target.value))
            }
            className="mt-1 block w-full accent-blue-600"
          />
        </label>
      </fieldset>
    </aside>
  );
}
