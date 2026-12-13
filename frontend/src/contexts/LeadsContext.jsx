import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useAuth } from "./AuthContext.jsx";
import { apiRequest, ApiError } from "../services/apiClient.js";

const LeadsContext = createContext(null);

async function fetchAllLeads() {
  const limit = 250;
  const firstPage = await apiRequest(`/leads?page=1&limit=${limit}`);
  const leads = [...firstPage.data];
  for (let page = 2; page <= firstPage.pagination.pages; page += 1) {
    const result = await apiRequest(`/leads?page=${page}&limit=${limit}`);
    leads.push(...result.data);
  }
  return leads;
}

function isDuplicateError(error) {
  return error instanceof ApiError && error.status === 409;
}

function pickLeadFields(lead) {
  const allowedFields = [
    "businessName",
    "industry",
    "email",
    "phone",
    "website",
    "location",
    "description",
    "leadScore",
    "status",
    "enrichmentStatus",
    "enrichmentSource",
    "source",
    "socialLinks",
  ];
  return Object.fromEntries(
    allowedFields
      .filter((field) => Object.hasOwn(lead, field))
      .map((field) => [field, lead[field]]),
  );
}

export function LeadsProvider({ children }) {
  const { user, invalidateSession } = useAuth();
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const refresh = useCallback(
    async ({ silent = false } = {}) => {
      if (!user) {
        setLeads([]);
        setLoading(false);
        setLoadError("");
        return;
      }

      if (!silent) setLoading(true);
      setLoadError("");
      try {
        setLeads(await fetchAllLeads());
      } catch (error) {
        if (error.status === 401) invalidateSession();
        const message =
          error instanceof Error ? error.message : "Unable to load your leads.";
        setLoadError(message);
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [user, invalidateSession],
  );

  useEffect(() => {
    let active = true;
    if (!user) {
      setLeads([]);
      setLoading(false);
      setLoadError("");
      return undefined;
    }
    setLoading(true);
    setLoadError("");
    fetchAllLeads()
      .then((result) => {
        if (active) setLeads(result);
      })
      .catch((error) => {
        if (!active) return;
        if (error.status === 401) invalidateSession();
        setLoadError(
          error instanceof Error ? error.message : "Unable to load your leads.",
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user?.id, invalidateSession]);

  const runRequest = useCallback(
    async (operation) => {
      try {
        return await operation();
      } catch (error) {
        if (error.status === 401) invalidateSession();
        throw error;
      }
    },
    [invalidateSession],
  );

  const addLeadsToStore = useCallback(
    async (newLeads) => {
      let added = 0;
      let duplicates = 0;
      for (const lead of newLeads) {
        try {
          const result = await runRequest(() =>
            apiRequest("/leads", {
              method: "POST",
              body: pickLeadFields(lead),
            }),
          );
          setLeads((current) => [result.data, ...current]);
          added += 1;
        } catch (error) {
          if (isDuplicateError(error)) {
            duplicates += 1;
            continue;
          }
          throw error;
        }
      }
      return { added, duplicates };
    },
    [runRequest],
  );

  const createLeadInStore = useCallback(
    async (lead) => {
      try {
        const result = await runRequest(() =>
          apiRequest("/leads", {
            method: "POST",
            body: pickLeadFields(lead),
          }),
        );
        setLeads((current) => [result.data, ...current]);
        return { lead: result.data, duplicate: false };
      } catch (error) {
        if (isDuplicateError(error)) return { lead: null, duplicate: true };
        throw error;
      }
    },
    [runRequest],
  );

  const updateLeadInStore = useCallback(
    async (id, updates) => {
      try {
        const result = await runRequest(() =>
          apiRequest(`/leads/${encodeURIComponent(id)}`, {
            method: "PATCH",
            body: pickLeadFields(updates),
          }),
        );
        setLeads((current) =>
          current.map((lead) => (lead.id === id ? result.data : lead)),
        );
        return { lead: result.data, duplicate: false };
      } catch (error) {
        if (isDuplicateError(error)) return { lead: null, duplicate: true };
        throw error;
      }
    },
    [runRequest],
  );

  const deleteLeadsFromStore = useCallback(
    async (ids) => {
      const result = await runRequest(() =>
        apiRequest("/leads/bulk-delete", {
          method: "POST",
          body: { ids },
        }),
      );
      setLeads((current) => current.filter((lead) => !ids.includes(lead.id)));
      return result.deleted;
    },
    [runRequest],
  );

  const updateLeadStatuses = useCallback(
    async (ids, status) => {
      const result = await runRequest(() =>
        apiRequest("/leads/bulk-status", {
          method: "PATCH",
          body: { ids, status },
        }),
      );
      const updatedIds = new Set(ids);
      const today = new Date().toISOString().slice(0, 10);
      setLeads((current) =>
        current.map((lead) =>
          updatedIds.has(lead.id)
            ? { ...lead, status, lastUpdated: today }
            : lead,
        ),
      );
      return result.updated;
    },
    [runRequest],
  );

  const updateLeadQualifications = useCallback(
    async (items) => {
      const result = await runRequest(() =>
        apiRequest("/leads/qualification/bulk", {
          method: "POST",
          body: { ids: items.map((item) => item.id) },
        }),
      );
      const updatedById = new Map(
        result.data.map(({ lead }) => [lead.id, lead]),
      );
      setLeads((current) =>
        current.map((lead) => updatedById.get(lead.id) ?? lead),
      );
      return result.updated;
    },
    [runRequest],
  );

  const enrichLeadInStore = useCallback(
    async (id) => {
      const result = await runRequest(() =>
        apiRequest(`/leads/${encodeURIComponent(id)}/enrichment`, {
          method: "POST",
        }),
      );
      setLeads((current) =>
        current.map((lead) => (lead.id === id ? result.data : lead)),
      );
      return result;
    },
    [runRequest],
  );

  const value = useMemo(
    () => ({
      leads,
      loading,
      loadError,
      refresh,
      addLeadsToStore,
      createLeadInStore,
      updateLeadInStore,
      deleteLeadsFromStore,
      updateLeadStatuses,
      updateLeadQualifications,
      enrichLeadInStore,
    }),
    [
      leads,
      loading,
      loadError,
      refresh,
      addLeadsToStore,
      createLeadInStore,
      updateLeadInStore,
      deleteLeadsFromStore,
      updateLeadStatuses,
      updateLeadQualifications,
      enrichLeadInStore,
    ],
  );

  return <LeadsContext.Provider value={value}>{children}</LeadsContext.Provider>;
}

export function useLeads() {
  const context = useContext(LeadsContext);
  if (!context) throw new Error("useLeads must be used inside LeadsProvider.");
  return context;
}
