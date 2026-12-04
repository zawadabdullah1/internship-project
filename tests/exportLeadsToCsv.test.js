import test from "node:test";
import assert from "node:assert/strict";
import {
  buildLeadsCsv,
  exportLeadsToCsv,
} from "../src/utils/exportLeadsToCsv.js";

test("CSV output includes the schema, BOM, and escaped cell values", () => {
  const csv = buildLeadsCsv([
    {
      businessName: 'Sample, "quoted" business',
      industry: "Technology",
      email: "hello@example.test",
      phone: "+1 202 555 0100",
      website: "https://example.test",
      location: "Sample City",
      leadScore: 80,
      status: "Qualified",
      enrichmentStatus: "Enriched",
      source: "QA",
      dateAdded: "2026-12-04",
    },
  ]);

  assert.ok(csv.startsWith("\uFEFF"));
  assert.ok(csv.includes('"Business Name","Industry","Email"'));
  assert.ok(csv.includes('"Sample, ""quoted"" business"'));
  assert.ok(csv.includes('"Enrichment Status","Data Source","Date Added"'));
  assert.ok(csv.includes('"2026-12-04"'));
});

test("CSV output neutralizes spreadsheet formula prefixes", () => {
  const csv = buildLeadsCsv([
    {
      businessName: '=HYPERLINK("https://sample.example","open")',
    },
  ]);

  assert.ok(csv.includes(`"'=HYPERLINK(""https://sample.example"",""open"")"`));
});

test("CSV export creates a downloadable file and rejects an empty selection", async () => {
  const originalWindow = globalThis.window;
  const originalDocument = globalThis.document;
  const originalCreateObjectURL = URL.createObjectURL;
  const originalRevokeObjectURL = URL.revokeObjectURL;
  let downloadedBlob;
  let clicked = false;
  let downloadName = "";
  const anchor = {
    href: "",
    set download(value) {
      downloadName = value;
    },
    click() {
      clicked = true;
    },
    remove() {},
  };
  globalThis.window = {
    setTimeout(callback) {
      callback();
      return 1;
    },
  };
  globalThis.document = {
    body: { append() {} },
    createElement() {
      return anchor;
    },
  };
  URL.createObjectURL = (blob) => {
    downloadedBlob = blob;
    return "blob:test-csv";
  };
  URL.revokeObjectURL = () => {};

  try {
    assert.equal(exportLeadsToCsv([], "empty.csv"), false);
    assert.equal(
      exportLeadsToCsv([{ businessName: "Sample Business" }], "sample.csv"),
      true,
    );
    assert.equal(clicked, true);
    assert.equal(downloadName, "sample.csv");
    assert.ok((await downloadedBlob.text()).includes("Sample Business"));
  } finally {
    if (originalWindow === undefined) delete globalThis.window;
    else globalThis.window = originalWindow;
    if (originalDocument === undefined) delete globalThis.document;
    else globalThis.document = originalDocument;
    URL.createObjectURL = originalCreateObjectURL;
    URL.revokeObjectURL = originalRevokeObjectURL;
  }
});
