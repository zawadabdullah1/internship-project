import mysql from "mysql2/promise";
import { config } from "../config/env.js";

let pool;

export function getDatabasePool() {
  if (!pool) {
    const missingSettings = ["DB_NAME", "DB_USER"].filter(
      (name) => !process.env[name],
    );
    if (missingSettings.length > 0) {
      throw new Error(
        `Missing database settings: ${missingSettings.join(", ")}. Configure backend/.env.`,
      );
    }

    pool = mysql.createPool({
      host: config.database.host,
      port: config.database.port,
      user: config.database.user,
      password: config.database.password,
      database: config.database.name,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      dateStrings: true,
    });
  }
  return pool;
}

export async function checkDatabaseConnection() {
  await getDatabasePool().query("SELECT 1");
}

export async function closeDatabasePool() {
  if (pool) {
    const currentPool = pool;
    pool = undefined;
    await currentPool.end();
  }
}
