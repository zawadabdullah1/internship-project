import React from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import ChartCard from "./ChartCard.jsx";

function LeadsTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 shadow-lg shadow-slate-900/10">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-1 text-sm font-semibold text-slate-900">
        {payload[0].value} leads
      </p>
    </div>
  );
}

function getDailyLeadCounts(leads) {
  const now = new Date();
  const today = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
  );
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today);
    date.setUTCDate(today.getUTCDate() - (6 - index));
    const key = date.toISOString().slice(0, 10);
    return {
      key,
      day: date.toLocaleDateString(undefined, {
        weekday: "short",
        timeZone: "UTC",
      }),
      leads: 0,
    };
  });
  const counts = new Map(days.map((day) => [day.key, day]));
  for (const lead of leads) {
    const day = counts.get(String(lead.dateAdded ?? "").slice(0, 10));
    if (day) day.leads += 1;
  }
  return days;
}

export default function LeadGenerationChart({ leads }) {
  const data = getDailyLeadCounts(leads);
  const maximum = Math.max(...data.map((item) => item.leads), 1);
  const scale = Math.ceil(maximum / 4) * 4;
  const ticks = Array.from({ length: 5 }, (_, index) =>
    Math.round((scale * index) / 4),
  );
  return (
    <ChartCard
      title="Lead Generation Overview"
      subtitle="Saved leads by date added over the last 7 days"
      action={
        <span className="rounded-md border border-slate-200 px-2.5 py-1 text-[11px] font-medium text-slate-500">
          Last 7 days
        </span>
      }
    >
      <div className="h-[250px] w-full" aria-label="Leads collected by day">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={data}
            margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
          >
            <CartesianGrid
              stroke="#e9eef5"
              strokeDasharray="3 5"
              vertical={false}
            />
            <XAxis
              dataKey="day"
              tick={{ fill: "#94a3b8", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              tickMargin={12}
            />
            <YAxis
              domain={[0, scale]}
              ticks={ticks}
              tick={{ fill: "#94a3b8", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              tickMargin={8}
            />
            <Tooltip content={<LeadsTooltip />} cursor={{ stroke: "#cbd5e1" }} />
            <Line
              type="monotone"
              dataKey="leads"
              stroke="#2563eb"
              strokeWidth={2.5}
              dot={{ r: 3, fill: "#ffffff", stroke: "#2563eb", strokeWidth: 2 }}
              activeDot={{ r: 5, fill: "#2563eb", stroke: "#ffffff", strokeWidth: 2 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}
