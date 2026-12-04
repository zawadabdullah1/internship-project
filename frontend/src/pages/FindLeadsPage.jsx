import React, { useEffect, useMemo, useState } from "react";
import {
  Building2,
  Check,
  Download,
  Search,
  Target,
  Users,
  X,
} from "lucide-react";
import LeadDetailsModal from "../components/leads/LeadDetailsModal.jsx";
import LeadSearchForm, {
  initialSearchCriteria,
} from "../components/leads/LeadSearchForm.jsx";
import SearchFilters from "../components/leads/SearchFilters.jsx";
import SearchHistory from "../components/leads/SearchHistory.jsx";
import SearchResultsTable from "../components/leads/SearchResultsTable.jsx";
import { mockDiscoveryLeads } from "../data/mockDiscoveryLeads.js";
import useLeads from "../hooks/useLeads.js";
import { useAuth } from "../contexts/AuthContext.jsx";
import { searchMockLeads } from "../services/leadSearchService.js";
import {
  loadSearchHistory,
  saveSearchHistory,
} from "../services/searchHistory.js";
import { exportLeadsToCsv } from "../utils/exportLeadsToCsv.js";

const initialFilters = {
  industries: [],
  location: "",
  email: "all",
  website: "all",
  status: "",
  minimumScore: 0,
  maximumScore: 100,
};

function normalizeIdentity(value) {
  return String(value ?? "").trim().toLowerCase();
}

function isLeadAlreadySaved(candidate, savedLeads) {
  const email = normalizeIdentity(candidate.email);
  const website = normalizeIdentity(candidate.website).replace(/\/+$/, "");
  const name = normalizeIdentity(candidate.businessName);
  return savedLeads.some((saved) => {
    const sameEmail = email && normalizeIdentity(saved.email) === email;
    const sameWebsite =
      website &&
      normalizeIdentity(saved.website).replace(/\/+$/, "") === website;
    const sameBusiness =
      name &&
      normalizeIdentity(saved.businessName) === name &&
      normalizeIdentity(saved.industry) === normalizeIdentity(candidate.industry) &&
      normalizeIdentity(saved.location) === normalizeIdentity(candidate.location);
    return Boolean(
      saved.id === candidate.id || sameEmail || sameWebsite || sameBusiness,
    );
  });
}

