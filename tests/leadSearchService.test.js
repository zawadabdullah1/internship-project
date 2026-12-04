import test from "node:test";
import assert from "node:assert/strict";
import { mockDiscoveryLeads } from "../src/data/mockDiscoveryLeads.js";
import { searchMockLeads } from "../src/services/leadSearchService.js";

const originalWindow = globalThis.window;
globalThis.window = {
  setTimeout(callback) {
    queueMicrotask(callback);
    return 1;
  },
};

test.after(() => {
  if (originalWindow === undefined) delete globalThis.window;
  else globalThis.window = originalWindow;
});

function criteria(overrides = {}) {
  return {
    industry: "",
    location: "",
    keyword: "",
    source: "Manual Import",
    maximumLeads: 25,
    hasEmail: false,
    hasPhone: false,
    hasWebsite: false,
    hasSocialMedia: false,
    ...overrides,
  };
}

test("mock search applies industry, location, and maximum result filters", async () => {
  const results = await searchMockLeads(
    criteria({
      industry: "Technology",
      location: "Dhaka",
      maximumLeads: 1,
    }),
  );

  assert.equal(results.length, 1);
  assert.equal(results[0].industry, "Technology");
  assert.match(results[0].location, /Dhaka/i);
  assert.equal(results[0].source, "Manual Import");
  assert.equal(results[0].enrichmentStatus, "Not enriched");
  assert.equal(results[0].lastUpdated, results[0].dateAdded);
});

test("keyword and availability filters work together and return only mock records", async () => {
  const results = await searchMockLeads(
    criteria({
      keyword: "small software",
      hasEmail: true,
      hasPhone: true,
      hasWebsite: true,
      hasSocialMedia: true,
    }),
  );

  assert.ok(results.length > 0);
  assert.ok(
    results.every((lead) =>
      mockDiscoveryLeads.some((sample) => sample.id === lead.id),
    ),
  );
  assert.ok(
    results.every(
      (lead) =>
        lead.hasEmail &&
        lead.hasPhone &&
        lead.hasWebsite &&
        lead.hasSocialMedia,
    ),
  );
});

test("a non-matching search returns an empty result set", async () => {
  const results = await searchMockLeads(
    criteria({ industry: "Technology", location: "No Such Place" }),
  );
  assert.deepEqual(results, []);
});
