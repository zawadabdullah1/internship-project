import { randomUUID } from "node:crypto";

const sortColumns = {
  businessName: "business_name",
  industry: "industry",
  location: "location",
  leadScore: "lead_score",
  dateAdded: "date_added",
};

function normalize(value) {
  return String(value ?? "").trim().toLowerCase();
}

function normalizeWebsite(value) {
  return normalize(value).replace(/\/+$/, "") || null;
}

function mapLead(row) {
  const socialLinks =
    typeof row.social_links === "string"
      ? JSON.parse(row.social_links)
      : row.social_links ?? [];
  return {
    id: row.id,
    businessName: row.business_name,
    industry: row.industry,
    email: row.email ?? "",
    phone: row.phone ?? "",
    website: row.website ?? "",
    location: row.location ?? "",
    description: row.description ?? "",
    leadScore: Number(row.lead_score),
    status: row.status,
    enrichmentStatus: row.enrichment_status,
    enrichmentSource: row.enrichment_source ?? "",
    source: row.source ?? "",
    socialLinks,
    hasEmail: Boolean(row.email),
    hasPhone: Boolean(row.phone),
    hasWebsite: Boolean(row.website),
    hasSocialMedia: socialLinks.length > 0,
    dateAdded: row.date_added,
    lastUpdated: row.last_updated,
    ownerId: row.owner_id ?? null,
    ownerName: row.owner_name ?? "",
    ownerEmail: row.owner_email ?? "",
  };
}

function prepareRecord(lead) {
  const location = lead.location ?? "";
  const email = lead.email ?? "";
  const website = lead.website ?? "";
  return {
    businessName: lead.businessName,
    businessNameNormalized: normalize(lead.businessName),
    industry: lead.industry,
    industryNormalized: normalize(lead.industry),
    email: email || null,
    emailNormalized: normalize(email) || null,
    phone: lead.phone || null,
    website: website || null,
    websiteNormalized: normalizeWebsite(website),
    location,
    locationNormalized: normalize(location),
    description: lead.description || null,
    leadScore: lead.leadScore ?? 0,
    status: lead.status ?? "Pending",
    enrichmentStatus: lead.enrichmentStatus ?? "Not enriched",
    enrichmentSource: lead.enrichmentSource || null,
    source: lead.source || null,
    socialLinks: JSON.stringify(lead.socialLinks ?? []),
  };
}

export async function listLeads(pool, ownerId, filters = {}) {
  const conditions = [];
  const values = [];
  if (ownerId !== null) {
    conditions.push("leads.owner_id = ?");
    values.push(ownerId);
  }
  const search = String(filters.search ?? "").trim();
  if (search) {
    conditions.push(
      "(leads.business_name LIKE ? OR leads.email LIKE ? OR leads.phone LIKE ? OR leads.website LIKE ?)",
    );
    const term = `%${search}%`;
    values.push(term, term, term, term);
  }
  for (const [field, column] of [
    ["industry", "industry"],
    ["location", "location"],
    ["status", "status"],
  ]) {
    const value = String(filters[field] ?? "").trim();
    if (value) {
      conditions.push(`leads.${column} = ?`);
      values.push(value);
    }
  }
  const minimumScore = filters.minimumScore;
  const maximumScore = filters.maximumScore;
  if (minimumScore !== undefined) {
    conditions.push("leads.lead_score >= ?");
    values.push(minimumScore);
  }
  if (maximumScore !== undefined) {
    conditions.push("leads.lead_score <= ?");
    values.push(maximumScore);
  }

  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  const sortBy = sortColumns[filters.sortBy] ?? "date_added";
  const direction = filters.direction === "asc" ? "ASC" : "DESC";
  const page = filters.page;
  const limit = filters.limit;
  const offset = (page - 1) * limit;
  const [rows] = await pool.query(
    `SELECT leads.*, users.name AS owner_name, users.email AS owner_email
     FROM leads LEFT JOIN users ON users.id = leads.owner_id
     ${where} ORDER BY ${sortBy} ${direction}, leads.id ASC LIMIT ? OFFSET ?`,
    [...values, limit, offset],
  );
  const [countRows] = await pool.query(
    `SELECT COUNT(*) AS total FROM leads ${where}`,
    values,
  );
  const total = Number(countRows[0].total);
  return {
    data: rows.map(mapLead),
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  };
}

