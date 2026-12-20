// Runs database migrations before `next build` when the site uses PostgreSQL
// (Vercel + Neon). Local development uses SQLite, which needs no migrations.
import { spawnSync } from "node:child_process";

const url = process.env.DATABASE_URL ?? "";
if (!url.startsWith("postgres")) {
  console.log("[migrate] DATABASE_URL is not PostgreSQL; skipping migrations.");
  process.exit(0);
}

console.log("[migrate] Applying database migrations…");
const result = spawnSync("npx", ["payload", "migrate"], { stdio: "inherit", env: process.env });
process.exit(result.status ?? 1);
