import React, { useMemo, useState } from "react";
import {
  Building2,
  Check,
  ChevronDown,
  Clock3,
  Plus,
  Target,
  Users,
  X,
} from "lucide-react";
import AddLeadModal from "../components/leads/AddLeadModal.jsx";
import BulkActionToolbar from "../components/leads/BulkActionToolbar.jsx";
import DeleteConfirmationModal from "../components/leads/DeleteConfirmationModal.jsx";
import LeadFilters, {
  initialLeadFilters,
} from "../components/leads/LeadFilters.jsx";
import LeadManagementTable from "../components/leads/LeadManagementTable.jsx";
import LeadProfileModal from "../components/leads/LeadProfileModal.jsx";
import LeadStatusBadge from "../components/leads/LeadStatusBadge.jsx";
import useLeads from "../hooks/useLeads.js";
import { useAuth } from "../contexts/AuthContext.jsx";
import { exportLeadsToCsv } from "../utils/exportLeadsToCsv.js";

function KpiCard({ label, value, note, icon: Icon, tone }) {
  const tones = {
    blue: "bg-blue-50 text-blue-600",
    emerald: "bg-emerald-50 text-emerald-600",
    rose: "bg-rose-50 text-rose-600",
    amber: "bg-amber-50 text-amber-600",
  };
  return (
    <article className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm shadow-slate-900/[0.02]">
      <div>
        <p className="text-[11px] font-medium text-slate-500">{label}</p>
        <p className="mt-1.5 text-xl font-semibold tracking-tight text-slate-900">
          {value.toLocaleString()}
        </p>
        <p className="mt-1 text-[10px] text-slate-400">{note}</p>
      </div>
      <span
        className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${tones[tone]}`}
      >
        <Icon size={17} />
      </span>
    </article>
  );
}

function Toast({ toast, onDismiss }) {
  if (!toast) return null;
  return (
    <div
      role={toast.type === "error" ? "alert" : "status"}
      className={`fixed bottom-5 right-4 z-[90] flex max-w-[calc(100vw-2rem)] items-start gap-3 rounded-xl border bg-white px-4 py-3 shadow-lg shadow-slate-900/10 sm:right-6 ${
        toast.type === "error"
          ? "border-rose-200 text-rose-700"
          : "border-emerald-200 text-emerald-700"
      }`}
    >
      {toast.type === "error" ? <X size={15} /> : <Check size={15} />}
      <p className="text-xs font-medium leading-5">{toast.message}</p>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="ml-1 rounded p-0.5 opacity-60 hover:bg-slate-100 hover:opacity-100"
      >
        <X size={14} />
      </button>
    </div>
  );
}

function MoreActionsMenu({ onExportAll, onExportFiltered, onResetFilters }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-600 transition hover:bg-slate-50"
      >
        More Actions
        <ChevronDown size={13} />
      </button>
      {open && (
        <div className="absolute right-0 top-11 z-30 w-48 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg shadow-slate-900/10">
          {[
            ["Export all leads", onExportAll],
            ["Export filtered leads", onExportFiltered],
            ["Reset all filters", onResetFilters],
          ].map(([label, action]) => (
            <button
              key={label}
              type="button"
              onClick={() => {
                action();
                setOpen(false);
              }}
              className="block w-full rounded-lg px-2.5 py-2 text-left text-xs text-slate-700 transition hover:bg-slate-50"
            >
              {label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function AllLeadsPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const {
    leads,
    createLeadInStore,
    deleteLeadsFromStore,
    updateLeadInStore,
    updateLeadStatuses,
  } = useLeads();
  const [filters, setFilters] = useState(initialLeadFilters);
  const [selectedIds, setSelectedIds] = useState([]);
  const [isAdding, setIsAdding] = useState(false);
  const [editingLead, setEditingLead] = useState(null);
  const [profileLead, setProfileLead] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [toast, setToast] = useState(null);

  const locations = useMemo(
    () =>
      [...new Set(leads.map((lead) => lead.location).filter(Boolean))].sort(),
    [leads],
  );
  const industryCounts = useMemo(
    () =>
      leads.reduce((counts, lead) => {
        counts[lead.industry] = (counts[lead.industry] ?? 0) + 1;
        return counts;
      }, {}),
    [leads],
  );
  const filteredLeads = useMemo(() => {
    const needle = filters.query.trim().toLowerCase();
    const minimumScore =
      filters.minimumScore === "" ? 0 : Number(filters.minimumScore);
    const maximumScore =
      filters.maximumScore === "" ? 100 : Number(filters.maximumScore);
    return leads.filter((lead) => {
      const matchesQuery =
        !needle ||
        [
          lead.businessName,
          lead.email,
          lead.phone,
          lead.website,
          lead.industry,
          lead.location,
        ]
          .join(" ")
          .toLowerCase()
          .includes(needle);
      return (
        matchesQuery &&
        (!filters.industry || lead.industry === filters.industry) &&
        (!filters.location || lead.location === filters.location) &&
        (!filters.status || lead.status === filters.status) &&
        lead.leadScore >= minimumScore &&
        lead.leadScore <= maximumScore
      );
    });
  }, [filters, leads]);

  const qualified = leads.filter((lead) => lead.status === "Qualified").length;
  const unqualified = leads.filter(
    (lead) => lead.status === "Unqualified",
  ).length;
  const pending = leads.filter((lead) => lead.status === "Pending").length;
  const selectedLeads = leads.filter((lead) => selectedIds.includes(lead.id));

  function showToast(message, type = "success") {
    setToast({ message, type });
    window.setTimeout(() => setToast(null), 4200);
  }

  function exportLeads(items, name) {
    if (!items.length) {
      showToast("There are no leads to export.", "error");
      return;
    }
    const exported = exportLeadsToCsv(
      items,
      `leadflow-${name}-${new Date().toISOString().slice(0, 10)}.csv`,
    );
    if (exported) {
      showToast(`${items.length} lead${items.length === 1 ? "" : "s"} exported.`);
    }
  }

  async function saveLead(formData) {
    try {
      if (editingLead) {
        const result = await updateLeadInStore(editingLead.id, formData);
        if (result.duplicate) {
          showToast(
            "Another lead already uses this email, website, or business identity.",
            "error",
          );
          return;
        }
        setEditingLead(null);
        setProfileLead(null);
        showToast("Lead changes saved.");
        return;
      }

      const result = await createLeadInStore(formData);
      if (result.duplicate) {
        showToast(
          "A lead with this email, website, or business identity already exists.",
          "error",
        );
        return;
      }
      setIsAdding(false);
      showToast("New lead added to your saved leads.");
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : "Unable to save this lead.",
        "error",
      );
    }
  }

  async function deleteSelectedLeads() {
    if (!deleteTarget) return;
    try {
      const deleted = await deleteLeadsFromStore(deleteTarget.ids);
      setSelectedIds((ids) =>
        ids.filter((id) => !deleteTarget.ids.includes(id)),
      );
      setDeleteTarget(null);
      if (profileLead && deleteTarget.ids.includes(profileLead.id)) {
        setProfileLead(null);
      }
      showToast(`${deleted} lead${deleted === 1 ? "" : "s"} deleted.`);
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : "Unable to delete leads.",
        "error",
      );
    }
  }

  async function changeSelectedStatus(status) {
    try {
      const updated = await updateLeadStatuses(selectedIds, status);
      showToast(`${updated} lead${updated === 1 ? "" : "s"} updated to ${status}.`);
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : "Unable to update lead status.",
        "error",
      );
    }
  }

  return (
    <section className="space-y-5" aria-labelledby="all-leads-heading">
      <div>
        <p className="text-xs font-medium text-slate-500">
          LeadFlow <span className="mx-1.5 text-slate-300">/</span> Pipeline
        </p>
        <h2
          id="all-leads-heading"
          className="mt-2 text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl"
        >
          All Leads
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          {isAdmin
            ? "Review and manage leads across every account."
            : "Manage, organize, and track your business prospects in one place."}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Total Leads"
          value={leads.length}
          note="Saved in this workspace"
          icon={Users}
          tone="blue"
        />
        <KpiCard
          label="Qualified Leads"
          value={qualified}
          note="Ready for sales follow-up"
          icon={Target}
          tone="emerald"
        />
        <KpiCard
          label="Unqualified Leads"
          value={unqualified}
          note="Not a current fit"
          icon={Building2}
          tone="rose"
        />
        <KpiCard
          label="Pending Leads"
          value={pending}
          note="Awaiting review"
          icon={Clock3}
          tone="amber"
        />
      </div>

      <section className="space-y-4 rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm shadow-slate-900/[0.02] sm:p-5">
        <LeadFilters
          locations={locations}
          filters={filters}
          onChange={setFilters}
          onReset={() => setFilters(initialLeadFilters)}
          onAddLead={() => setIsAdding(true)}
          onExport={() => exportLeads(filteredLeads, "filtered-leads")}
        />
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
          <p className="text-[11px] text-slate-500">
            {Object.keys(industryCounts).length} industries · records stored in
            MariaDB
          </p>
          <MoreActionsMenu
            onExportAll={() => exportLeads(leads, "all-leads")}
            onExportFiltered={() =>
              exportLeads(filteredLeads, "filtered-leads")
            }
            onResetFilters={() => setFilters(initialLeadFilters)}
          />
        </div>
      </section>

      <BulkActionToolbar
        selectedCount={selectedIds.length}
        onDelete={() =>
          setDeleteTarget({
            ids: selectedIds,
            names: selectedLeads.map((lead) => lead.businessName),
          })
        }
        onExport={() => exportLeads(selectedLeads, "selected-leads")}
        onChangeStatus={changeSelectedStatus}
        onClear={() => setSelectedIds([])}
      />

      <LeadManagementTable
        leads={leads}
        filters={filters}
        onFiltersChange={setFilters}
        selectedIds={selectedIds}
        onSelectionChange={setSelectedIds}
        onView={setProfileLead}
        onDelete={(lead) =>
          setDeleteTarget({ ids: [lead.id], names: [lead.businessName] })
        }
        isAdmin={isAdmin}
      />

      <p className="px-1 text-[10px] text-slate-400">
        Lead data is stored in MariaDB. Find Leads and enrichment use
        illustrative mock data.
      </p>

      <AddLeadModal
        open={isAdding || Boolean(editingLead)}
        lead={editingLead}
        title={editingLead ? "Edit Lead" : "Add New Lead"}
        onClose={() => {
          setIsAdding(false);
          setEditingLead(null);
        }}
        onSave={saveLead}
      />
      <LeadProfileModal
        lead={profileLead}
        onClose={() => setProfileLead(null)}
        onEdit={(lead) => {
          setEditingLead(lead);
          setProfileLead(null);
        }}
      />
      <DeleteConfirmationModal
        open={Boolean(deleteTarget)}
        leadNames={deleteTarget?.names ?? []}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={deleteSelectedLeads}
      />
      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </section>
  );
}
