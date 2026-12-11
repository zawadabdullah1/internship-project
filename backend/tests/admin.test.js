import assert from "node:assert/strict";
import { once } from "node:events";
import test from "node:test";
import { createApp } from "../src/app.js";

const adminId = "11111111-1111-4111-8111-111111111111";
const userId = "22222222-2222-4222-8222-222222222222";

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

function authenticateAs(user) {
  return (request, _response, next) => {
    request.user = user;
    next();
  };
}

test("regular users cannot access administrator APIs", async () => {
  let databaseRequested = false;
  const app = createApp({
    authenticate: authenticateAs({ id: userId, role: "user" }),
    poolProvider() {
      databaseRequested = true;
      throw new Error("Non-admin requests must not access the admin database.");
    },
  });

  await withServer(app, async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/admin/users`);
    assert.equal(response.status, 403);
    assert.deepEqual(await response.json(), {
      error: "Administrator access is required.",
    });
    assert.equal(databaseRequested, false);
  });
});

test("administrator lead lists include all account owners", async () => {
  const statements = [];
  const pool = {
    async query(sql, values) {
      statements.push({ sql, values });
      if (sql.includes("COUNT(*) AS total")) return [[{ total: 0 }], []];
      return [[], []];
    },
  };
  const app = createApp({
    authenticate: authenticateAs({ id: adminId, role: "admin" }),
    poolProvider: () => pool,
  });

  await withServer(app, async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/leads`);
    assert.equal(response.status, 200);
    assert.equal((await response.json()).pagination.total, 0);
    assert.match(statements[0].sql, /LEFT JOIN users/);
    assert.doesNotMatch(statements[0].sql, /WHERE leads\.owner_id = \?/);
    assert.deepEqual(statements[0].values, [50, 0]);
  });
});

test("administrator can promote a user through a locked account update", async () => {
  const users = [
    { id: adminId, role: "admin" },
    { id: userId, role: "user" },
  ];
  const statements = [];
  const connection = {
    async beginTransaction() {},
    async query(sql) {
      assert.match(sql, /FOR UPDATE/);
      return [users, []];
    },
    async execute(sql, values) {
      statements.push({ sql, values });
      const target = users.find((account) => account.id === values[1]);
      target.role = values[0];
      return [{ affectedRows: 1 }, []];
    },
    async commit() {},
    async rollback() {},
    release() {},
  };
  const app = createApp({
    authenticate: authenticateAs({ id: adminId, role: "admin" }),
    poolProvider: () => ({ getConnection: async () => connection }),
  });

  await withServer(app, async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/admin/users/${userId}/role`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ role: "admin" }),
    });
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), {
      user: { id: userId, role: "admin" },
    });
    assert.equal(users[1].role, "admin");
    assert.deepEqual(statements[0].values, ["admin", userId]);
  });
});

test("administrator cannot demote their own account", async () => {
  const connection = {
    async beginTransaction() {},
    async query() {
      return [[{ id: adminId, role: "admin" }], []];
    },
    async execute() {
      throw new Error("A self-demotion must not update the database.");
    },
    async commit() {},
    async rollback() {},
    release() {},
  };
  const app = createApp({
    authenticate: authenticateAs({ id: adminId, role: "admin" }),
    poolProvider: () => ({ getConnection: async () => connection }),
  });

  await withServer(app, async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/admin/users/${adminId}/role`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ role: "user" }),
    });
    assert.equal(response.status, 409);
    assert.deepEqual(await response.json(), {
      error: "You cannot remove your own administrator role.",
    });
  });
});
