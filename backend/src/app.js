import cors from "cors";
import express from "express";
import { config } from "./config/env.js";
import { getDatabasePool } from "./database/pool.js";
import { createLeadRouter } from "./routes/leads.js";
import { createHealthRouter } from "./routes/health.js";
import { createAuthRouter } from "./routes/auth.js";
import { createAdminRouter } from "./routes/admin.js";
import { createNotificationsRouter } from "./routes/notifications.js";
import {
  createRequireAuth,
  requireApprovedAccount,
  requireAdmin,
  requireTrustedOrigin,
} from "./middleware/requireAuth.js";
import { ApiError } from "./services/leadValidation.js";

export function createApp(options = {}) {
  const app = express();
  const poolProvider = options.poolProvider ?? getDatabasePool;

  app.locals.frontendOrigins = config.frontendOrigins;
  app.use(
    cors({
      origin(origin, callback) {
        callback(
          null,
          origin && config.frontendOrigins.includes(origin) ? origin : false,
        );
      },
      credentials: true,
    }),
  );
  app.use(express.json({ limit: "1mb" }));
  app.use(requireTrustedOrigin);
  app.use(
    "/api/health",
    createHealthRouter({ checkDatabase: options.checkDatabase }),
  );
  app.use("/api/auth", createAuthRouter({ poolProvider }));
  const requireAuth = options.authenticate ?? createRequireAuth(poolProvider);
  app.use(
    "/api/notifications",
    requireAuth,
    createNotificationsRouter({ poolProvider }),
  );
  app.use(
    "/api/admin",
    requireAuth,
    requireApprovedAccount,
    requireAdmin,
    createAdminRouter({ poolProvider }),
  );
  app.use(
    "/api/leads",
    requireAuth,
    requireApprovedAccount,
    createLeadRouter({ poolProvider }),
  );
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
    const status =
      Number.isInteger(error.status) && error.status >= 400 && error.status < 500
        ? error.status
        : 500;
    const message =
      status === 413
        ? "Request body is too large."
        : status === 400
          ? "Invalid request."
          : "Internal server error.";
    return response.status(status).json({ error: message });
  });

  return app;
}
