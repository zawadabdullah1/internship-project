import React from "react";
import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import ChartCard from "./ChartCard.jsx";

const colors = {
  "High Potential": "#10b981",
  "Medium Potential": "#f59e0b",
  "Low Potential": "#f87171",
};

function QualificationTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;

  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 shadow-lg shadow-slate-900/10">
      <p className="text-xs text-slate-500">{item.name}</p>
      <p className="mt-1 text-sm font-semibold text-slate-900">
        {item.value.toLocaleString()} leads
      </p>
    </div>
  );
}

export default function QualificationChart({ leads, isAdmin = false }) {
  const qualificationDistribution = [
    { name: "High Potential", value: leads.filter((lead) => lead.leadScore >= 80).length, color: colors["High Potential"] },
    { name: "Medium Potential", value: leads.filter((lead) => lead.leadScore >= 50 && lead.leadScore < 80).length, color: colors["Medium Potential"] },
    { name: "Low Potential", value: leads.filter((lead) => lead.leadScore < 50).length, color: colors["Low Potential"] },
  ];
  const totalLeads = leads.length;

  return (
    <ChartCard
      title="Lead Qualification"
      subtitle={
        isAdmin
          ? "Potential breakdown across all accounts"
          : "Potential breakdown across your leads"
      }
    >
      <div className="relative mx-auto h-[205px] w-full max-w-[260px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={qualificationDistribution}
              dataKey="value"
              nameKey="name"
              innerRadius={61}
              outerRadius={82}
              paddingAngle={3}
              stroke="none"
            >
              {qualificationDistribution.map((item) => (
                <Cell key={item.name} fill={item.color} />
              ))}
            </Pie>
            <Tooltip content={<QualificationTooltip />} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[23px] font-semibold tracking-tight text-slate-900">
            {totalLeads.toLocaleString()}
          </span>
          <span className="mt-0.5 text-[10px] text-slate-400">total leads</span>
        </div>
      </div>
      <div className="mt-2 space-y-3">
        {qualificationDistribution.map((item) => {
          const percent = totalLeads
            ? Math.round((item.value / totalLeads) * 100)
            : 0;
          return (
            <div key={item.name}>
              <div className="mb-1.5 flex items-center justify-between gap-2 text-[11px]">
                <span className="flex min-w-0 items-center gap-2 text-slate-600">
                  <span
                    className="size-2 shrink-0 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="truncate">{item.name}</span>
                </span>
                <span className="shrink-0 font-medium text-slate-700">
                  {percent}%
                </span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full"
                  style={{ width: `${percent}%`, backgroundColor: item.color }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </ChartCard>
  );
}
