import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, ShieldCheck, Trash2, Users } from "lucide-react";
import { useAuth } from "../contexts/AuthContext.jsx";
import { apiRequest } from "../services/apiClient.js";

export default function AdminPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");
  const [notice, setNotice] = useState("");
  const [pendingUserId, setPendingUserId] = useState("");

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
      setNotice(`${account.name}'s role was updated.`);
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
      setNotice(`${account.name}'s account was deleted.`);
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "Unable to delete this account.",
      );
    } finally {
      setPendingUserId("");
    }
  }

  return (
    <section className="space-y-5" aria-labelledby="admin-heading">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium text-slate-500">
            LeadFlow <span className="mx-1.5 text-slate-300">/</span> Admin
          </p>
          <h2
            id="admin-heading"
            className="mt-2 text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl"
          >
            Administration
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Manage account roles and review leads across all accounts.
          </p>
        </div>
        <Link
          to="/all-leads"
          className="inline-flex h-9 w-fit items-center gap-2 rounded-lg bg-blue-600 px-3 text-xs font-semibold text-white transition hover:bg-blue-700"
        >
          Manage all leads
          <ArrowUpRight size={14} />
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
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
          <span className="flex size-10 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
            <ShieldCheck size={18} />
          </span>
          <div>
            <p className="text-xs text-slate-500">Administrator accounts</p>
            <p className="mt-1 text-xl font-semibold text-slate-900">
              {users.filter((account) => account.role === "admin").length}
            </p>
          </div>
        </article>
        <article className="flex items-center gap-3 rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm">
          <span className="flex size-10 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
            <Users size={18} />
          </span>
          <div>
            <p className="text-xs text-slate-500">Pending requests</p>
            <p className="mt-1 text-xl font-semibold text-slate-900">
              {users.filter((account) => account.accountStatus === "pending").length}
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
        <div className="border-b border-slate-100 px-5 py-4 sm:px-6">
          <h3 className="text-sm font-semibold text-slate-900">User accounts</h3>
          <p className="mt-1 text-xs text-slate-500">
            Pending users cannot access the workspace. Rejected users can sign in only to view their decision notification. Deleting an account removes its leads and sessions.
          </p>
        </div>
        {loadError ? (
          <div className="p-6">
            <p role="alert" className="text-sm text-rose-700">{loadError}</p>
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
            <table className="w-full min-w-[900px] text-left">
              <thead className="border-b border-slate-100 bg-slate-50/70">
                <tr>
                  {["Account", "Joined", "Leads", "Access status", "Role", "Actions"].map(
                    (label) => (
                      <th
                        key={label}
                        scope="col"
                        className="px-4 py-3 text-[10px] font-semibold uppercase tracking-wide text-slate-400 first:pl-5 last:pr-5"
                      >
                        {label}
                      </th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((account) => {
                  const isSelf = account.id === currentUser.id;
                  return (
                    <tr key={account.id}>
                      <td className="px-4 py-3.5 pl-5">
                        <p className="text-xs font-semibold text-slate-800">
                          {account.name}{isSelf ? " (you)" : ""}
                        </p>
                        <p className="mt-1 text-[11px] text-slate-500">
                          {account.email}
                        </p>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-600">
                        {new Date(account.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-600">
                        {account.leadCount}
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
                        <button
                          type="button"
                          disabled={isSelf || pendingUserId === account.id}
                          onClick={() => deleteAccount(account)}
                          className="inline-flex h-8 items-center gap-1.5 rounded-md border border-rose-200 px-2.5 text-xs font-medium text-rose-700 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <Trash2 size={13} />
                          Delete
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {!users.length && (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-5 py-10 text-center text-sm text-slate-500"
                    >
                      No user accounts found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </section>
  );
}
