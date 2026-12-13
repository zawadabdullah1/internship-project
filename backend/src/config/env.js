import "dotenv/config";

function readPort(name, fallback) {
  const port = Number(process.env[name] ?? fallback);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`${name} must be a valid TCP port.`);
  }
  return port;
}

export const config = Object.freeze({
  port: readPort("PORT", 3001),
  frontendOrigins: (process.env.FRONTEND_ORIGIN ??
    "http://localhost:5173,http://127.0.0.1:5173,http://127.0.0.1:4174")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
  database: Object.freeze({
    host: process.env.DB_HOST ?? "localhost",
    port: readPort("DB_PORT", 3306),
    name: process.env.DB_NAME ?? "",
    user: process.env.DB_USER ?? "",
    password: process.env.DB_PASSWORD ?? "",
  }),
});
