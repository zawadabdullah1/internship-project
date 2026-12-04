const allowedStatuses = new Set([
  "Pending",
  "Qualified",
  "Unqualified",
  "New",
  "Review",
  "Enriched",
]);
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const leadIdPattern = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,63}$/;

export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function readText(value, field, maximumLength, { required = false } = {}) {
  if (value == null || value === "") {
    if (required) throw new ApiError(400, `${field} is required.`);
    return null;
  }
  if (typeof value !== "string" || value.trim().length > maximumLength) {
    throw new ApiError(400, `${field} must be a string of at most ${maximumLength} characters.`);
  }
  const normalized = value.trim();
  if (required && !normalized) throw new ApiError(400, `${field} is required.`);
  return normalized || null;
}

export function validateLeadInput(input, { partial = false } = {}) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new ApiError(400, "A lead object is required.");
  }
  if (partial) {
    const allowedFields = new Set([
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
    ]);
    if (Object.keys(input).some((key) => !allowedFields.has(key))) {
      throw new ApiError(400, "The lead contains unsupported fields.");
    }
    if (!Object.keys(input).length) throw new ApiError(400, "At least one field is required.");
  }

  const value = (key, field, max, options = {}) =>
    input[key] === undefined && partial
      ? undefined
      : readText(input[key], field, max, options);
  const result = {
    businessName: value("businessName", "Business name", 200, {
      required: !partial,
    }),
    industry: value("industry", "Industry", 120, { required: !partial }),
    email: value("email", "Email", 320),
    phone: value("phone", "Phone", 80),
    website: value("website", "Website", 512),
    location: value("location", "Location", 255),
    description: value("description", "Description", 10000),
    source: value("source", "Source", 120),
    enrichmentStatus: value(
      "enrichmentStatus",
      "Enrichment status",
      32,
    ),
    enrichmentSource: value(
      "enrichmentSource",
      "Enrichment source",
      120,
    ),
  };

  if (result.email && !emailPattern.test(result.email)) {
    throw new ApiError(400, "Email must be a valid email address.");
  }
  if (result.website) {
    try {
      const website = /^https?:\/\//i.test(result.website)
        ? result.website
        : `https://${result.website}`;
      const url = new URL(website);
      if (!url.hostname.includes(".")) throw new Error("Invalid hostname.");
    } catch {
      throw new ApiError(400, "Website must be a valid URL or domain.");
    }
  }
  if (input.leadScore !== undefined || !partial) {
    const score = input.leadScore ?? 0;
    if (!Number.isInteger(score) || score < 0 || score > 100) {
      throw new ApiError(400, "Lead score must be an integer from 0 to 100.");
    }
    result.leadScore = score;
  }
  if (input.status !== undefined || !partial) {
    const status = input.status ?? "Pending";
    if (!allowedStatuses.has(status)) {
      throw new ApiError(400, "Lead status is not supported.");
    }
    result.status = status;
  }
  if (input.socialLinks !== undefined || !partial) {
    const socialLinks = input.socialLinks ?? [];
    if (!Array.isArray(socialLinks) || socialLinks.length > 20) {
      throw new ApiError(400, "Social links must be an array with at most 20 entries.");
    }
    result.socialLinks = socialLinks;
  }

  return Object.fromEntries(
    Object.entries(result).filter(([, fieldValue]) => fieldValue !== undefined),
  );
}

export function validateLeadId(id) {
  if (!leadIdPattern.test(id)) throw new ApiError(400, "Lead ID is invalid.");
}
