import assert from "node:assert/strict";
import test from "node:test";
import { apiRequest, ApiError } from "../src/services/apiClient.js";

test("API client sends cookies and JSON bodies to the backend", async () => {
  const originalFetch = globalThis.fetch;
  let request;
  globalThis.fetch = async (url, options) => {
    request = { url, options };
    return new Response(JSON.stringify({ user: { id: "user-1" } }), {
      status: 201,
      headers: { "content-type": "application/json" },
    });
  };

  try {
    const result = await apiRequest("/auth/register", {
      method: "POST",
      body: { email: "hello@example.com" },
    });
    assert.equal(request.options.credentials, "include");
    assert.equal(request.options.method, "POST");
    assert.deepEqual(JSON.parse(request.options.body), {
      email: "hello@example.com",
    });
    assert.deepEqual(result, { user: { id: "user-1" } });
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("API client preserves backend error status and message", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () =>
    new Response(JSON.stringify({ error: "Email or password is incorrect." }), {
      status: 401,
      headers: { "content-type": "application/json" },
    });

  try {
    await assert.rejects(apiRequest("/auth/login"), (error) => {
      assert.ok(error instanceof ApiError);
      assert.equal(error.status, 401);
      assert.equal(error.message, "Email or password is incorrect.");
      return true;
    });
  } finally {
    globalThis.fetch = originalFetch;
  }
});
