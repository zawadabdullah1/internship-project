import React from "react";
import { Clock3, RotateCw, Search } from "lucide-react";

export default function SearchHistory({ history, onRepeat }) {
  return (
    <section className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-900/[0.02] sm:p-6">
      <div className="mb-4 flex items-center gap-2">
        <Clock3 size={16} className="text-slate-500" />
        <div>
          <h2 className="text-sm font-semibold text-slate-900">
            Recent Searches
          </h2>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Saved in this browser on this device
          </p>
        </div>
      </div>
      {history.length ? (
        <div className="space-y-2">
          {history.map((item) => (
            <article
              key={item.id}
              className="flex flex-col gap-3 rounded-lg border border-slate-100 px-3 py-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <p className="truncate text-xs font-medium text-slate-800">
                  {item.industry || "All industries"}
                  {item.location ? ` · ${item.location}` : ""}
                  {item.keyword ? ` · “${item.keyword}”` : ""}
                </p>
                <p className="mt-1 text-[10px] text-slate-400">
                  {item.resultCount} results ·{" "}
                  {new Date(item.searchedAt).toLocaleString()}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onRepeat(item.criteria)}
                className="inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-md border border-slate-200 px-2.5 text-[10px] font-medium text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
              >
                <RotateCw size={12} />
                Repeat search
              </button>
            </article>
          ))}
        </div>
      ) : (
        <div className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-4 text-xs text-slate-500">
          <Search size={14} />
          Your searches will appear here after the first demo search.
        </div>
      )}
    </section>
  );
}
