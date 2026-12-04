import test from "node:test";
import assert from "node:assert/strict";
import {
  getEnrichmentCategory,
  simulateLeadEnrichment,
} from "../src/services/leadEnrichmentService.js";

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

test("enrichment fills only missing fields and identifies partial completion", async () => {
  const existingEmail = "keep@example.test";
  const lead = {
    id: "QA-ENRICH",
    businessName: "Fictional Sample Studio",
    email: existingEmail,
    phone: "",
    website: "",
    location: "",
    description: "",
    socialLinks: [],
    hasSocialMedia: false,
  };

  const firstRun = await simulateLeadEnrichment(lead);
  assert.equal(firstRun.updates.email, undefined);
  assert.equal(firstRun.updatedFields.length, 3);
  assert.equal(firstRun.enrichmentStatus, "Partially enriched");
  assert.equal(firstRun.updates.hasEmail, true);
  assert.match(firstRun.updates.phone, /\+1 \(202\) 555-01\d{2}/);
  assert.equal(firstRun.updates.enrichmentSource, "Simulated mock data");

  const secondRun = await simulateLeadEnrichment({
    ...lead,
    ...firstRun.updates,
  });
  assert.equal(secondRun.enrichmentStatus, "Enriched");
  assert.equal(secondRun.updates.email, undefined);
  assert.ok(secondRun.updatedFields.includes("socialLinks"));
});

test("legacy enrichment statuses map to dashboard categories", () => {
  assert.equal(getEnrichmentCategory("Enriched"), "fully");
  assert.equal(getEnrichmentCategory("Partially enriched"), "partial");
  assert.equal(getEnrichmentCategory("Not enriched"), "pending");
  assert.equal(getEnrichmentCategory(undefined), "pending");
});
