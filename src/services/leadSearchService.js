import { mockDiscoveryLeads } from "../data/mockDiscoveryLeads.js";

export async function searchMockLeads(criteria) {
  await new Promise((resolve) => window.setTimeout(resolve, 650));

  const keyword = criteria.keyword.trim().toLowerCase();
  const location = criteria.location.trim().toLowerCase();

  return mockDiscoveryLeads
    .filter((lead) => !criteria.industry || lead.industry === criteria.industry)
    .filter((lead) => !location || lead.location.toLowerCase().includes(location))
    .filter((lead) => {
      if (!keyword) return true;
      const searchableText = [
        lead.businessName,
        lead.industry,
        lead.location,
        lead.description,
      ]
        .join(" ")
        .toLowerCase();
      return keyword
        .split(/\s+/)
        .filter(Boolean)
        .some((word) => searchableText.includes(word));
    })
    .filter((lead) => !criteria.hasEmail || lead.hasEmail)
    .filter((lead) => !criteria.hasPhone || lead.hasPhone)
    .filter((lead) => !criteria.hasWebsite || lead.hasWebsite)
    .filter((lead) => !criteria.hasSocialMedia || lead.hasSocialMedia)
    .slice(0, Number(criteria.maximumLeads))
    .map((lead) => ({
      ...lead,
      source: criteria.source,
      enrichmentStatus: "Not enriched",
      lastUpdated: lead.dateAdded,
    }));
}
