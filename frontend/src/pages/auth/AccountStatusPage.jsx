import React, { useEffect, useState } from "react";
import { Bell, LogOut, ShieldCheck } from "lucide-react";
import { useNavigate } from "react-router-dom";
import NotificationList from "../../components/notifications/NotificationList.jsx";
import { useAuth } from "../../contexts/AuthContext.jsx";
import useNotifications from "../../hooks/useNotifications.js";

export default function AccountStatusPage() {
  const { user, refreshUser, logout } = useAuth();
  const navigate = useNavigate();
  const {
    notifications,
    loading: notificationsLoading,
    error: notificationError,
    refresh: refreshNotifications,
    markRead,
  } = useNotifications({ pollIntervalMs: 10000 });
  const [statusError, setStatusError] = useState("");
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(async () => {
      try {
        await refreshUser();
        setStatusError("");
      } catch (error) {
        setStatusError(
          error instanceof Error ? error.message : "Unable to refresh account status.",
        );
      }
    }, 10000);
    return () => window.clearInterval(timer);
  }, [refreshUser]);

  async function checkStatus() {
    try {
      await Promise.all([refreshUser(), refreshNotifications()]);
      setStatusError("");
    } catch (error) {
      setStatusError(
        error instanceof Error ? error.message : "Unable to refresh account status.",
      );
    }
  }

  async function signOut() {
    setSigningOut(true);
    setStatusError("");
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch (error) {
      setStatusError(
        error instanceof Error ? error.message : "Unable to sign out right now.",
      );
    } finally {
      setSigningOut(false);
    }
  }

  const rejected = user.accountStatus === "rejected";
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-2xl space-y-5">
        <header className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-xl bg-blue-600 text-white">
            <ShieldCheck size={20} />
          </span>
          <span className="text-lg font-semibold text-slate-900">LeadFlow</span>
        </header>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <p className="text-xs font-medium text-slate-500">
            Account: {user.email}
          </p>
          <h1 className="mt-3 text-xl font-semibold text-slate-900">
            {rejected ? "Account request not approved" : "Approval pending"}
          </h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            {rejected
              ? "An administrator did not approve this account. The reason and any updates will appear in your notifications."
              : "Your account is waiting for an administrator to review it. This page checks for updates automatically."}
          </p>
          {statusError && (
            <p role="alert" className="mt-4 text-sm text-rose-700">
              {statusError}
            </p>
          )}
          <div className="mt-5 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={checkStatus}
              className="h-9 rounded-lg bg-blue-600 px-3 text-xs font-semibold text-white hover:bg-blue-700"
            >
              Check status
            </button>
            <button
              type="button"
              onClick={signOut}
              disabled={signingOut}
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 px-3 text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-60"
            >
              <LogOut size={14} />
              {signingOut ? "Signing out…" : "Sign out"}
            </button>
          </div>
        </section>

        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <header className="flex items-center gap-2 border-b border-slate-100 px-4 py-3">
            <Bell size={15} className="text-blue-600" />
            <h2 className="text-sm font-semibold text-slate-900">
              Notifications
            </h2>
          </header>
          {notificationError && (
            <p role="alert" className="px-4 pt-3 text-xs text-rose-700">
              {notificationError}
            </p>
          )}
          {notificationsLoading ? (
            <p role="status" className="px-4 py-5 text-xs text-slate-500">
              Loading notifications…
            </p>
          ) : (
            <NotificationList
              notifications={notifications}
              onMarkRead={markRead}
              emptyMessage="No decision notification yet. An update will appear here after an administrator reviews your request."
            />
          )}
        </section>
      </div>
    </main>
  );
}
