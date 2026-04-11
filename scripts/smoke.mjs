/**
 * Production smoke: `next start` on SMOKE_PORT (default 3997), verify routes, exit.
 * Run: npm run smoke (builds first).
 */
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { verifyRoutes } from "./verify-routes.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const webRoot = join(__dirname, "..");
const require = createRequire(join(webRoot, "package.json"));
const nextBin = require.resolve("next/dist/bin/next");

const port = Number(process.env.SMOKE_PORT ?? 3997);
const base = `http://127.0.0.1:${port}`;

function waitForRootOk(timeoutMs = 90_000) {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    const tick = async () => {
      if (Date.now() - start > timeoutMs) {
        reject(new Error(`Server did not respond within ${timeoutMs}ms`));
        return;
      }
      try {
        const r = await fetch(`${base}/`, { redirect: "manual" });
        if (r.status === 200) {
          resolve(undefined);
          return;
        }
      } catch {
        /* retry */
      }
      setTimeout(tick, 400);
    };
    tick();
  });
}

async function main() {
  const child = spawn(process.execPath, [nextBin, "start", "-p", String(port)], {
    cwd: webRoot,
    stdio: ["ignore", "pipe", "pipe"],
    env: { ...process.env, PORT: String(port) },
  });

  let serverReady = false;
  let shuttingDown = false;

  const crashDuringStartup = new Promise((_, reject) => {
    child.once("error", reject);
    child.on("exit", (code, signal) => {
      if (shuttingDown || serverReady) return;
      if (code !== 0 && code !== null) {
        reject(new Error(`next start exited with code ${code}`));
      } else if (signal) {
        reject(new Error(`next start killed by ${signal}`));
      }
    });
  });

  child.stderr?.on("data", (d) => process.stderr.write(d));
  child.stdout?.on("data", (d) => process.stdout.write(d));

  try {
    await Promise.race([waitForRootOk(), crashDuringStartup]);
    serverReady = true;
  } catch (e) {
    shuttingDown = true;
    child.kill("SIGTERM");
    throw e;
  }

  const { failures } = await verifyRoutes(base);
  shuttingDown = true;
  child.kill("SIGTERM");

  if (failures.length) {
    console.error("Smoke failed:\n", failures.join("\n"));
    process.exit(1);
  }
  console.log(`Smoke OK — routes verified at ${base}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
