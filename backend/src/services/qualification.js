const relevantIndustries = new Set([
  "clothing & fashion",
  "e-commerce",
  "restaurants & food",
  "real estate",
  "healthcare",
  "education",
  "technology",
  "digital marketing",
  "manufacturing",
  "retail",
  "beauty & cosmetics",
]);

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email ?? "").trim());
}

function hasValidWebsite(website) {
  if (!String(website ?? "").trim()) return false;
  try {
    const value = String(website).trim();
    const url = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`);
    return url.hostname.includes(".");
  } catch {
    return false;
  }
}

export function calculateQualification(lead) {
  const checks = [
    isValidEmail(lead.email),
    hasValidWebsite(lead.website),
    [lead.businessName, lead.industry, lead.location, lead.description].every(
      (value) => Boolean(String(value ?? "").trim()),
    ),
    relevantIndustries.has(String(lead.industry ?? "").trim().toLowerCase()),
    Boolean(String(lead.phone ?? "").trim()),
  ];
  const score = checks.filter(Boolean).length * 20;
  return {
    score,
    category:
      score >= 80
        ? "High Potential"
        : score >= 50
          ? "Medium Potential"
          : "Low Potential",
    status: score >= 80 ? "Qualified" : score >= 50 ? "Pending" : "Unqualified",
  };
}
