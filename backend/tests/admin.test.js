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
    request.user = { accountStatus: "approved", ...user };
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

  test("admin decisions update account status and create user notifications", async () => {
    const rejectedUserId = "33333333-3333-4333-8333-333333333333";
    const users = [
      { id: adminId, role: "admin", account_status: "approved" },
      { id: userId, role: "user", account_status: "pending" },
      { id: rejectedUserId, role: "user", account_status: "pending" },
    ];
    const notifications = [];
    const connection = {
      async beginTransaction() {},
      async query() {
        return [users, []];
      },
      async execute(sql, values) {
        if (sql.includes("UPDATE users SET account_status")) {
          users.find((account) => account.id === values[1]).account_status =
            values[0];
        } else if (sql.includes("INSERT INTO notifications")) {
          notifications.push(values);
        }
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
      const approval = await fetch(`${baseUrl}/api/admin/users/${userId}/status`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ accountStatus: "approved" }),
      });
      const rejection = await fetch(
        `${baseUrl}/api/admin/users/${rejectedUserId}/status`,
        {
          method: "PATCH",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ accountStatus: "rejected" }),
        },
      );

      assert.equal(approval.status, 200);
      assert.equal(rejection.status, 200);
      assert.equal(users[1].account_status, "approved");
      assert.equal(users[2].account_status, "rejected");
      assert.equal(notifications.length, 2);
      assert.equal(notifications[0][1], userId);
      assert.equal(notifications[0][2], "Account approved");
      assert.match(notifications[0][3], /can now access your workspace/i);
      assert.equal(notifications[1][1], rejectedUserId);
      assert.equal(notifications[1][2], "Account registration update");
      assert.match(notifications[1][3], /was not approved/i);
    });
  });
});

test("administrator can view a specific user's leads and send notifications", async () => {
  const insertedNotifications = [];
  const pool = {
    async query(sql, values) {
      if (sql.includes("SELECT id FROM users WHERE id = ?")) {
        return [values[0] === userId ? [{ id: userId }] : [], []];
      }
      if (sql.includes("COUNT(*) AS total")) {
        return [[{ total: 1 }], []];
      }
      return [
        [
          {
            id: "LF-1001",
            owner_id: userId,
            business_name: "Acme Studio",
            industry: "Technology",
            email: "hi@acme.example",
            phone: "",
            website: "",
            location: "Dhaka",
            description: "",
            lead_score: 80,
            status: "Qualified",
            enrichment_status: "Not enriched",
            enrichment_source: "",
            source: "",
            social_links: "[]",
            date_added: "2026-12-13",
            last_updated: "2026-12-13",
            owner_name: "General User",
            owner_email: "user@example.test",
          },
        ],
        [],
      ];
    },
    async execute(sql, values) {
      if (sql.includes("INSERT INTO notifications")) {
        insertedNotifications.push(values);
      }
      return [{ affectedRows: 1 }, []];
    },
  };

  const app = createApp({
    authenticate: authenticateAs({ id: adminId, role: "admin" }),
    poolProvider: () => pool,
  });

  await withServer(app, async (baseUrl) => {
    const leadsResponse = await fetch(`${baseUrl}/api/admin/users/${userId}/leads`);
    assert.equal(leadsResponse.status, 200);
    const leadsPayload = await leadsResponse.json();
    assert.equal(leadsPayload.data.length, 1);
    assert.equal(leadsPayload.data[0].businessName, "Acme Studio");
    assert.equal(leadsPayload.data[0].ownerId, userId);

    const badNotify = await fetch(
      `${baseUrl}/api/admin/users/${userId}/notifications`,
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ title: "", message: "Hello" }),
      },
    );
    assert.equal(badNotify.status, 400);

    const notifyResponse = await fetch(
      `${baseUrl}/api/admin/users/${userId}/notifications`,
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          title: "Account update",
          message: "Please review your qualified leads.",
        }),
      },
    );
    assert.equal(notifyResponse.status, 201);
    const notifyPayload = await notifyResponse.json();
    assert.equal(notifyPayload.notification.userId, userId);
    assert.equal(insertedNotifications.length, 1);
    assert.equal(insertedNotifications[0][1], userId);
    assert.equal(insertedNotifications[0][2], "Account update");
  });
});

test("admin updating another user's lead notifies the lead owner", async () => {
  const notifications = [];
  const leadRow = {
    id: "LF-2001",
    owner_id: userId,
    business_name: "Delta Co",
    industry: "Finance",
    email: "hello@delta.example",
    phone: "",
    website: "",
    location: "Dhaka",
    description: "",
    lead_score: 60,
    status: "Pending",
    enrichment_status: "Not enriched",
    enrichment_source: "",
    source: "",
    social_links: "[]",
    date_added: "2026-12-13",
    last_updated: "2026-12-13",
    owner_name: "General User",
    owner_email: "user@example.test",
  };
  const pool = {
    async query() {
      return [[leadRow], []];
    },
    async execute(sql, values) {
      if (sql.includes("SELECT leads.*")) {
        return [[leadRow], []];
      }
      if (sql.includes("UPDATE leads SET")) {
        leadRow.status = "Qualified";
      } else if (sql.includes("INSERT INTO notifications")) {
        notifications.push(values);
      }
      return [{ affectedRows: 1 }, []];
    },
  };

  const app = createApp({
    authenticate: authenticateAs({ id: adminId, role: "admin" }),
    poolProvider: () => pool,
  });

  await withServer(app, async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/leads/LF-2001`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ status: "Qualified" }),
    });
    assert.equal(response.status, 200);
    assert.equal(notifications.length, 1);
    assert.equal(notifications[0][1], userId);
    assert.equal(notifications[0][2], "Lead updated by administrator");
    assert.match(notifications[0][3], /Delta Co/);
  });
});
