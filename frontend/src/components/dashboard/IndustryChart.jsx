import React from "react";
import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import ChartCard from "./ChartCard.jsx";

const colors = [
  "#2563eb",
  "#8b5cf6",
  "#14b8a6",
  "#f59e0b",
  "#ec4899",
  "#64748b",
  "#06b6d4",
  "#84cc16",
];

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

export default function IndustryChart({ leads }) {
  const counts = leads.reduce((result, lead) => {
    if (lead.industry) result.set(lead.industry, (result.get(lead.industry) ?? 0) + 1);
    return result;
  }, new Map());
  const industryDistribution = [...counts.entries()]
    .map(([name, value], index) => ({
      name,
      value,
      color: colors[index % colors.length],
    }))
    .sort((left, right) => right.value - left.value);

  return (
    <ChartCard
      title="Leads by Industry"
      subtitle="Distribution across business sectors"
      contentClassName="flex flex-col"
    >
      <div className="h-[190px] w-full" aria-label="Lead distribution by industry">
        {industryDistribution.length ? (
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
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-slate-400">
            Add leads to see industry breakdown.
          </div>
        )}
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
    </ChartCard>
  );
}
