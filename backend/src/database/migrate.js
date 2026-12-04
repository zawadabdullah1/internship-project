import { readFile } from "node:fs/promises";
import { closeDatabasePool, getDatabasePool } from "./pool.js";

try {
  const schema = await readFile(
    new URL("../../database/schema.sql", import.meta.url),
    "utf8",
  );
  await getDatabasePool().query(schema);
  console.log("LeadFlow database schema is ready.");
} catch (error) {
  console.error("Database schema migration failed:", error.message);
  process.exitCode = 1;
} finally {
  await closeDatabasePool();
}
