import React from "react";
import { Building2 } from "lucide-react";
import ChartCard from "./ChartCard.jsx";

export default function RecentActivities({ leads, isAdmin = false }) {
  const recentLeads = [...leads]
    .sort((left, right) =>
      String(right.lastUpdated ?? right.dateAdded).localeCompare(
        String(left.lastUpdated ?? left.dateAdded),
      ),
    )
    .slice(0, 6);

  return (
    <ChartCard
      title="Recently Updated Profiles"
      subtitle={
        isAdmin
          ? "Latest lead records across all accounts"
          : "Latest lead records in your workspace"
      }
      action={
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-medium text-slate-600">
          {isAdmin ? "All accounts" : "Your account"}
        </span>
      }
      contentClassName="grid gap-x-8 sm:grid-cols-2"
    >
      {recentLeads.map((lead) => (
        <article
          key={lead.id}
          className="flex min-w-0 gap-3 border-b border-slate-100 py-3.5 first:pt-0 last:border-b-0 sm:[&:nth-last-child(-n+2)]:border-b-0"
        >
          <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full bg-sky-50 text-sky-600">
            <Building2 size={16} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-slate-800">
              {lead.businessName}
            </p>
            <p className="mt-1 truncate text-[11px] text-slate-500">
              {lead.industry || "Industry not specified"} · {lead.status}
              {isAdmin && lead.ownerName ? ` · ${lead.ownerName}` : ""}
            </p>
            <p className="mt-1.5 text-[10px] text-slate-400">
              Last updated {lead.lastUpdated || lead.dateAdded || "unknown"}
            </p>
          </div>
        </article>
      ))}
      {!recentLeads.length && (
        <p className="text-sm text-slate-500">
          Lead updates will appear here after you add records.
        </p>
      )}
    </ChartCard>
  );
}
