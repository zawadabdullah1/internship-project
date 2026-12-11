import assert from "node:assert/strict";
import { once } from "node:events";
import test from "node:test";
import { createApp } from "../src/app.js";

const userId = "22222222-2222-4222-8222-222222222222";
const notificationId = "44444444-4444-4444-8444-444444444444";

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

test("pending users can read only their own decision notifications", async () => {
  let queryValues;
  const pool = {
    async execute(sql, values) {
      assert.match(sql, /FROM notifications/);
      queryValues = values;
      return [[{
        id: notificationId,
        title: "Account approved",
        message: "Your workspace is ready.",
        readAt: null,
        createdAt: "2026-12-11 12:00:00",
      }], []];
    },
  };
  const app = createApp({
    authenticate: authenticateAs({
      id: userId,
      role: "user",
      accountStatus: "pending",
    }),
    poolProvider: () => pool,
  });

  await withServer(app, async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/notifications`);
    assert.equal(response.status, 200);
    assert.equal((await response.json()).data[0].id, notificationId);
    assert.deepEqual(queryValues, [userId]);
  });
});

test("notification read updates are scoped to their owner", async () => {
  const statements = [];
  const pool = {
    async execute(sql, values) {
      statements.push({ sql, values });
      if (sql.startsWith("SELECT")) {
        return [[{ id: notificationId, readAt: null }], []];
      }
      return [{ affectedRows: 1 }, []];
    },
  };
  const app = createApp({
    authenticate: authenticateAs({
      id: userId,
      role: "user",
      accountStatus: "rejected",
    }),
    poolProvider: () => pool,
  });

  await withServer(app, async (baseUrl) => {
    const response = await fetch(
      `${baseUrl}/api/notifications/${notificationId}/read`,
      { method: "PATCH" },
    );
    assert.equal(response.status, 200);
    assert.equal((await response.json()).notification.id, notificationId);
    assert.match(statements[0].sql, /user_id = \?/);
    assert.deepEqual(statements[0].values, [notificationId, userId]);
    assert.deepEqual(statements[1].values, [notificationId, userId]);
  });
});

test("pending accounts cannot access lead routes before approval", async () => {
  let databaseRequested = false;
  const app = createApp({
    authenticate: authenticateAs({
      id: userId,
      role: "user",
      accountStatus: "pending",
    }),
    poolProvider() {
      databaseRequested = true;
      throw new Error("Unapproved accounts must not access the leads database.");
    },
  });

  await withServer(app, async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/leads`);
    assert.equal(response.status, 403);
    assert.deepEqual(await response.json(), {
      error: "Your account is awaiting administrator approval.",
    });
    assert.equal(databaseRequested, false);
  });
});
