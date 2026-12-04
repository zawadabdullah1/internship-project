import { Router } from "express";
import { checkDatabaseConnection } from "../database/pool.js";

export function createHealthRouter({
  checkDatabase = checkDatabaseConnection,
} = {}) {
  const router = Router();

  router.get("/", (_request, response) => {
    response.json({ status: "ok" });
  });

  router.get("/database", async (_request, response) => {
    try {
      await checkDatabase();
      response.json({ status: "ok", database: "connected" });
    } catch (error) {
      console.error("Database health check failed:", error.message);
      response.status(503).json({
        status: "unavailable",
        message: "Check backend database configuration and service status.",
      });
    }
  });

  return router;
}
