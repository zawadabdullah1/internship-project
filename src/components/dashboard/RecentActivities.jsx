import React from "react";
import {
  ArrowDownToLine,
  Building2,
  Check,
  Sparkles,
  Target,
  Users,
} from "lucide-react";
import { recentActivities } from "../../data/recentActivities.js";
import ChartCard from "./ChartCard.jsx";

const activityIcons = {
  collected: { icon: Users, tone: "bg-blue-50 text-blue-600" },
  enriched: { icon: Sparkles, tone: "bg-violet-50 text-violet-600" },
  qualified: { icon: Target, tone: "bg-emerald-50 text-emerald-600" },
  exported: { icon: ArrowDownToLine, tone: "bg-amber-50 text-amber-600" },
  added: { icon: Building2, tone: "bg-sky-50 text-sky-600" },
};

export default function RecentActivities() {
  return (
    <ChartCard
      title="Recent Activities"
      subtitle="A snapshot of what has been happening in your workspace"
      action={
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-medium text-emerald-700">
          <span className="size-1.5 rounded-full bg-emerald-500" />
          All systems normal
        </span>
      }
      contentClassName="grid gap-x-8 sm:grid-cols-2"
    >
      {recentActivities.map((activity) => {
        const { icon: Icon, tone } =
          activityIcons[activity.type] ?? activityIcons.added;
        return (
          <article
            key={activity.id}
            className="flex min-w-0 gap-3 border-b border-slate-100 py-3.5 first:pt-0 last:border-b-0 sm:[&:nth-last-child(-n+2)]:border-b-0"
          >
            <span
              className={`mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full ${tone}`}
            >
              <Icon size={16} />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <p className="text-xs font-semibold text-slate-800">
                  {activity.title}
                </p>
                <span className="inline-flex items-center gap-1 text-[9px] font-medium text-emerald-600">
                  <Check size={11} />
                  {activity.status}
                </span>
              </div>
              <p className="mt-1 truncate text-[11px] text-slate-500">
                {activity.detail}
              </p>
              <p className="mt-1.5 text-[10px] text-slate-400">
                {activity.time}
              </p>
            </div>
          </article>
        );
      })}
    </ChartCard>
  );
}
