const ENRICHMENT_DELAY_MS = 650;
const MAX_FIELDS_PER_RUN = 3;
const REQUIRED_FIELDS = [
  "email",
  "phone",
  "website",
  "location",
  "description",
  "socialLinks",
];

function createSlug(value) {
  return String(value || "sample-business")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function createDemoPhone(lead) {
  const identifier = String(lead.id || lead.businessName)
    .split("")
    .reduce((total, character) => total + character.charCodeAt(0), 0);
  return `+1 (202) 555-01${String(identifier % 100).padStart(2, "0")}`;
}

export function getEnrichmentCategory(status) {
  const normalized = String(status || "").trim().toLowerCase();
  if (normalized === "enriched" || normalized === "fully enriched") {
    return "fully";
  }
  if (normalized === "partially enriched" || normalized === "partial") {
    return "partial";
  }
  return "pending";
}

export function getEnrichmentLabel(status) {
  const category = getEnrichmentCategory(status);
  if (category === "fully") return "Fully enriched";
  if (category === "partial") return "Partially enriched";
  return "Pending";
}

export async function simulateLeadEnrichment(lead) {
  await new Promise((resolve) => window.setTimeout(resolve, ENRICHMENT_DELAY_MS));

  const slug = createSlug(lead.businessName);
  const candidates = {
    email: `hello@${slug}.example`,
    phone: createDemoPhone(lead),
    website: `https://${slug}.example`,
    location: "Sample location (simulated)",
    description: `${lead.businessName} is a fictional business profile used for the LeadFlow enrichment demo.`,
    socialLinks: [
      {
        platform: "LinkedIn",
        url: `https://linkedin.example/company/${slug}`,
      },
      {
        platform: "Facebook",
        url: `https://facebook.example/${slug}`,
      },
    ],
  };
  const updates = {};
  const updatedFields = [];

  for (const [field, value] of Object.entries(candidates)) {
    const currentValue = lead[field];
    const hasValue = Array.isArray(currentValue)
      ? currentValue.length > 0
      : Boolean(String(currentValue || "").trim());
    if (!hasValue && updatedFields.length < MAX_FIELDS_PER_RUN) {
      updates[field] = value;
      updatedFields.push(field);
    }
  }

  const email = updates.email ?? lead.email;
  const phone = updates.phone ?? lead.phone;
  const website = updates.website ?? lead.website;
  const socialLinks = updates.socialLinks ?? lead.socialLinks;

  updates.hasEmail = Boolean(email);
  updates.hasPhone = Boolean(phone);
  updates.hasWebsite = Boolean(website);
  updates.hasSocialMedia =
    Boolean(lead.hasSocialMedia) ||
    (Array.isArray(socialLinks) && socialLinks.length > 0);
  const updatedLead = { ...lead, ...updates };
  const isComplete = REQUIRED_FIELDS.every((field) => {
    const value = updatedLead[field];
    return Array.isArray(value)
      ? value.length > 0
      : Boolean(String(value || "").trim());
  });
  updates.enrichmentStatus = isComplete
    ? "Enriched"
    : updatedFields.length
      ? "Partially enriched"
      : lead.enrichmentStatus || "Not enriched";
  updates.enrichmentSource = "Simulated mock data";

  return {
    updates,
    updatedFields,
    enrichmentStatus: updates.enrichmentStatus,
  };
}
