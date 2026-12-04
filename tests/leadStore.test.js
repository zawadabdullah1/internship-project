import test from "node:test";
import assert from "node:assert/strict";
import {
  addLeadsToStore,
  createLeadInStore,
  getAllLeads,
  updateLeadQualifications,
} from "../src/services/leadStore.js";

test("shared store prevents duplicate records and persists qualification updates", () => {
  const originalWindow = globalThis.window;
  const storage = new Map();
  const events = [];
  globalThis.window = {
    localStorage: {
      getItem(key) {
        return storage.has(key) ? storage.get(key) : null;
      },
      setItem(key, value) {
        storage.set(key, String(value));
      },
    },
    dispatchEvent(event) {
      events.push(event.type);
      return true;
    },
  };

  try {
    const newLead = {
      businessName: "QA Store Example",
      industry: "Technology",
      location: "Sample City",
      email: "qa-store@example.test",
      website: "https://qa-store.example.test",
      leadScore: 0,
      status: "Pending",
    };
    const created = createLeadInStore(newLead);
    assert.ok(created.lead);
    assert.equal(created.duplicate, false);

    const duplicateByEmail = createLeadInStore({
      ...newLead,
      businessName: "A Different Display Name",
      email: " QA-STORE@EXAMPLE.TEST ",
      website: "https://different.example.test",
    });
    assert.equal(duplicateByEmail.lead, null);
    assert.equal(duplicateByEmail.duplicate, true);

    const batch = addLeadsToStore([
      {
        ...newLead,
        businessName: "Another Name",
        email: "another@example.test",
        website: "https://qa-store.example.test/",
      },
      {
        businessName: "QA Batch Example",
        industry: "Retail",
        location: "Sample City",
        email: "qa-batch@example.test",
        website: "",
        leadScore: 0,
        status: "Pending",
      },
    ]);
    assert.deepEqual(batch, { added: 1, duplicates: 1 });

    const updatedCount = updateLeadQualifications([
      {
        id: created.lead.id,
        leadScore: 80,
        status: "Qualified",
      },
    ]);
    assert.equal(updatedCount, 1);

    const stored = JSON.parse(storage.get("leadflow.allLeads.v1"));
    const persistedLead = stored.find((lead) => lead.id === created.lead.id);
    assert.equal(persistedLead.leadScore, 80);
    assert.equal(persistedLead.status, "Qualified");
    assert.equal(persistedLead.id, created.lead.id);
    assert.equal(getAllLeads().length, 10);
    assert.ok(events.includes("leadflow:leads-changed"));
    assert.throws(
      () => updateLeadQualifications([{ id: "missing-id", leadScore: 10 }]),
      /no longer exist/i,
    );
  } finally {
    if (originalWindow === undefined) delete globalThis.window;
    else globalThis.window = originalWindow;
  }
});
