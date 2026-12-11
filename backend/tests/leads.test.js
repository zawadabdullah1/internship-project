import assert from "node:assert/strict";
import { once } from "node:events";
import test from "node:test";
import { createApp } from "../src/app.js";
import { simulateEnrichment } from "../src/services/enrichment.js";
import { calculateQualification } from "../src/services/qualification.js";

async function withServer(app, run) {
  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  try {
    const address = server.address();
    await run(`http://127.0.0.1:${address.port}`);
  } finally {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
}

const authenticateTestUser = (request, _response, next) => {
  request.user = { id: "test-user", role: "user", accountStatus: "approved" };
  next();
};

test("lead API validates payloads before requesting a database connection", async () => {
  const app = createApp({
    authenticate: authenticateTestUser,
    poolProvider() {
      throw new Error("Database should not be requested for invalid input.");
    },
  });

  await withServer(app, async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/leads`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ businessName: "" }),
    });
    assert.equal(response.status, 400);
    assert.deepEqual(await response.json(), {
      error: "Business name is required.",
    });

    const badFilters = await fetch(`${baseUrl}/api/leads?page=0`);
    assert.equal(badFilters.status, 400);
    assert.deepEqual(await badFilters.json(), {
      error: "page must be at least 1.",
    });
  });
});

test("lead API translates a database uniqueness conflict into HTTP 409", async () => {
  const pool = {
    async execute() {
      throw Object.assign(new Error("Duplicate entry"), {
        code: "ER_DUP_ENTRY",
      });
    },
  };
  const app = createApp({
    poolProvider: () => pool,
    authenticate: authenticateTestUser,
  });

  await withServer(app, async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/leads`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        businessName: "Example Studio",
        industry: "Technology",
      }),
    });
    assert.equal(response.status, 409);
    assert.match((await response.json()).error, /already exists/i);
  });
});

test("qualification score follows the five 20-point rules", () => {
  const result = calculateQualification({
    businessName: "Example Studio",
    industry: "Technology",
    location: "Austin, TX",
    description: "A complete fictional profile.",
    email: "hello@example.com",
    website: "https://example.com",
    phone: "+1 555 0100",
  });

  assert.equal(result.score, 100);
  assert.equal(result.category, "High Potential");
  assert.equal(result.status, "Qualified");
});

test("simulated enrichment preserves existing fields and limits each run", () => {
  const result = simulateEnrichment({
    id: "LF-123",
    businessName: "Example Studio",
    email: "team@example.com",
    phone: "",
    website: "",
    location: "",
    description: "",
    socialLinks: [],
    enrichmentStatus: "Not enriched",
  });

  assert.equal(result.updatedFields.length, 3);
  assert.equal(result.updates.email, undefined);
  assert.equal(result.updates.enrichmentStatus, "Partially enriched");
  assert.equal(result.updates.enrichmentSource, "Simulated mock data");
});
