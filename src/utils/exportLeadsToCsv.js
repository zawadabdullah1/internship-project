const csvColumns = [
  ["Business Name", "businessName"],
  ["Industry", "industry"],
  ["Email", "email"],
  ["Phone", "phone"],
  ["Website", "website"],
  ["Location", "location"],
  ["Lead Score", "leadScore"],
  ["Status", "status"],
  ["Enrichment Status", "enrichmentStatus"],
  ["Data Source", "source"],
  ["Date Added", "dateAdded"],
];

function escapeCsvValue(value) {
  const text = String(value ?? "");
  const safeText = /^[\s\u0000-\u001f]*[=+\-@]/.test(text)
    ? `'${text}`
    : text;
  return `"${safeText.replaceAll('"', '""')}"`;
}

export function buildLeadsCsv(leads) {
  const rows = [
    csvColumns.map(([heading]) => escapeCsvValue(heading)).join(","),
    ...leads.map((lead) =>
      csvColumns.map(([, key]) => escapeCsvValue(lead[key])).join(","),
    ),
  ];
  return `\uFEFF${rows.join("\r\n")}`;
}

export function exportLeadsToCsv(leads, filename = "leadflow-leads.csv") {
  if (!leads.length) return false;

  const csv = buildLeadsCsv(leads);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  return true;
}
