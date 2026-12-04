import cors from "cors";
import express from "express";
import { config } from "./config/env.js";
import { getDatabasePool } from "./database/pool.js";
import { createLeadRouter } from "./routes/leads.js";
import { createHealthRouter } from "./routes/health.js";
import { ApiError } from "./services/leadValidation.js";

export function createApp(options = {}) {
  const app = express();
  const poolProvider = options.poolProvider ?? getDatabasePool;

  app.use(cors({ origin: config.frontendOrigin }));
  app.use(express.json({ limit: "1mb" }));
  app.use(
    "/api/health",
    createHealthRouter({ checkDatabase: options.checkDatabase }),
  );
  app.use("/api/leads", createLeadRouter({ poolProvider }));
  app.use((_request, response) => {
    response.status(404).json({ error: "Route not found." });
  });
  app.use((error, _request, response, next) => {
    if (response.headersSent) return next(error);
    if (error instanceof ApiError) {
      return response.status(error.status).json({ error: error.message });
    }
    if (error.code === "ER_DUP_ENTRY") {
      return response.status(409).json({
        error: "A lead with the same email, website, or business identity already exists.",
      });
    }

    console.error("API request failed:", error);
    const status = error.status === 400 ? 400 : error.status === 413 ? 413 : 500;
    return response
      .status(status)
      .json({ error: status === 400 ? "Invalid request." : "Internal server error." });
  });

  return app;
}