export async function getLeadById(pool, id, ownerId) {
  const ownerCondition = ownerId === null ? "" : " AND leads.owner_id = ?";
  const values = ownerId === null ? [id] : [id, ownerId];
  const [rows] = await pool.execute(
    `SELECT leads.*, users.name AS owner_name, users.email AS owner_email
     FROM leads LEFT JOIN users ON users.id = leads.owner_id
     WHERE leads.id = ?${ownerCondition}`,
    values,
  );
  return rows.length ? mapLead(rows[0]) : null;
}

export async function createLead(pool, input, ownerId) {
  const record = prepareRecord(input);
  const id = randomUUID();
  const today = new Date().toISOString().slice(0, 10);
  await pool.execute(
    `INSERT INTO leads (
      id, owner_id, business_name, business_name_normalized, industry, industry_normalized,
      email, email_normalized, phone, website, website_normalized, location,
      location_normalized, description, lead_score, status, enrichment_status,
      enrichment_source, source, social_links, date_added, last_updated
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      ownerId,
      record.businessName,
      record.businessNameNormalized,
      record.industry,
      record.industryNormalized,
      record.email,
      record.emailNormalized,
      record.phone,
      record.website,
      record.websiteNormalized,
      record.location,
      record.locationNormalized,
      record.description,
      record.leadScore,
      record.status,
      record.enrichmentStatus,
      record.enrichmentSource,
      record.source,
      record.socialLinks,
      today,
      today,
    ],
  );
  return getLeadById(pool, id, ownerId);
}

export async function updateLead(pool, id, ownerId, updates) {
  const current = await getLeadById(pool, id, ownerId);
  if (!current) return null;
  const record = prepareRecord({ ...current, ...updates });
  const ownerCondition = ownerId === null ? "" : " AND owner_id = ?";
  const values = [
    record.businessName,
    record.businessNameNormalized,
    record.industry,
    record.industryNormalized,
    record.email,
    record.emailNormalized,
    record.phone,
    record.website,
    record.websiteNormalized,
    record.location,
    record.locationNormalized,
    record.description,
    record.leadScore,
    record.status,
    record.enrichmentStatus,
    record.enrichmentSource,
    record.source,
    record.socialLinks,
    new Date().toISOString().slice(0, 10),
    id,
  ];
  if (ownerId !== null) values.push(ownerId);
  await pool.execute(
    `UPDATE leads SET
      business_name = ?, business_name_normalized = ?, industry = ?,
      industry_normalized = ?, email = ?, email_normalized = ?, phone = ?,
      website = ?, website_normalized = ?, location = ?, location_normalized = ?,
      description = ?, lead_score = ?, status = ?, enrichment_status = ?,
      enrichment_source = ?, source = ?, social_links = ?, last_updated = ?
     WHERE id = ?${ownerCondition}`,
    values,
  );
  return getLeadById(pool, id, ownerId);
}

export async function deleteLead(pool, id, ownerId) {
  const ownerCondition = ownerId === null ? "" : " AND owner_id = ?";
  const values = ownerId === null ? [id] : [id, ownerId];
  const [result] = await pool.execute(
    `DELETE FROM leads WHERE id = ?${ownerCondition}`,
    values,
  );
  return result.affectedRows > 0;
}

export async function deleteLeads(pool, ids, ownerId) {
  if (!ids.length) return 0;
  const ownerCondition = ownerId === null ? "" : "owner_id = ? AND ";
  const values = ownerId === null ? [ids] : [ownerId, ids];
  const [result] = await pool.query(
    `DELETE FROM leads WHERE ${ownerCondition}id IN (?)`,
    values,
  );
  return result.affectedRows;
}

export async function updateLeadStatuses(pool, ids, status, ownerId) {
  if (!ids.length) return 0;
  const ownerCondition = ownerId === null ? "" : " AND owner_id = ?";
  const values = [status, new Date().toISOString().slice(0, 10)];
  if (ownerId !== null) values.push(ownerId);
  values.push(ids);
  const [result] = await pool.query(
    `UPDATE leads SET status = ?, last_updated = ? WHERE 1 = 1${ownerCondition} AND id IN (?)`,
    values,
  );
  return result.affectedRows;
}

export async function getLeadStats(pool, ownerId) {
  const ownerCondition = ownerId === null ? "" : " WHERE owner_id = ?";
  const values = ownerId === null ? [] : [ownerId];
  const [rows] = await pool.query(
    `SELECT
      COUNT(*) AS total,
      SUM(status = 'Qualified') AS qualified,
      SUM(status = 'Unqualified') AS unqualified,
      SUM(status = 'Pending') AS pending
     FROM leads${ownerCondition}`,
    values,
  );
  return Object.fromEntries(
    Object.entries(rows[0]).map(([key, value]) => [key, Number(value ?? 0)]),
  );
}

export { mapLead, sortColumns };
