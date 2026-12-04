function slugify(name) {
  return String(name || "sample-business")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function isPresent(value) {
  return Array.isArray(value)
    ? value.length > 0
    : Boolean(String(value ?? "").trim());
}

export function simulateEnrichment(lead) {
  const slug = slugify(lead.businessName);
  const candidates = {
    email: `hello@${slug}.example`,
    phone: "+1 (202) 555-0100",
    website: `https://${slug}.example`,
    location: "Sample location (simulated)",
    description: `${lead.businessName} is a fictional profile updated for demonstration.`,
    socialLinks: [
      { platform: "LinkedIn", url: `https://linkedin.example/company/${slug}` },
      { platform: "Facebook", url: `https://facebook.example/${slug}` },
    ],
  };
  const updates = {};
  const updatedFields = [];

  for (const [field, value] of Object.entries(candidates)) {
    if (!isPresent(lead[field]) && updatedFields.length < 3) {
      updates[field] = value;
      updatedFields.push(field);
    }
  }

  const enrichedLead = { ...lead, ...updates };
  const complete = Object.keys(candidates).every((field) =>
    isPresent(enrichedLead[field]),
  );
  updates.enrichmentStatus = complete
    ? "Enriched"
    : updatedFields.length
      ? "Partially enriched"
      : lead.enrichmentStatus || "Not enriched";
  updates.enrichmentSource = "Simulated mock data";
  return { updates, updatedFields, enrichmentStatus: updates.enrichmentStatus };
}