function SummaryCard({ title, value, note, icon: Icon, tone }) {
  const toneStyles = {
    blue: "bg-blue-50 text-blue-600",
    violet: "bg-violet-50 text-violet-600",
    emerald: "bg-emerald-50 text-emerald-600",
  };
  return (
    <article className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm shadow-slate-900/[0.02]">
      <div>
        <p className="text-[11px] font-medium text-slate-500">{title}</p>
        <p className="mt-1.5 text-xl font-semibold tracking-tight text-slate-900">
          {value.toLocaleString()}
        </p>
        <p className="mt-1 text-[10px] text-slate-400">{note}</p>
      </div>
      <span
        className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${toneStyles[tone]}`}
      >
        <Icon size={17} />
      </span>
    </article>
  );
}

function Toast({ toast, onDismiss }) {
  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(onDismiss, 4200);
    return () => window.clearTimeout(timer);
  }, [toast, onDismiss]);

  if (!toast) return null;
  const isError = toast.type === "error";
  return (
    <div
      role={isError ? "alert" : "status"}
      className={`fixed bottom-5 right-4 z-[80] flex max-w-[calc(100vw-2rem)] items-start gap-3 rounded-xl border px-4 py-3 shadow-lg shadow-slate-900/10 sm:right-6 ${
        isError
          ? "border-rose-200 bg-white text-rose-700"
          : "border-emerald-200 bg-white text-emerald-700"
      }`}
    >
      <span className="mt-0.5">
        {isError ? <X size={16} /> : <Check size={16} />}
      </span>
      <p className="text-xs font-medium leading-5">{toast.message}</p>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="ml-1 rounded p-0.5 opacity-60 transition hover:bg-slate-100 hover:opacity-100"
      >
        <X size={14} />
      </button>
    </div>
  );
}

export default function FindLeadsPage() {
  const { user } = useAuth();
  const [criteria, setCriteria] = useState(initialSearchCriteria);
  const [results, setResults] = useState([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [filters, setFilters] = useState(initialFilters);
  const [selectedIds, setSelectedIds] = useState([]);
  const [selectedLead, setSelectedLead] = useState(null);
  const [toast, setToast] = useState(null);
  const [history, setHistory] = useState(() => loadSearchHistory(user.id));
  const { leads: savedLeads, addLeadsToStore } = useLeads();
  const qualifiedCount = hasSearched
    ? results.filter((lead) => lead.status === "Qualified").length
    : mockDiscoveryLeads.filter((lead) => lead.status === "Qualified").length;

  const filteredResults = useMemo(
    () =>
      results.filter((lead) => {
        const matchesIndustry =
          filters.industries.length === 0 ||
          filters.industries.includes(lead.industry);
        const matchesLocation =
          !filters.location || lead.location === filters.location;
        const matchesEmail =
          filters.email === "all" ||
          lead.hasEmail === (filters.email === "available");
        const matchesWebsite =
          filters.website === "all" ||
          lead.hasWebsite === (filters.website === "available");
        const matchesStatus = !filters.status || lead.status === filters.status;
        const matchesScore =
          lead.leadScore >= filters.minimumScore &&
          lead.leadScore <= filters.maximumScore;
        return (
          matchesIndustry &&
          matchesLocation &&
          matchesEmail &&
          matchesWebsite &&
          matchesStatus &&
          matchesScore
        );
      }),
    [filters, results],
  );

  async function runSearch(searchCriteria = criteria) {
    setIsSearching(true);
    try {
      const foundLeads = await searchMockLeads(searchCriteria);
      setResults(foundLeads);
      setHasSearched(true);
      setSelectedIds([]);
      setFilters(initialFilters);

      const historyItem = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        industry: searchCriteria.industry,
        location: searchCriteria.location.trim(),
        keyword: searchCriteria.keyword.trim(),
        resultCount: foundLeads.length,
        searchedAt: new Date().toISOString(),
        criteria: searchCriteria,
      };
      const updatedHistory = [historyItem, ...history].slice(0, 8);
      saveSearchHistory(updatedHistory, user.id);
      setHistory(updatedHistory);
      setToast({
        type: "success",
        message: `Demo search complete: ${foundLeads.length} matching sample ${
          foundLeads.length === 1 ? "lead" : "leads"
        }. No external sources were contacted.`,
      });
    } catch (error) {
      setToast({
        type: "error",
        message: error instanceof Error ? error.message : "The demo search failed.",
      });
    } finally {
      setIsSearching(false);
    }
  }

  async function addToAllLeads(leads) {
    if (!leads.length) {
      setToast({ type: "error", message: "Select at least one lead first." });
      return;
    }
    try {
      const { added, duplicates } = await addLeadsToStore(leads);
      const message =
        added === 0
          ? `${duplicates} selected ${
              duplicates === 1 ? "lead is" : "leads are"
            } already in All Leads.`
          : `${added} lead${added === 1 ? "" : "s"} added to All Leads${
              duplicates ? ` · ${duplicates} duplicate${duplicates === 1 ? "" : "s"} skipped` : ""
            }.`;
      setToast({ type: "success", message });
    } catch (error) {
      setToast({
        type: "error",
        message:
          error instanceof Error
            ? error.message
            : "Unable to save selected leads.",
      });
    }
  }

  function exportLeads(leads, suffix) {
    if (!leads.length) {
      setToast({ type: "error", message: "There are no leads to export." });
      return;
    }
    const exported = exportLeadsToCsv(
      leads,
      `leadflow-${suffix}-${new Date().toISOString().slice(0, 10)}.csv`,
    );
    if (exported) {
      setToast({
        type: "success",
        message: `${leads.length} sample lead${leads.length === 1 ? "" : "s"} exported to CSV.`,
      });
    }
  }

  const selectedLeads = results.filter((lead) => selectedIds.includes(lead.id));

  return (
    <section className="space-y-5" aria-labelledby="find-leads-heading">
      <div>
        <p className="text-xs font-medium text-slate-500">
          LeadFlow <span className="mx-1.5 text-slate-300">/</span> Discovery
        </p>
        <div className="mt-2 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h2
              id="find-leads-heading"
              className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl"
            >
              Find Leads
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Discover potential business clients and build your sales pipeline.
            </p>
          </div>
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-1 text-[10px] font-medium text-blue-700">
            <span className="size-1.5 rounded-full bg-blue-500" />
            Simulated discovery · mock data only
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <SummaryCard
          title="Available Sample Leads"
          value={mockDiscoveryLeads.length}
          note="Fictional demo records"
          icon={Building2}
          tone="blue"
        />
        <SummaryCard
          title="Search Results"
          value={hasSearched ? results.length : 0}
          note={hasSearched ? "Current simulated search" : "Run a search to begin"}
          icon={Search}
          tone="violet"
        />
        <SummaryCard
          title="Qualified Prospects"
          value={qualifiedCount}
          note={hasSearched ? "In current results" : "Available in sample data"}
          icon={Target}
          tone="emerald"
        />
      </div>

      <LeadSearchForm
        criteria={criteria}
        onChange={setCriteria}
        onSubmit={() => runSearch(criteria)}
        isSearching={isSearching}
      />

      {hasSearched && (
        <section className="space-y-4" aria-label="Lead search results">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Search Results
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                {filteredResults.length} of {results.length} sample leads match
                your filters.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => exportLeads(filteredResults, "filtered-leads")}
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
              >
                <Download size={14} />
                Export Results
              </button>
              <button
                type="button"
                onClick={() => setFilters(initialFilters)}
                className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-600 transition hover:bg-slate-50"
              >
                Clear Filters
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[230px_minmax(0,1fr)]">
            <SearchFilters
              filters={filters}
              onChange={setFilters}
              onReset={() => setFilters(initialFilters)}
            />
            <div className="min-w-0 space-y-3">
              <div className="flex flex-col gap-3 rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm shadow-slate-900/[0.02] sm:flex-row sm:items-center sm:justify-between">
                <p className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
                  <Users size={14} className="text-slate-400" />
                  {selectedIds.length} selected
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={selectedIds.length === 0}
                    onClick={() => addToAllLeads(selectedLeads)}
                    className="inline-flex h-8 items-center justify-center gap-1.5 rounded-md bg-blue-600 px-2.5 text-[10px] font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    <Check size={13} />
                    Add Selected to All Leads
                  </button>
                  <button
                    type="button"
                    disabled={selectedIds.length === 0}
                    onClick={() => exportLeads(selectedLeads, "selected-leads")}
                    className="inline-flex h-8 items-center justify-center gap-1.5 rounded-md border border-slate-200 px-2.5 text-[10px] font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    <Download size={13} />
                    Export Selected
                  </button>
                  <button
                    type="button"
                    disabled={selectedIds.length === 0}
                    onClick={() => setSelectedIds([])}
                    className="inline-flex h-8 items-center justify-center gap-1 rounded-md px-2 text-[10px] font-medium text-slate-500 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    <X size={13} />
                    Clear Selection
                  </button>
                </div>
              </div>

              <SearchResultsTable
                leads={filteredResults}
                selectedIds={selectedIds}
                onSelectionChange={setSelectedIds}
                onViewDetails={setSelectedLead}
              />
            </div>
          </div>
        </section>
      )}

      <SearchHistory
        history={history}
        onRepeat={(previousCriteria) => {
          setCriteria(previousCriteria);
          runSearch(previousCriteria);
        }}
      />

      <p className="rounded-lg border border-slate-200/70 bg-white/70 px-4 py-3 text-[11px] leading-5 text-slate-500">
        Demo notice: all business names and contact details are fictional
        placeholders. Search is simulated locally and does not scrape websites,
        access external directories, or contact businesses.
      </p>

      <LeadDetailsModal
        lead={selectedLead}
        onClose={() => setSelectedLead(null)}
        onAddToAllLeads={(lead) => addToAllLeads([lead])}
        isSaved={
          selectedLead ? isLeadAlreadySaved(selectedLead, savedLeads) : false
        }
      />
      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </section>
  );
}
