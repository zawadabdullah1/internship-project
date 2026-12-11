import assert from "node:assert/strict";
import { once } from "node:events";
import test from "node:test";
import { createApp } from "../src/app.js";
import { hashPassword } from "../src/services/authService.js";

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

test("private lead routes reject requests without a session cookie", async () => {
  let databaseRequested = false;
  const app = createApp({
    poolProvider() {
      databaseRequested = true;
      throw new Error("A missing session must not access the database.");
    },
  });

  await withServer(app, async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/leads`);
    assert.equal(response.status, 401);
    assert.deepEqual(await response.json(), {
      error: "Please sign in to continue.",
    });
    assert.equal(databaseRequested, false);
  });
});

test("registration validates input before using the database", async () => {
  const app = createApp({
    poolProvider() {
      throw new Error("Invalid registration must not access the database.");
    },
  });

  await withServer(app, async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/auth/register`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: "Jordan",
        email: "jordan@example.com",
        password: "short",
      }),
    });
    assert.equal(response.status, 400);
    assert.match((await response.json()).error, /12 and 128 characters/i);
  });
});

test("registration stores a password hash and issues an HttpOnly session cookie", async () => {
  const statements = [];
  const pool = {
    async execute(sql, values) {
      statements.push({ sql, values });
      return [{ affectedRows: 1 }, []];
    },
  };
  const app = createApp({ poolProvider: () => pool });

  await withServer(app, async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/auth/register`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: "Jordan Davis",
        email: "JORDAN@example.com",
        password: "a-very-long-password",
        role: "admin",
      }),
    });

    assert.equal(response.status, 201);
    assert.deepEqual(await response.json(), {
      user: {
        id: statements[0].values[0],
        name: "Jordan Davis",
        email: "jordan@example.com",
        role: "user",
        accountStatus: "pending",
      },
    });
    assert.match(statements[0].sql, /account_status/);
    assert.match(statements[0].values[3], /^scrypt\$/);
    assert.notEqual(statements[0].values[3], "a-very-long-password");
    const cookie = response.headers.get("set-cookie");
    assert.match(cookie, /HttpOnly/i);
    assert.match(cookie, /SameSite=Lax/i);
    assert.match(cookie, /Path=\/api/i);
  });
});

test("login verifies passwords and does not reveal whether an email exists", async () => {
  const passwordHash = await hashPassword("a-very-long-password");
  const pool = {
    async execute(sql, values) {
      if (sql.includes("FROM users")) {
        if (values[0] !== "jordan@example.com") return [[], []];
        return [
          [
            {
              id: "user-1",
              name: "Jordan",
              email: "jordan@example.com",
              role: "user",
              account_status: "approved",
              password_hash: passwordHash,
            },
          ],
          [],
        ];
      }
      return [{ affectedRows: 1 }, []];
    },
  };
  const app = createApp({ poolProvider: () => pool });

  await withServer(app, async (baseUrl) => {
    const badPassword = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        email: "jordan@example.com",
        password: "wrong-password",
      }),
    });
    const unknownAccount = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        email: "unknown@example.com",
        password: "wrong-password",
      }),
    });
    const validLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        email: "jordan@example.com",
        password: "a-very-long-password",
      }),
    });

    assert.equal(badPassword.status, 401);
    assert.equal(unknownAccount.status, 401);
    assert.deepEqual(await badPassword.json(), await unknownAccount.json());
    assert.equal(validLogin.status, 200);
    assert.match(validLogin.headers.get("set-cookie"), /HttpOnly/i);
  });
});

test("duplicate registration returns an account-specific conflict", async () => {
  const app = createApp({
    poolProvider: () => ({
      async execute(sql) {
        if (sql.includes("INSERT INTO users")) {
          throw Object.assign(new Error("Duplicate email"), {
            code: "ER_DUP_ENTRY",
          });
        }
        throw new Error("A session must not be created for a duplicate account.");
      },
    }),
  });

  await withServer(app, async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/auth/register`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: "Jordan",
        email: "jordan@example.com",
        password: "a-very-long-password",
      }),
    });
    assert.equal(response.status, 409);
    assert.equal(
      (await response.json()).error,
      "An account with this email already exists.",
    );
  });
});

test("cross-origin write requests are rejected", async () => {
  let databaseRequested = false;
  const app = createApp({
    poolProvider() {
      databaseRequested = true;
      throw new Error("Untrusted origins must be rejected before database access.");
    },
  });

  await withServer(app, async (baseUrl) => {
    const allowedResponse = await fetch(`${baseUrl}/api/auth/register`, {
      method: "POST",
      headers: {
        origin: "http://localhost:5173",
        "content-type": "application/json",
      },
      body: JSON.stringify({
        name: "Jordan",
        email: "jordan@example.com",
        password: "short",
      }),
    });
    assert.equal(allowedResponse.status, 400);
    assert.equal(
      allowedResponse.headers.get("access-control-allow-origin"),
      "http://localhost:5173",
    );
    assert.equal(
      allowedResponse.headers.get("access-control-allow-credentials"),
      "true",
    );

    const response = await fetch(`${baseUrl}/api/auth/register`, {
      method: "POST",
      headers: {
        origin: "https://untrusted.example",
        "content-type": "application/json",
      },
      body: JSON.stringify({
        name: "Jordan",
        email: "jordan@example.com",
        password: "a-very-long-password",
      }),
    });
    assert.equal(response.status, 403);
    assert.equal(databaseRequested, false);
  });
});

test("sessions are stored as hashes and logout clears the browser cookie", async () => {
  let storedTokenHash = "";
  const pool = {
    async execute(sql, values) {
      if (sql.includes("INSERT INTO sessions")) storedTokenHash = values[0];
      if (sql.includes("DELETE FROM sessions")) {
        assert.equal(values[0], storedTokenHash);
      }
      return [{ affectedRows: 1 }, []];
    },
  };
  const app = createApp({ poolProvider: () => pool });

  await withServer(app, async (baseUrl) => {
    const registration = await fetch(`${baseUrl}/api/auth/register`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: "Jordan Davis",
        email: "jordan@example.com",
        password: "a-very-long-password",
      }),
    });
    const cookie = registration.headers.get("set-cookie").split(";")[0];
    const rawToken = cookie.slice(cookie.indexOf("=") + 1);
    assert.notEqual(storedTokenHash, rawToken);

    const response = await fetch(`${baseUrl}/api/auth/logout`, {
      method: "POST",
      headers: { cookie },
    });
    assert.equal(response.status, 204);
    assert.match(response.headers.get("set-cookie"), /Max-Age=0/i);
  });
});

test("a session can only read leads under its account owner ID", async () => {
  const statements = [];
  const pool = {
    async execute(sql, values) {
      statements.push({ sql, values });
      if (sql.includes("FROM sessions")) {
        return [
          [{
            id: "owner-1",
            name: "Jordan",
            email: "jordan@example.com",
            role: "user",
            accountStatus: "approved",
          }],
          [],
        ];
      }
      if (sql.includes("FROM leads")) return [[], []];
      throw new Error(`Unexpected SQL in test: ${sql}`);
    },
  };
  const app = createApp({ poolProvider: () => pool });

  await withServer(app, async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/leads/lead-1`, {
      headers: {
        cookie: "leadflow_session=AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
      },
    });
    assert.equal(response.status, 404);
    assert.match(statements[1].sql, /owner_id = \?/);
    assert.equal(statements[1].values[1], "owner-1");
  });
});
