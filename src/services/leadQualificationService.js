import { leadIndustries } from "../data/leadOptions.js";

const relevantIndustries = new Set(
  [...leadIndustries.filter((industry) => industry !== "Other"), "Restaurants"].map(
    (industry) => industry.trim().toLowerCase(),
  ),
);

function isValidBusinessEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || "").trim());
}

function hasValidWebsite(website) {
  if (!String(website || "").trim()) return false;
  try {
    const url = new URL(
      /^https?:\/\//i.test(website.trim()) ? website.trim() : `https://${website.trim()}`,
    );
    return Boolean(url.hostname.includes("."));
  } catch {
    return false;
  }
}

export function getQualificationCategory(score) {
  if (score >= 80) return "High Potential";
  if (score >= 50) return "Medium Potential";
  return "Low Potential";
}

export function getQualificationStatus(score) {
  if (score >= 80) return "Qualified";
  if (score >= 50) return "Pending";
  return "Unqualified";
}

export function calculateLeadQualification(lead) {
  const criteria = [
    {
      key: "email",
      label: "Valid business email",
      earned: isValidBusinessEmail(lead.email),
    },
    {
      key: "website",
      label: "Business website",
      earned: hasValidWebsite(lead.website),
    },
    {
      key: "completeProfile",
      label: "Complete business profile",
      earned: [
        lead.businessName,
        lead.industry,
        lead.location,
        lead.description,
      ].every((value) => Boolean(String(value || "").trim())),
    },
    {
      key: "industry",
      label: "Relevant industry",
      earned: relevantIndustries.has(
        String(lead.industry || "").trim().toLowerCase(),
      ),
    },
    {
      key: "phone",
      label: "Business phone",
      earned: Boolean(String(lead.phone || "").trim()),
    },
  ];
  const score = criteria.reduce(
    (total, criterion) => total + (criterion.earned ? 20 : 0),
    0,
  );

  return {
    score,
    category: getQualificationCategory(score),
    status: getQualificationStatus(score),
    criteria,
  };
}
