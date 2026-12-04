import React from "react";
import { Activity, CalendarDays } from "lucide-react";
import StatCard from "../components/dashboard/StatCard.jsx";
import LeadGenerationChart from "../components/dashboard/LeadGenerationChart.jsx";
import IndustryChart from "../components/dashboard/IndustryChart.jsx";
import RecentLeads from "../components/dashboard/RecentLeads.jsx";
import QualificationChart from "../components/dashboard/QualificationChart.jsx";
import RecentActivities from "../components/dashboard/RecentActivities.jsx";
import { dashboardStats } from "../data/dashboardStats.js";
import useLeads from "../hooks/useLeads.js";

export default function DashboardPage() {
  const leads = useLeads();
  const today = new Date().toISOString().slice(0, 10);
  const liveStats = [
    leads.length,
    leads.filter((lead) => lead.status === "Qualified").length,
    leads.filter((lead) => lead.enrichmentStatus === "Enriched").length,
    leads.filter((lead) => lead.dateAdded === today).length,
  ];

  return (
    <section className="space-y-6" aria-labelledby="dashboard-heading">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium text-slate-500">
            LeadFlow <span className="mx-1.5 text-slate-300">/</span> Overview
          </p>
          <h2
            id="dashboard-heading"
            className="mt-2 text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl"
          >
            Good morning, Jordan
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Here&apos;s what&apos;s happening with your leads today.
          </p>
        </div>
        <div className="inline-flex w-fit items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 shadow-sm shadow-slate-900/[0.02]">
          <CalendarDays size={15} className="text-slate-400" />
          November 20, 2026
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {dashboardStats.map((stat, index) => (
          <StatCard
            key={stat.label}
            stat={{
              ...stat,
              value: liveStats[index].toLocaleString(),
              change: null,
              description: "in your saved leads",
            }}
          />
        ))}
      </div>

      <div className="grid grid-cols-1 items-stretch gap-5 xl:grid-cols-5">
        <div className="xl:col-span-3">
          <LeadGenerationChart />
        </div>
        <div className="xl:col-span-2">
          <IndustryChart />
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-3">
        <div className="min-w-0 xl:col-span-2">
          <RecentLeads />
        </div>
        <QualificationChart />
      </div>

      <RecentActivities />

      <p className="flex items-center gap-1.5 px-1 text-[11px] text-slate-400">
        <Activity size={13} />
        All dashboard figures and business records are illustrative mock data,
        not real scraping results.
      </p>
    </section>
  );
}
