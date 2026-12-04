import React from "react";

const statusStyles = {
  Qualified: "bg-emerald-50 text-emerald-700 ring-emerald-600/15",
  Unqualified: "bg-rose-50 text-rose-700 ring-rose-600/15",
  Pending: "bg-amber-50 text-amber-700 ring-amber-600/15",
};

export default function LeadStatusBadge({ status }) {
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-2 py-1 text-[10px] font-medium ring-1 ring-inset ${
        statusStyles[status] ?? "bg-slate-50 text-slate-600 ring-slate-500/15"
      }`}
    >
      {status}
    </span>
  );
}
