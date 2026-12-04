import { createApp } from "./app.js";
import { config } from "./config/env.js";
import { closeDatabasePool } from "./database/pool.js";

const server = createApp().listen(config.port, () => {
  console.log(`LeadFlow API listening on http://localhost:${config.port}`);
});

let shuttingDown = false;

function shutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(`${signal} received; shutting down the API.`);

  server.close((serverError) => {
    if (serverError) {
      console.error("API server shutdown failed:", serverError);
      process.exitCode = 1;
    }

    closeDatabasePool().catch((databaseError) => {
      console.error("Database pool shutdown failed:", databaseError);
      process.exitCode = 1;
    });
  });
}

process.once("SIGINT", () => shutdown("SIGINT"));
process.once("SIGTERM", () => shutdown("SIGTERM"));
