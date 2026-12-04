import cors from "cors";
import express from "express";
import { config } from "./config/env.js";
import { createHealthRouter } from "./routes/health.js";

export function createApp(options = {}) {
  const app = express();

  app.use(cors({ origin: config.frontendOrigin }));
  app.use(express.json({ limit: "1mb" }));
  app.use("/api/health", createHealthRouter(options));
  app.use((_request, response) => {
    response.status(404).json({ error: "Route not found." });
  });

  return app;
}
