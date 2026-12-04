import React from "react";

export default function LeadScoreBadge({ score }) {
  const tone =
    score >= 80
      ? "bg-emerald-500"
      : score >= 65
        ? "bg-amber-400"
        : "bg-slate-400";

  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap">
      <span className="w-6 text-xs font-semibold tabular-nums text-slate-700">
        {score}
      </span>
      <span className="h-1.5 w-12 overflow-hidden rounded-full bg-slate-100">
        <span
          className={`block h-full rounded-full ${tone}`}
          style={{ width: `${score}%` }}
        />
      </span>
    </span>
  );
}
