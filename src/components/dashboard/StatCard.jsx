import React from "react";
import { ArrowUpRight, Sparkles, Target, UserPlus, Users } from "lucide-react";

const iconByName = {
  users: Users,
  target: Target,
  sparkles: Sparkles,
  userPlus: UserPlus,
};

const toneStyles = {
  blue: "bg-blue-50 text-blue-600",
  violet: "bg-violet-50 text-violet-600",
  teal: "bg-teal-50 text-teal-600",
  amber: "bg-amber-50 text-amber-600",
};

export default function StatCard({ stat }) {
  const Icon = iconByName[stat.icon] ?? Users;

  return (
    <article className="group rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-900/[0.02] transition duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md hover:shadow-slate-900/[0.05]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[13px] font-medium text-slate-500">{stat.label}</p>
          <p className="mt-3 text-[27px] font-semibold leading-none tracking-tight text-slate-900">
            {stat.value}
          </p>
        </div>
        <span
          className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${toneStyles[stat.tone]}`}
        >
          <Icon size={19} strokeWidth={1.9} />
        </span>
      </div>
      {(stat.change || stat.description) && (
        <div className="mt-4 flex flex-wrap items-center gap-x-1.5 gap-y-1">
          {stat.change && (
            <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-emerald-600">
              <ArrowUpRight size={14} />
              {stat.change}
            </span>
          )}
          {stat.description && (
            <span className="text-xs text-slate-400">{stat.description}</span>
          )}
        </div>
      )}
    </article>
  );
}
