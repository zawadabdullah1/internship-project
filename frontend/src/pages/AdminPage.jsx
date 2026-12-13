import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  Bell,
  Building2,
  CheckCircle2,
  Clock3,
  Edit3,
  RefreshCw,
  Search,
  Send,
  ShieldCheck,
  Trash2,
  Users,
  X,
} from "lucide-react";
import AddLeadModal from "../components/leads/AddLeadModal.jsx";
import LeadScoreBadge from "../components/leads/LeadScoreBadge.jsx";
import LeadStatusBadge from "../components/leads/LeadStatusBadge.jsx";
import { useAuth } from "../contexts/AuthContext.jsx";
import useLeads from "../hooks/useLeads.js";
import { apiRequest } from "../services/apiClient.js";

function SendNotificationModal({ account, onClose, onSent }) {
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!account) return;
    setTitle("");
    setMessage("");
    setError("");
  }, [account]);

  if (!account) return null;

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await apiRequest(
        `/admin/users/${encodeURIComponent(account.id)}/notifications`,
        {
          method: "POST",
          body: { title, message },
        },
      );
      onSent(account);
      onClose();
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to send notification.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/45 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="send-notification-title"
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-xl shadow-slate-950/20 sm:p-6"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-violet-600">
              Direct User Notification
            </p>
            <h3
              id="send-notification-title"
              className="mt-1 text-lg font-semibold text-slate-900"
            >
              Notify {account.name}
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">{account.email}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close notification dialog"
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="admin-notification-title"
              className="block text-xs font-medium text-slate-700"
            >
              Title
            </label>
            <input
              id="admin-notification-title"
              type="text"
              required
              maxLength={120}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="e.g., Lead review update"
              className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-800 outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10"
            />
          </div>
          <div>
            <label
              htmlFor="admin-notification-message"
              className="block text-xs font-medium text-slate-700"
            >
              Message
            </label>
            <textarea
              id="admin-notification-message"
              required
              rows={4}
              maxLength={500}
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="Write an update for this user's dashboard..."
              className="mt-1.5 w-full rounded-lg border border-slate-200 p-3 text-sm text-slate-800 outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10"
            />
          </div>

          {error && (
            <p role="alert" className="text-xs font-medium text-rose-700">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="h-9 rounded-lg border border-slate-200 px-3.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-blue-600 px-4 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
            >
              <Send size={13} />
              {submitting ? "Sending…" : "Send notification"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default function AdminPage() {
  const { user: currentUser } = useAuth();
  const { refresh: refreshGlobalLeads } = useLeads();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");
  const [notice, setNotice] = useState("");
  const [pendingUserId, setPendingUserId] = useState("");
  const [userQuery, setUserQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [selectedUser, setSelectedUser] = useState(null);
  const [userLeads, setUserLeads] = useState([]);
  const [userLeadsLoading, setUserLeadsLoading] = useState(false);
  const [userLeadsError, setUserLeadsError] = useState("");
  const [editingLead, setEditingLead] = useState(null);
  const [notifyTarget, setNotifyTarget] = useState(null);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const result = await apiRequest("/admin/users");
      setUsers(result.data);
    } catch (error) {
      setLoadError(
        error instanceof Error ? error.message : "Unable to load user accounts.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const loadUserLeads = useCallback(async (account) => {
    setSelectedUser(account);
    setUserLeadsLoading(true);
    setUserLeadsError("");
    try {
      const result = await apiRequest(
        `/admin/users/${encodeURIComponent(account.id)}/leads`,
      );
      setUserLeads(result.data);
    } catch (error) {
      setUserLeadsError(
        error instanceof Error
          ? error.message
          : "Unable to load this user's leads.",
      );
    } finally {
      setUserLeadsLoading(false);
    }
  }, []);

  const filteredUsers = useMemo(() => {
    const needle = userQuery.trim().toLowerCase();
    return users.filter((account) => {
      const matchesStatus =
        statusFilter === "all" || account.accountStatus === statusFilter;
      const matchesQuery =
        !needle ||
        `${account.name} ${account.email}`.toLowerCase().includes(needle);
      return matchesStatus && matchesQuery;
    });
  }, [users, userQuery, statusFilter]);

  const totalLeadsCount = useMemo(
    () => users.reduce((sum, account) => sum + (account.leadCount ?? 0), 0),
    [users],
  );
  const approvedCount = useMemo(
    () => users.filter((account) => account.accountStatus === "approved").length,
    [users],
  );
  const pendingCount = useMemo(
    () => users.filter((account) => account.accountStatus === "pending").length,
    [users],
  );

  async function changeRole(account, role) {
    setPendingUserId(account.id);
    setActionError("");
    setNotice("");
    try {
      const result = await apiRequest(
        `/admin/users/${encodeURIComponent(account.id)}/role`,
        { method: "PATCH", body: { role } },
      );
      setUsers((current) =>
        current.map((item) =>
          item.id === account.id ? { ...item, role: result.user.role } : item,
        ),
      );
      setNotice(`${account.name}'s role was updated to ${role}.`);
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "Unable to update this role.",
      );
    } finally {
      setPendingUserId("");
    }
  }

  async function decideAccount(account, accountStatus) {
    if (
      accountStatus === "rejected" &&
      !window.confirm(
        `Reject ${account.name}'s registration? They will be able to sign in only to view the decision notification.`,
      )
    ) {
      return;
    }

    setPendingUserId(account.id);
    setActionError("");
    setNotice("");
    try {
      await apiRequest(
        `/admin/users/${encodeURIComponent(account.id)}/status`,
        { method: "PATCH", body: { accountStatus } },
      );
      setUsers((current) =>
        current.map((item) =>
          item.id === account.id ? { ...item, accountStatus } : item,
        ),
      );
      setNotice(
        `${account.name}'s registration was ${accountStatus}. They will see an in-app notification.`,
      );
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : "Unable to update this account request.",
      );
    } finally {
      setPendingUserId("");
    }
  }

  async function deleteAccount(account) {
    const confirmed = window.confirm(
      `Permanently delete ${account.name}'s account? Their leads, sessions, and notifications will also be deleted. This cannot be undone.`,
    );
    if (!confirmed) return;

    setPendingUserId(account.id);
    setActionError("");
    setNotice("");
    try {
      await apiRequest(`/admin/users/${encodeURIComponent(account.id)}`, {
        method: "DELETE",
      });
      setUsers((current) => current.filter((item) => item.id !== account.id));
      if (selectedUser?.id === account.id) {
        setSelectedUser(null);
        setUserLeads([]);
      }
      setNotice(`${account.name}'s account was deleted.`);
      void refreshGlobalLeads({ silent: true });
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "Unable to delete this account.",
      );
    } finally {
      setPendingUserId("");
    }
  }

  async function updateUserLeadStatus(lead, status) {
    setActionError("");
    setNotice("");
    try {
      const result = await apiRequest(
        `/leads/${encodeURIComponent(lead.id)}`,
        {
          method: "PATCH",
          body: { status },
        },
      );
      setUserLeads((current) =>
        current.map((item) => (item.id === lead.id ? result.data : item)),
      );
      setNotice(
        `Updated "${lead.businessName}" to ${status} and notified ${selectedUser?.name ?? "the owner"}.`,
      );
      void Promise.all([loadUsers(), refreshGlobalLeads({ silent: true })]);
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "Unable to update lead status.",
      );
    }
  }

  async function saveEditedUserLead(payload) {
    if (!editingLead) return;
    const result = await apiRequest(
      `/leads/${encodeURIComponent(editingLead.id)}`,
      {
        method: "PATCH",
        body: payload,
      },
    );
    setUserLeads((current) =>
      current.map((item) => (item.id === editingLead.id ? result.data : item)),
    );
    setNotice(
      `Saved updates to "${result.data.businessName}" and notified ${selectedUser?.name ?? "the owner"}.`,
    );
    setEditingLead(null);
    void Promise.all([loadUsers(), refreshGlobalLeads({ silent: true })]);
  }

  async function deleteUserLead(lead) {
    if (
      !window.confirm(
        `Delete lead "${lead.businessName}" from ${selectedUser?.name ?? "this user"}'s account?`,
      )
    ) {
      return;
    }
    setActionError("");
    setNotice("");
    try {
      await apiRequest(`/leads/${encodeURIComponent(lead.id)}`, {
        method: "DELETE",
      });
      setUserLeads((current) => current.filter((item) => item.id !== lead.id));
      setNotice(`Deleted "${lead.businessName}".`);
      void Promise.all([loadUsers(), refreshGlobalLeads({ silent: true })]);
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "Unable to delete this lead.",
      );
    }
  }

  return (
    <section className="space-y-6" aria-labelledby="admin-heading">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium text-slate-500">
            LeadFlow <span className="mx-1.5 text-slate-300">/</span>{" "}
            Administration
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2.5">
            <h2
              id="admin-heading"
              className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl"
            >
              Administration Dashboard
            </h2>
            <span className="inline-flex items-center gap-1 rounded-full bg-violet-50 px-2.5 py-1 text-[11px] font-semibold text-violet-700 ring-1 ring-violet-600/15">
              <ShieldCheck size={12} />
              Admin Console
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-500">
            Approve registrations, monitor user activity, manage user leads, and
            send account notifications.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={loadUsers}
            disabled={loading}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
          <Link
            to="/all-leads"
            className="inline-flex h-9 w-fit items-center gap-2 rounded-lg bg-blue-600 px-3 text-xs font-semibold text-white transition hover:bg-blue-700"
          >
            Manage all leads
            <ArrowUpRight size={14} />
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <article className="flex items-center gap-3 rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm">
          <span className="flex size-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
            <Users size={18} />
          </span>
          <div>
            <p className="text-xs text-slate-500">Registered accounts</p>
            <p className="mt-1 text-xl font-semibold text-slate-900">
              {users.length.toLocaleString()}
            </p>
          </div>
        </article>
        <article className="flex items-center gap-3 rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm">
          <span className="flex size-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
            <CheckCircle2 size={18} />
          </span>
          <div>
            <p className="text-xs text-slate-500">Approved accounts</p>
            <p className="mt-1 text-xl font-semibold text-slate-900">
              {approvedCount.toLocaleString()}
            </p>
          </div>
        </article>
        <article className="flex items-center gap-3 rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm">
          <span className="flex size-10 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
            <Clock3 size={18} />
          </span>
          <div>
            <p className="text-xs text-slate-500">Pending requests</p>
            <p className="mt-1 text-xl font-semibold text-slate-900">
              {pendingCount.toLocaleString()}
            </p>
          </div>
        </article>
        <article className="flex items-center gap-3 rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm">
          <span className="flex size-10 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
            <Building2 size={18} />
          </span>
          <div>
            <p className="text-xs text-slate-500">Total user leads</p>
            <p className="mt-1 text-xl font-semibold text-slate-900">
              {totalLeadsCount.toLocaleString()}
            </p>
          </div>
        </article>
      </div>

      {(actionError || notice) && (
        <p
          role={actionError ? "alert" : "status"}
          className={`rounded-lg border px-4 py-3 text-sm ${
            actionError
              ? "border-rose-200 bg-rose-50 text-rose-700"
              : "border-emerald-200 bg-emerald-50 text-emerald-700"
          }`}
        >
          {actionError || notice}
        </p>
      )}

      <section className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              User accounts &amp; activity
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Pending users wait for your decision. Select{" "}
              <span className="font-medium text-slate-700">Leads</span> to
              inspect or edit a user&apos;s records, or{" "}
              <span className="font-medium text-slate-700">Notify</span> to send
              an update.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <label className="relative">
              <Search
                size={14}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="search"
                value={userQuery}
                onChange={(event) => setUserQuery(event.target.value)}
                aria-label="Filter users"
                placeholder="Search name or email..."
                className="h-9 w-48 rounded-lg border border-slate-200 bg-white pl-8 pr-3 text-xs text-slate-700 outline-none focus:border-blue-300 focus:ring-4 focus:ring-blue-500/10"
              />
            </label>
            <select
              aria-label="Filter by account status"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-700"
            >
              <option value="all">All statuses</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
        </div>

        {loadError ? (
          <div className="p-6">
            <p role="alert" className="text-sm text-rose-700">
              {loadError}
            </p>
            <button
              type="button"
              onClick={loadUsers}
              className="mt-3 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Try again
            </button>
          </div>
        ) : loading ? (
          <p role="status" className="p-6 text-sm text-slate-500">
            Loading user accounts…
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] text-left">
              <thead className="border-b border-slate-100 bg-slate-50/70">
                <tr>
                  {[
                    "Account",
                    "Joined",
                    "Leads & Activity",
                    "Access status",
                    "Role",
                    "Actions",
                  ].map((label) => (
                    <th
                      key={label}
                      scope="col"
                      className="px-4 py-3 text-[10px] font-semibold uppercase tracking-wide text-slate-400 first:pl-5 last:pr-5"
                    >
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredUsers.map((account) => {
                  const isSelf = account.id === currentUser.id;
                  const isSelected = selectedUser?.id === account.id;
                  return (
                    <tr
                      key={account.id}
                      className={isSelected ? "bg-blue-50/40" : undefined}
                    >
                      <td className="px-4 py-3.5 pl-5">
                        <p className="text-xs font-semibold text-slate-800">
                          {account.name}
                          {isSelf ? " (you)" : ""}
                        </p>
                        <p className="mt-1 text-[11px] text-slate-500">
                          {account.email}
                        </p>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-600">
                        {new Date(account.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-600">
                        <p className="font-semibold text-slate-800">
                          {account.leadCount} total
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-500">
                          {account.qualifiedCount ?? 0} qualified ·{" "}
                          {account.pendingCount ?? 0} pending
                          {account.lastLeadUpdated
                            ? ` · active ${account.lastLeadUpdated}`
                            : ""}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        {account.accountStatus === "pending" ? (
                          <div className="flex gap-1.5">
                            <button
                              type="button"
                              disabled={pendingUserId === account.id}
                              onClick={() => decideAccount(account, "approved")}
                              className="h-8 rounded-md bg-emerald-600 px-2.5 text-xs font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
                            >
                              Approve
                            </button>
                            <button
                              type="button"
                              disabled={pendingUserId === account.id}
                              onClick={() => decideAccount(account, "rejected")}
                              className="h-8 rounded-md border border-rose-200 px-2.5 text-xs font-medium text-rose-700 hover:bg-rose-50 disabled:opacity-50"
                            >
                              Reject
                            </button>
                          </div>
                        ) : (
                          <span
                            className={`rounded-full px-2 py-1 text-[10px] font-medium ${
                              account.accountStatus === "approved"
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-rose-50 text-rose-700"
                            }`}
                          >
                            {account.accountStatus}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <select
                          aria-label={`Role for ${account.email}`}
                          value={account.role}
                          disabled={isSelf || pendingUserId === account.id}
                          onChange={(event) =>
                            changeRole(account, event.target.value)
                          }
                          className="h-8 rounded-md border border-slate-200 bg-white px-2 text-xs text-slate-700 disabled:bg-slate-50 disabled:text-slate-500"
                        >
                          <option value="user">User</option>
                          <option value="admin">Admin</option>
                        </select>
                      </td>
                      <td className="px-4 py-3.5 pr-5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => loadUserLeads(account)}
                            className={`inline-flex h-8 items-center gap-1 rounded-md border px-2.5 text-xs font-medium transition ${
                              isSelected
                                ? "border-blue-300 bg-blue-50 text-blue-700"
                                : "border-slate-200 text-slate-700 hover:bg-slate-50"
                            }`}
                          >
                            <Building2 size={13} />
                            Leads
                          </button>
                          <button
                            type="button"
                            onClick={() => setNotifyTarget(account)}
                            className="inline-flex h-8 items-center gap-1 rounded-md border border-slate-200 px-2.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
                          >
                            <Bell size={13} />
                            Notify
                          </button>
                          <button
                            type="button"
                            disabled={isSelf || pendingUserId === account.id}
                            onClick={() => deleteAccount(account)}
                            className="inline-flex h-8 items-center gap-1 rounded-md border border-rose-200 px-2.5 text-xs font-medium text-rose-700 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <Trash2 size={13} />
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {!filteredUsers.length && (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-5 py-10 text-center text-sm text-slate-500"
                    >
                      No user accounts match your filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {selectedUser && (
        <section
          aria-labelledby="selected-user-leads-heading"
          className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-sm"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
            <div>
              <h3
                id="selected-user-leads-heading"
                className="text-sm font-semibold text-slate-900"
              >
                Leads owned by {selectedUser.name}
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                {selectedUser.email} · Edits made here update MariaDB and notify
                the user automatically.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setSelectedUser(null);
                setUserLeads([]);
              }}
              aria-label="Close user leads panel"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X size={16} />
            </button>
          </div>

          {userLeadsError ? (
            <p role="alert" className="p-5 text-sm text-rose-700">
              {userLeadsError}
            </p>
          ) : userLeadsLoading ? (
            <p role="status" className="p-5 text-sm text-slate-500">
              Loading {selectedUser.name}&apos;s leads…
            </p>
          ) : userLeads.length === 0 ? (
            <p className="p-6 text-sm text-slate-500">
              {selectedUser.name} does not have any saved leads yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] text-left">
                <thead className="border-b border-slate-100 bg-slate-50/70">
                  <tr>
                    {[
                      "Business Name",
                      "Industry",
                      "Contact",
                      "Score",
                      "Status",
                      "Last Updated",
                      "Actions",
                    ].map((label) => (
                      <th
                        key={label}
                        scope="col"
                        className="px-4 py-3 text-[10px] font-semibold uppercase tracking-wide text-slate-400 first:pl-5 last:pr-5"
                      >
                        {label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {userLeads.map((lead) => (
                    <tr key={lead.id}>
                      <td className="px-4 py-3 pl-5">
                        <p className="text-xs font-semibold text-slate-800">
                          {lead.businessName}
                        </p>
                        <p className="mt-0.5 text-[10px] text-slate-400">
                          {lead.location || "No location"}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">
                        {lead.industry}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500">
                        {lead.email || lead.phone || "—"}
                      </td>
                      <td className="px-4 py-3">
                        <LeadScoreBadge score={lead.leadScore} />
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <LeadStatusBadge status={lead.status} />
                          <select
                            aria-label={`Change status for ${lead.businessName}`}
                            value={lead.status}
                            onChange={(event) =>
                              updateUserLeadStatus(lead, event.target.value)
                            }
                            className="h-7 rounded-md border border-slate-200 bg-white px-2 text-[11px] text-slate-700"
                          >
                            <option value="Qualified">Qualified</option>
                            <option value="Pending">Pending</option>
                            <option value="Unqualified">Unqualified</option>
                          </select>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500">
                        {lead.lastUpdated || lead.dateAdded || "—"}
                      </td>
                      <td className="px-4 py-3 pr-5">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setEditingLead(lead)}
                            className="inline-flex h-8 items-center gap-1 rounded-md border border-slate-200 px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                          >
                            <Edit3 size={13} />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteUserLead(lead)}
                            className="inline-flex h-8 items-center gap-1 rounded-md border border-rose-200 px-2.5 text-xs font-medium text-rose-700 hover:bg-rose-50"
                          >
                            <Trash2 size={13} />
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      <AddLeadModal
        open={Boolean(editingLead)}
        lead={editingLead}
        title="Edit User Lead"
        onClose={() => setEditingLead(null)}
        onSave={saveEditedUserLead}
      />

      <SendNotificationModal
        account={notifyTarget}
        onClose={() => setNotifyTarget(null)}
        onSent={(account) =>
          setNotice(`Notification sent to ${account.name} (${account.email}).`)
        }
      />
    </section>
  );
}
