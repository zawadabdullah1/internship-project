import React from "react";
import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { industryDistribution } from "../../data/industryDistribution.js";
import ChartCard from "./ChartCard.jsx";

function IndustryTooltip({ active, payload }) {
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

export default function IndustryChart() {
  return (
    <ChartCard
      title="Leads by Industry"
      subtitle="Distribution across business sectors"
      contentClassName="flex flex-col"
    >
      <div className="h-[190px] w-full" aria-label="Lead distribution by industry">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={industryDistribution}
              dataKey="value"
              nameKey="name"
              innerRadius={51}
              outerRadius={78}
              paddingAngle={2}
              stroke="none"
            >
              {industryDistribution.map((item) => (
                <Cell key={item.name} fill={item.color} />
              ))}
            </Pie>
            <Tooltip content={<IndustryTooltip />} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-1 grid grid-cols-2 gap-x-3 gap-y-2">
        {industryDistribution.map((item) => (
          <div
            key={item.name}
            className="flex min-w-0 items-center gap-2 text-[11px] text-slate-600"
          >
            <span
              className="size-2 shrink-0 rounded-full"
              style={{ backgroundColor: item.color }}
            />
            <span className="truncate">{item.name}</span>
            <span className="ml-auto shrink-0 font-medium text-slate-500">
              {item.value}
            </span>
          </div>
        ))}
      </div>
      <p className="mt-4 text-[11px] text-slate-400">
        Illustrative mock data
      </p>
    </ChartCard>
  );
}
