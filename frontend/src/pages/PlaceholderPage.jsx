import React from "react";
import { ArrowUpRight } from "lucide-react";

export default function PlaceholderPage({ title, description }) {
  return (
    <section aria-labelledby="page-title">
      <div className="mb-6">
        <p className="text-xs font-medium text-slate-500">
          LeadFlow <span className="mx-1.5 text-slate-300">/</span> {title}
        </p>
      </div>
      <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm shadow-slate-900/[0.02] sm:p-8">
        <div className="flex size-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
          <ArrowUpRight size={21} strokeWidth={1.8} />
        </div>
        <h2
          id="page-title"
          className="mt-5 text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl"
        >
          {title}
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
          {description}
        </p>
        <div className="mt-7 border-t border-slate-100 pt-5">
          <p className="text-xs text-slate-400">
            This page is ready for the next development phase.
          </p>
        </div>
      </div>
    </section>
  );
}
