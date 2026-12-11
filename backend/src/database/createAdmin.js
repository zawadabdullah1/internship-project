import { randomUUID } from "node:crypto";
import { closeDatabasePool, getDatabasePool } from "./pool.js";
import { hashPassword } from "../services/authService.js";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function readAdminDetails() {
  const name = (process.env.ADMIN_NAME ?? "").trim();
  const email = (process.env.ADMIN_EMAIL ?? "").trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD ?? "";
  if (!name || name.length > 80) {
    throw new Error("ADMIN_NAME is required and must be at most 80 characters.");
  }
  if (!emailPattern.test(email) || email.length > 254) {
    throw new Error("ADMIN_EMAIL must be a valid email address.");
  }
  if (password.length < 12 || password.length > 128) {
    throw new Error("ADMIN_PASSWORD must be between 12 and 128 characters.");
  }
  return { id: randomUUID(), name, email, password };
}

try {
  const { id, name, email, password } = readAdminDetails();
  const pool = getDatabasePool();
  const [existingUsers] = await pool.execute(
    "SELECT id FROM users WHERE email = ? LIMIT 1",
    [email],
  );
  if (existingUsers.length) {
    throw new Error("An account with ADMIN_EMAIL already exists.");
  }

  await pool.execute(
    "INSERT INTO users (id, name, email, password_hash, role, account_status) VALUES (?, ?, ?, ?, 'admin', 'approved')",
    [id, name, email, await hashPassword(password)],
  );
  console.log(`Created administrator account: ${email}`);
} catch (error) {
  console.error("Administrator account creation failed:", error.message);
  process.exitCode = 1;
} finally {
  await closeDatabasePool();
}
