import assert from "node:assert/strict";
import { once } from "node:events";
import test from "node:test";
import { createApp } from "../src/app.js";

test("health endpoints report API and database connectivity", async (context) => {
  const app = createApp({ checkDatabase: async () => {} });
  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");

  context.after(
    () =>
      new Promise((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()));
      }),
  );

  const address = server.address();
  const baseUrl = `http://127.0.0.1:${address.port}/api/health`;
  const apiResponse = await fetch(baseUrl);
  assert.equal(apiResponse.status, 200);
  assert.deepEqual(await apiResponse.json(), { status: "ok" });

  const databaseResponse = await fetch(`${baseUrl}/database`);
  assert.equal(databaseResponse.status, 200);
  assert.deepEqual(await databaseResponse.json(), {
    status: "ok",
    database: "connected",
  });
});
