import { readFile } from "node:fs/promises";
import { closeDatabasePool, getDatabasePool } from "./pool.js";

export async function migrateDatabase(pool) {
  const schema = await readFile(
    new URL("../../database/schema.sql", import.meta.url),
    "utf8",
  );
  for (const statement of schema.split(/;\s*(?:\r?\n|$)/)) {
    if (statement.trim()) await pool.query(statement);
  }

  const [userColumns] = await pool.query(
    `SELECT COLUMN_NAME FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'users'`,
  );
  if (!userColumns.some((column) => column.COLUMN_NAME === "role")) {
    await pool.query(
      "ALTER TABLE users ADD COLUMN role ENUM('user', 'admin') NOT NULL DEFAULT 'user' AFTER password_hash",
    );
  }
  if (!userColumns.some((column) => column.COLUMN_NAME === "account_status")) {
    await pool.query(
      "ALTER TABLE users ADD COLUMN account_status ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'approved' AFTER role",
    );
  }

  const [columns] = await pool.query(
    `SELECT COLUMN_NAME FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'leads'`,
  );
  if (!columns.some((column) => column.COLUMN_NAME === "owner_id")) {
    await pool.query("ALTER TABLE leads ADD COLUMN owner_id CHAR(36) NULL AFTER id");
  }

  const [indexes] = await pool.query("SHOW INDEX FROM leads");
  const indexNames = new Set(indexes.map((index) => index.Key_name));
  for (const legacyIndex of [
    "uq_leads_email",
    "uq_leads_website",
    "uq_leads_business_identity",
  ]) {
    if (indexNames.has(legacyIndex)) {
      await pool.query(`ALTER TABLE leads DROP INDEX ${legacyIndex}`);
    }
  }

  const [foreignKeys] = await pool.query(
    `SELECT CONSTRAINT_NAME FROM information_schema.REFERENTIAL_CONSTRAINTS
     WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME = 'leads'`,
  );
  if (!foreignKeys.some((key) => key.CONSTRAINT_NAME === "fk_leads_owner")) {
    await pool.query(
      `ALTER TABLE leads ADD CONSTRAINT fk_leads_owner
       FOREIGN KEY (owner_id) REFERENCES users (id) ON DELETE CASCADE`,
    );
  }

  const uniqueIndexes = new Map([
    ["uq_leads_owner_email", "(owner_id, email_normalized)"],
    ["uq_leads_owner_website", "(owner_id, website_normalized)"],
    [
      "uq_leads_owner_business_identity",
      "(owner_id, business_name_normalized, industry_normalized, location_normalized)",
    ],
  ]);
  for (const [name, columnsSql] of uniqueIndexes) {
    if (!indexNames.has(name)) {
      await pool.query(`ALTER TABLE leads ADD UNIQUE KEY ${name} ${columnsSql}`);
    }
  }
  if (!indexNames.has("idx_leads_owner_created")) {
    await pool.query(
      "ALTER TABLE leads ADD KEY idx_leads_owner_created (owner_id, date_added)",
    );
  }
}

try {
  await migrateDatabase(getDatabasePool());
  console.log("LeadFlow database schema and account isolation are ready.");
} catch (error) {
  console.error("Database schema migration failed:", error.message);
  process.exitCode = 1;
} finally {
  await closeDatabasePool();
}
