import React, { useEffect, useState } from "react";
import { Bell, CalendarDays, CheckCircle2, RefreshCw, ShieldCheck } from "lucide-react";
import StatCard from "../components/dashboard/StatCard.jsx";
import LeadGenerationChart from "../components/dashboard/LeadGenerationChart.jsx";
import IndustryChart from "../components/dashboard/IndustryChart.jsx";
import RecentLeads from "../components/dashboard/RecentLeads.jsx";
import QualificationChart from "../components/dashboard/QualificationChart.jsx";
import RecentActivities from "../components/dashboard/RecentActivities.jsx";
import NotificationList from "../components/notifications/NotificationList.jsx";
import { dashboardStats } from "../data/dashboardStats.js";
import useLeads from "../hooks/useLeads.js";
import useNotifications from "../hooks/useNotifications.js";
import { useAuth } from "../contexts/AuthContext.jsx";

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export default function DashboardPage() {
  const { leads, refresh: refreshLeads } = useLeads();
  const { user, refreshUser } = useAuth();
  const {
    notifications,
    unreadCount,
    loading: notificationsLoading,
    error: notificationError,
    refresh: refreshNotifications,
    markRead,
  } = useNotifications({ pollIntervalMs: 15000 });
  const [syncing, setSyncing] = useState(false);
  const isAdmin = user?.role === "admin";
  const today = new Date().toISOString().slice(0, 10);
  const liveStats = [
    leads.length,
    leads.filter((lead) => lead.status === "Qualified").length,
    leads.filter((lead) => lead.enrichmentStatus === "Enriched").length,
    leads.filter((lead) => lead.dateAdded === today).length,
  ];

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void refreshLeads({ silent: true });
      }
    }, 20000);
    return () => window.clearInterval(timer);
  }, [refreshLeads]);

  async function handleRefreshWorkspace() {
    setSyncing(true);
    try {
      await Promise.all([
        refreshUser(),
        refreshLeads({ silent: true }),
        refreshNotifications(),
      ]);
    } finally {
      setSyncing(false);
    }
  }

  const accountStatusLabel =
    user?.accountStatus === "approved"
      ? "Approved"
      : user?.accountStatus === "rejected"
        ? "Rejected"
        : "Pending";

  return (
    <section className="space-y-6" aria-labelledby="dashboard-heading">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium text-slate-500">
            LeadFlow <span className="mx-1.5 text-slate-300">/</span>{" "}
            {isAdmin ? "Overview" : "User Dashboard"}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2.5">
            <h2
              id="dashboard-heading"
              className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl"
            >
              {getGreeting()}, {user?.name?.split(" ")[0] ?? "there"}
            </h2>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-600/15">
              <CheckCircle2 size={12} />
              Account: {accountStatusLabel}
            </span>
            {isAdmin && (
              <span className="inline-flex items-center gap-1 rounded-full bg-violet-50 px-2.5 py-1 text-[11px] font-semibold text-violet-700 ring-1 ring-violet-600/15">
                <ShieldCheck size={12} />
                Administrator
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-slate-500">
            {isAdmin
              ? "Organization-wide lead overview across all accounts."
              : "Here's an overview of your leads and account updates."}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleRefreshWorkspace}
            disabled={syncing}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 shadow-sm shadow-slate-900/[0.02] transition hover:bg-slate-50 disabled:opacity-60"
          >
            <RefreshCw size={14} className={syncing ? "animate-spin" : ""} />
            {syncing ? "Syncing…" : "Refresh"}
          </button>
          <div className="inline-flex w-fit items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 shadow-sm shadow-slate-900/[0.02]">
            <CalendarDays size={15} className="text-slate-400" />
            {new Intl.DateTimeFormat(undefined, {
              dateStyle: "long",
            }).format(new Date())}
          </div>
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
              description: isAdmin ? "across all accounts" : "in your workspace",
            }}
          />
        ))}
      </div>

      <div className="grid grid-cols-1 items-stretch gap-5 xl:grid-cols-5">
        <div className="xl:col-span-3">
          <LeadGenerationChart leads={leads} />
        </div>
        <div className="xl:col-span-2">
          <IndustryChart leads={leads} />
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-3">
        <div className="min-w-0 xl:col-span-2">
          <RecentLeads leads={leads} isAdmin={isAdmin} />
        </div>
        <QualificationChart leads={leads} isAdmin={isAdmin} />
      </div>

      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-3">
        <div className="min-w-0 xl:col-span-2">
          <RecentActivities leads={leads} isAdmin={isAdmin} />
        </div>
        <section
          aria-labelledby="dashboard-notifications-heading"
          className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-sm shadow-slate-900/[0.02]"
        >
          <header className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <div className="flex items-center gap-2">
              <Bell size={16} className="text-blue-600" />
              <h3
                id="dashboard-notifications-heading"
                className="text-sm font-semibold text-slate-900"
              >
                Notifications &amp; Updates
              </h3>
            </div>
            <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[10px] font-semibold text-blue-700">
              {unreadCount ? `${unreadCount} unread` : "All caught up"}
            </span>
          </header>
          {notificationError && (
            <p role="alert" className="px-5 pt-3 text-xs text-rose-700">
              {notificationError}
            </p>
          )}
          {notificationsLoading ? (
            <p role="status" className="px-5 py-6 text-xs text-slate-500">
              Loading notifications…
            </p>
          ) : (
            <NotificationList
              notifications={notifications}
              onMarkRead={markRead}
              emptyMessage="No notifications from administration yet."
            />
          )}
        </section>
      </div>
    </section>
  );
}
