// Runs one migration file on the database in server/.env. The file itself holds BEGIN … COMMIT, so it is
// saved completely or not at all.
// Usage: bun run db:migrate              (runs scripts/migrations/001_initial.sql)
//        bun run db:migrate <file.sql>   (for example scripts/migrations/002_dashboard_seed.sql)
import { readFile } from "node:fs/promises";

import { pool } from "../lib/db";

const file = process.argv[2] ?? "scripts/migrations/001_initial.sql";

try {
  await pool.query(await readFile(file, "utf8"));
  console.log(`Done: ${file}`);
} catch (error) {
  console.error(`Failed: ${file}\n${error.message}\n${error.detail ?? ""}\nNothing was saved.`);
  process.exitCode = 1;
} finally {
  await pool.end();
}
