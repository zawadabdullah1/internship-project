import { randomUUID } from "node:crypto";
import { Router } from "express";
import {
  createLead,
  deleteLead,
  deleteLeads,
  getLeadById,
  getLeadStats,
  listLeads,
  updateLead,
  updateLeadStatuses,
} from "../services/leadRepository.js";
import { simulateEnrichment } from "../services/enrichment.js";
import { calculateQualification } from "../services/qualification.js";
import { ApiError, validateLeadId, validateLeadInput } from "../services/leadValidation.js";

const bulkStatuses = new Set(["Qualified", "Unqualified", "Pending"]);
const sortFields = new Set([
  "businessName",
  "industry",
  "location",
  "leadScore",
  "dateAdded",
]);

function integerQuery(value, name, fallback, maximum) {
  if (value === undefined) return fallback;
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < 0 || parsed > maximum) {
    throw new ApiError(400, `${name} must be an integer from 0 to ${maximum}.`);
  }
  return parsed;
}

function readIds(value) {
  if (
    !Array.isArray(value) ||
    value.length === 0 ||
    value.length > 500 ||
    value.some((id) => typeof id !== "string")
  ) {
    throw new ApiError(400, "Provide between 1 and 500 lead IDs.");
  }
  value.forEach(validateLeadId);
  return [...new Set(value)];
}

function parseLeadFilters(query) {
  const page = integerQuery(query.page, "page", 1, 100000);
  if (page < 1) throw new ApiError(400, "page must be at least 1.");
  const limit = integerQuery(query.limit, "limit", 50, 250);
  if (limit < 1) throw new ApiError(400, "limit must be at least 1.");
  const minimumScore =
    query.minimumScore === undefined
      ? undefined
      : integerQuery(query.minimumScore, "minimumScore", 0, 100);
  const maximumScore =
    query.maximumScore === undefined
      ? undefined
      : integerQuery(query.maximumScore, "maximumScore", 100, 100);
  if (
    minimumScore !== undefined &&
    maximumScore !== undefined &&
    minimumScore > maximumScore
  ) {
    throw new ApiError(400, "minimumScore cannot exceed maximumScore.");
  }
  if (query.sortBy && !sortFields.has(query.sortBy)) {
    throw new ApiError(400, "sortBy is not supported.");
  }
  if (query.direction && !["asc", "desc"].includes(query.direction)) {
    throw new ApiError(400, "direction must be asc or desc.");
  }
  return {
    search: query.search,
    industry: query.industry,
    location: query.location,
    status: query.status,
    minimumScore,
    maximumScore,
    page,
    limit,
    sortBy: query.sortBy,
    direction: query.direction,
  };
}

export function createLeadRouter({ poolProvider } = {}) {
  if (typeof poolProvider !== "function") {
    throw new TypeError("A database pool provider is required.");
  }

  const router = Router();

  router.get("/", async (request, response) => {
    const filters = parseLeadFilters(request.query);
    const ownerId = request.user.role === "admin" ? null : request.user.id;
    response.json(await listLeads(poolProvider(), ownerId, filters));
  });

  router.get("/stats", async (request, response) => {
    const ownerId = request.user.role === "admin" ? null : request.user.id;
    response.json(await getLeadStats(poolProvider(), ownerId));
  });

  router.post("/", async (request, response) => {
    const input = validateLeadInput(request.body);
    const lead = await createLead(poolProvider(), input, request.user.id);
    response.status(201).json({ data: lead });
  });

  router.post("/bulk-delete", async (request, response) => {
    const ids = readIds(request.body?.ids);
    const ownerId = request.user.role === "admin" ? null : request.user.id;
    response.json({
      deleted: await deleteLeads(poolProvider(), ids, ownerId),
    });
  });

  router.patch("/bulk-status", async (request, response) => {
    const ids = readIds(request.body?.ids);
    const ownerId = request.user.role === "admin" ? null : request.user.id;
    const { status } = request.body;
    if (!bulkStatuses.has(status)) {
      throw new ApiError(400, "Bulk status must be Qualified, Unqualified, or Pending.");
    }
    response.json({
      updated: await updateLeadStatuses(
        poolProvider(),
        ids,
        status,
        ownerId,
      ),
    });
  });

  router.post("/qualification/bulk", async (request, response) => {
    const ids = readIds(request.body?.ids);
    const pool = poolProvider();
    const ownerId = request.user.role === "admin" ? null : request.user.id;
    const results = [];
    for (const id of ids) {
      const lead = await getLeadById(pool, id, ownerId);
      if (!lead) continue;
      const qualification = calculateQualification(lead);
      const updatedLead = await updateLead(
        pool,
        id,
        ownerId,
        {
          leadScore: qualification.score,
          status: qualification.status,
        },
      );
      results.push({ lead: updatedLead, ...qualification });
    }
    response.json({ updated: results.length, data: results });
  });

  router.get("/:id", async (request, response) => {
    validateLeadId(request.params.id);
    const ownerId = request.user.role === "admin" ? null : request.user.id;
    const lead = await getLeadById(
      poolProvider(),
      request.params.id,
      ownerId,
    );
    if (!lead) throw new ApiError(404, "Lead not found.");
    response.json({ data: lead });
  });

  router.patch("/:id", async (request, response) => {
    validateLeadId(request.params.id);
    const updates = validateLeadInput(request.body, { partial: true });
    const pool = poolProvider();
    const ownerId = request.user.role === "admin" ? null : request.user.id;
    const updated = await updateLead(
      pool,
      request.params.id,
      ownerId,
      updates,
    );
    if (!updated) throw new ApiError(404, "Lead not found.");
    if (
      request.user.role === "admin" &&
      updated.ownerId &&
      updated.ownerId !== request.user.id &&
      typeof pool.execute === "function"
    ) {
      await pool.execute(
        "INSERT INTO notifications (id, user_id, title, message) VALUES (?, ?, ?, ?)",
        [
          randomUUID(),
          updated.ownerId,
          "Lead updated by administrator",
          `An administrator updated "${updated.businessName}" (Status: ${updated.status}, Score: ${updated.leadScore}).`,
        ],
      );
    }
    response.json({ data: updated });
  });

  router.delete("/:id", async (request, response) => {
    validateLeadId(request.params.id);
    const ownerId = request.user.role === "admin" ? null : request.user.id;
    const deleted = await deleteLead(
      poolProvider(),
      request.params.id,
      ownerId,
    );
    if (!deleted) throw new ApiError(404, "Lead not found.");
    response.status(204).end();
  });

  router.post("/:id/qualification", async (request, response) => {
    validateLeadId(request.params.id);
    const pool = poolProvider();
    const ownerId = request.user.role === "admin" ? null : request.user.id;
    const lead = await getLeadById(pool, request.params.id, ownerId);
    if (!lead) throw new ApiError(404, "Lead not found.");
    const qualification = calculateQualification(lead);
    const updated = await updateLead(pool, lead.id, ownerId, {
      leadScore: qualification.score,
      status: qualification.status,
    });
    response.json({ data: updated, qualification });
  });

  router.post("/:id/enrichment", async (request, response) => {
    validateLeadId(request.params.id);
    const pool = poolProvider();
    const ownerId = request.user.role === "admin" ? null : request.user.id;
    const lead = await getLeadById(pool, request.params.id, ownerId);
    if (!lead) throw new ApiError(404, "Lead not found.");
    const enrichment = simulateEnrichment(lead);
    const updated = await updateLead(
      pool,
      lead.id,
      ownerId,
      enrichment.updates,
    );
    response.json({ data: updated, ...enrichment });
  });

  return router;
}
