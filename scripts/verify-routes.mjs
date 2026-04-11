/**
 * HTTP smoke check for main pages + API presence.
 *   BASE_URL=http://127.0.0.1:3000 node scripts/verify-routes.mjs
 */
const baseDefault = "http://127.0.0.1:3000";

/** POST-only route: GET should be 405 (not 404). */
const paths = [
  { path: "/", expect: 200 },
  { path: "/record", expect: 200 },
  { path: "/insights", expect: 200 },
  { path: "/api/process", expect: 405, accept: "application/json" },
];

export async function verifyRoutes(baseUrl) {
  const base = String(baseUrl ?? process.env.BASE_URL ?? baseDefault).replace(
    /\/$/,
    "",
  );
  const failures = [];
  for (const { path: p, expect, accept } of paths) {
    const url = `${base}${p}`;
    let res;
    try {
      res = await fetch(url, {
        redirect: "manual",
        headers: {
          Accept: accept ?? "text/html",
        },
      });
    } catch (e) {
      failures.push(`${url} — fetch error: ${e?.message ?? e}`);
      continue;
    }
    if (res.status !== expect) {
      failures.push(`${url} — expected ${expect}, got ${res.status}`);
    }
  }
  return { base, failures, pathCount: paths.length };
}

async function main() {
  const { base, failures, pathCount } = await verifyRoutes();
  if (failures.length) {
    console.error("Route verification failed:\n", failures.join("\n"));
    process.exit(1);
  }
  console.log(`OK — ${pathCount} checks passed against ${base}`);
}

const isMain =
  process.argv[1]?.endsWith("verify-routes.mjs") ||
  process.argv[1]?.includes("verify-routes.mjs");
if (isMain) {
  main();
}
