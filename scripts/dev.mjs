import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import net from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const backendDir = path.join(rootDir, "backend");
const frontendDir = path.join(rootDir, "frontend");
const isWindows = process.platform === "win32";
const npmCmd = isWindows ? "npm.cmd" : "npm";

function isPortOpen(port, host = "127.0.0.1") {
  return new Promise((resolve) => {
    const socket = net.createConnection({ port, host });
    socket.setTimeout(500);
    socket.once("connect", () => {
      socket.destroy();
      resolve(true);
    });
    socket.once("timeout", () => {
      socket.destroy();
      resolve(false);
    });
    socket.once("error", () => {
      socket.destroy();
      resolve(false);
    });
  });
}

async function ensureDatabase() {
  if (await isPortOpen(3306)) {
    console.log("[db] MariaDB is already running on port 3306.");
    return;
  }

  const xamppRoots = ["C:\\xampp", "D:\\xampp", "E:\\xampp"];
  const xamppRoot = xamppRoots.find((dir) =>
    fs.existsSync(path.join(dir, "mysql", "bin", "mysqld.exe")),
  );
  if (!isWindows || !xamppRoot) {
    console.warn(
      "[db] MariaDB is not listening on port 3306. Open XAMPP Control Panel and click 'Start' next to MySQL.",
    );
    return;
  }

  const mysqldPath = path.join(xamppRoot, "mysql", "bin", "mysqld.exe");
  const myIniPath = path.join(xamppRoot, "mysql", "bin", "my.ini");
  console.log(`[db] Starting XAMPP MariaDB from ${xamppRoot}...`);
  const args = fs.existsSync(myIniPath) ? [`--defaults-file=${myIniPath}`] : [];
  const dbProcess = spawn(mysqldPath, args, {
    detached: true,
    stdio: "ignore",
    windowsHide: true,
  });
  dbProcess.unref();

  for (let attempt = 0; attempt < 20; attempt += 1) {
    await new Promise((resolve) => setTimeout(resolve, 500));
    if (await isPortOpen(3306)) {
      console.log("[db] MariaDB is ready on port 3306.");
      return;
    }
  }

  console.warn(
    "[db] MariaDB did not open port 3306 in time. Check XAMPP MySQL logs if needed.",
  );
}

function ensureDependencies(dir, label) {
  if (fs.existsSync(path.join(dir, "node_modules"))) return;
  console.log(`[${label}] Installing dependencies...`);
  const result = spawnSync(npmCmd, ["install"], {
    cwd: dir,
    stdio: "inherit",
    shell: isWindows,
  });
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

function prefixStream(stream, prefix, target) {
  let buffer = "";
  stream.on("data", (chunk) => {
    buffer += chunk.toString();
    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop() ?? "";
    for (const line of lines) {
      target.write(`[${prefix}] ${line}\n`);
    }
  });
  stream.on("end", () => {
    if (buffer) target.write(`[${prefix}] ${buffer}\n`);
  });
}

function stopChild(child) {
  if (!child || child.killed) return;
  if (isWindows && child.pid) {
    spawnSync("taskkill", ["/pid", String(child.pid), "/T", "/F"], {
      stdio: "ignore",
      windowsHide: true,
    });
  } else {
    child.kill("SIGTERM");
  }
}

async function main() {
  await ensureDatabase();
  ensureDependencies(backendDir, "backend");
  ensureDependencies(frontendDir, "frontend");

  if (await isPortOpen(3306)) {
    console.log("[db] Ensuring database tables are migrated...");
    spawnSync(npmCmd, ["run", "db:migrate"], {
      cwd: backendDir,
      stdio: "inherit",
      shell: isWindows,
    });
  }

  console.log("[leadflow] Starting backend (http://localhost:3001) and frontend (http://localhost:5173)...");
  console.log("[leadflow] Press Ctrl+C to stop both servers.\n");

  const children = [
    { name: "backend", cwd: backendDir },
    { name: "frontend", cwd: frontendDir },
  ].map(({ name, cwd }) => {
    const child = spawn(npmCmd, ["run", "dev"], {
      cwd,
      shell: isWindows,
      stdio: ["ignore", "pipe", "pipe"],
    });
    prefixStream(child.stdout, name, process.stdout);
    prefixStream(child.stderr, name, process.stderr);
    return { name, child };
  });

  let shuttingDown = false;
  function shutdown(code = 0) {
    if (shuttingDown) return;
    shuttingDown = true;
    for (const { child } of children) stopChild(child);
    process.exit(code);
  }

  process.on("SIGINT", () => shutdown(0));
  process.on("SIGTERM", () => shutdown(0));

  for (const { name, child } of children) {
    child.on("exit", (code) => {
      if (!shuttingDown) {
        console.error(`[${name}] exited with code ${code ?? 0}. Stopping all services...`);
        shutdown(code ?? 1);
      }
    });
  }
}

main();
