import { recentLeads } from "../data/recentLeads.js";

const STORAGE_KEY = "leadflow.allLeads.v1";
const CHANGE_EVENT = "leadflow:leads-changed";
const seededLeads = getSeedLeads();
let cachedSerializedLeads = null;
let cachedLeads = seededLeads;

function normalizeText(value) {
  return String(value ?? "").trim().toLowerCase();
}

function isDuplicateLead(candidate, existing) {
  const candidateEmail = normalizeText(candidate.email);
  const candidateWebsite = normalizeText(candidate.website).replace(/\/+$/, "");
  const candidateName = normalizeText(candidate.businessName);

  return existing.some((lead) => {
    const sameEmail =
      candidateEmail && normalizeText(lead.email) === candidateEmail;
    const sameWebsite =
      candidateWebsite &&
      normalizeText(lead.website).replace(/\/+$/, "") === candidateWebsite;
    const sameFallback =
      candidateName &&
      normalizeText(lead.businessName) === candidateName &&
      normalizeText(lead.industry) === normalizeText(candidate.industry) &&
      normalizeText(lead.location) === normalizeText(candidate.location);

    return Boolean(sameEmail || sameWebsite || sameFallback);
  });
}

function persistLeads(leads) {
  const serializedLeads = JSON.stringify(leads);
  window.localStorage.setItem(STORAGE_KEY, serializedLeads);
  cachedSerializedLeads = serializedLeads;
  cachedLeads = leads;
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function getSeedLeads() {
  return recentLeads.map((lead) => ({
    id: lead.id,
    businessName: lead.name,
    industry: lead.industry,
    email: lead.email,
    phone: "",
    website: "",
    location: lead.location,
    leadScore: lead.score,
    status: lead.status === "Qualified" ? "Qualified" : "Pending",
    hasEmail: Boolean(lead.email),
    hasPhone: false,
    hasWebsite: false,
    hasSocialMedia: false,
    enrichmentStatus: lead.status === "Enriched" ? "Enriched" : "Not enriched",
    description: "Fictional sample record carried over from the dashboard.",
    source: "Dashboard sample data",
    dateAdded: "2026-11-20",
    lastUpdated: "2026-11-20",
  }));
}

function normalizeStoredLead(lead) {
  const dashboardSample = recentLeads.find(
    (sample) => sample.name === lead.businessName || sample.id === lead.id,
  );
  return {
    ...lead,
    hasEmail: lead.hasEmail ?? Boolean(lead.email),
    hasPhone: lead.hasPhone ?? Boolean(lead.phone),
    hasWebsite: lead.hasWebsite ?? Boolean(lead.website),
    hasSocialMedia: lead.hasSocialMedia ?? false,
    enrichmentStatus:
      lead.enrichmentStatus ??
      (dashboardSample?.status === "Enriched" ? "Enriched" : "Not enriched"),
    lastUpdated: lead.lastUpdated ?? lead.dateAdded ?? "",
  };
}

export function getAllLeads() {
  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (stored === cachedSerializedLeads) return cachedLeads;
  if (stored === null) {
    cachedSerializedLeads = null;
    cachedLeads = seededLeads;
    return cachedLeads;
  }

  try {
    const storedLeads = JSON.parse(stored);
    if (!Array.isArray(storedLeads)) {
      throw new Error("Stored lead data must be an array.");
    }
    const leads = storedLeads.map(normalizeStoredLead);
    cachedSerializedLeads = stored;
    cachedLeads = leads;
    return cachedLeads;
  } catch (error) {
    throw new Error("Unable to read saved LeadFlow leads from localStorage.", {
      cause: error,
    });
  }
}

export function subscribeToLeads(callback) {
  window.addEventListener(CHANGE_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(CHANGE_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

export function addLeadsToStore(newLeads) {
  const currentLeads = getAllLeads();
  const uniqueLeads = [];
  let duplicates = 0;
  for (const lead of newLeads) {
    if (
      currentLeads.some((existing) => existing.id === lead.id) ||
      isDuplicateLead(lead, [...currentLeads, ...uniqueLeads])
    ) {
      duplicates += 1;
    } else {
      uniqueLeads.push(lead);
    }
  }
  const updatedLeads = [...uniqueLeads, ...currentLeads];

  if (uniqueLeads.length) persistLeads(updatedLeads);

  return {
    added: uniqueLeads.length,
    duplicates,
  };
}

export function createLeadInStore(lead) {
  const currentLeads = getAllLeads();
  if (isDuplicateLead(lead, currentLeads)) {
    return { lead: null, duplicate: true };
  }

  const newLead = {
    ...lead,
    id: lead.id || `LF-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
  };
  persistLeads([newLead, ...currentLeads]);
  return { lead: newLead, duplicate: false };
}

export function updateLeadInStore(id, updates) {
  const currentLeads = getAllLeads();
  const currentLead = currentLeads.find((lead) => lead.id === id);
  if (!currentLead) {
    throw new Error("This lead no longer exists. Refresh and try again.");
  }

  const updatedLead = {
    ...currentLead,
    ...updates,
    id: currentLead.id,
    lastUpdated: new Date().toISOString().slice(0, 10),
  };
  const otherLeads = currentLeads.filter((lead) => lead.id !== id);
  if (isDuplicateLead(updatedLead, otherLeads)) {
    return { lead: null, duplicate: true };
  }

  persistLeads(
    currentLeads.map((lead) => (lead.id === id ? updatedLead : lead)),
  );
  return { lead: updatedLead, duplicate: false };
}

export function deleteLeadsFromStore(ids) {
  const selectedIds = new Set(ids);
  const currentLeads = getAllLeads();
  const updatedLeads = currentLeads.filter((lead) => !selectedIds.has(lead.id));
  const deleted = currentLeads.length - updatedLeads.length;
  if (deleted) persistLeads(updatedLeads);
  return deleted;
}

export function updateLeadStatuses(ids, status) {
  const selectedIds = new Set(ids);
  const currentLeads = getAllLeads();
  let updated = 0;
  const today = new Date().toISOString().slice(0, 10);
  const updatedLeads = currentLeads.map((lead) => {
    if (!selectedIds.has(lead.id)) return lead;
    updated += 1;
    return { ...lead, status, lastUpdated: today };
  });
  if (updated) persistLeads(updatedLeads);
  return updated;
}

export function updateLeadQualifications(qualifications) {
  const currentLeads = getAllLeads();
  const updatesById = new Map(
    qualifications.map(({ id, ...updates }) => [id, updates]),
  );
  const missingIds = [...updatesById.keys()].filter(
    (id) => !currentLeads.some((lead) => lead.id === id),
  );
  if (missingIds.length) {
    throw new Error("One or more leads no longer exist. Refresh and try again.");
  }

  const today = new Date().toISOString().slice(0, 10);
  const updatedLeads = currentLeads.map((lead) => {
    const updates = updatesById.get(lead.id);
    return updates
      ? { ...lead, ...updates, id: lead.id, lastUpdated: today }
      : lead;
  });
  if (updatesById.size) persistLeads(updatedLeads);
  return updatesById.size;
}
