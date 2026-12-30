import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import pg from "pg";

const here = path.dirname(fileURLToPath(import.meta.url));
const migrationDir = path.resolve(here, "../database/migrations");

dotenv.config({ path: path.resolve(here, "../../.env") });

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "::1"]);
const ALLOWED_DATABASES = new Set([
  "nexora_logistics",
  "nexora_logistics_test",
]);

export async function applyMigrations(pool) {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version VARCHAR(100) PRIMARY KEY,
      applied_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);

  const files = (await fs.readdir(migrationDir))
    .filter((file) => file.endsWith(".sql"))
    .sort();
  const applied = [];

  for (const file of files) {
    const version = file.slice(0, -4);
    const existing = await pool.query(
      "SELECT version FROM schema_migrations WHERE version = $1",
      [version],
    );

    if (existing.rowCount > 0) {
      continue;
    }

    const sql = await fs.readFile(path.join(migrationDir, file), "utf8");
    const client = await pool.connect();

    try {
      await client.query("BEGIN");
      await client.query(sql);
      await client.query(
        "INSERT INTO schema_migrations (version) VALUES ($1)",
        [version],
      );
      await client.query("COMMIT");
      applied.push(version);
    } catch (error) {
      try {
        await client.query("ROLLBACK");
      } catch {
        // Keep the original migration error.
      }
      throw error;
    } finally {
      client.release();
    }
  }

  return applied;
}

function databaseTarget(connectionString) {
  let database;

  try {
    database = new URL(connectionString);
  } catch {
    throw new Error("DATABASE_URL is not a valid connection string.");
  }

  const name = decodeURIComponent(database.pathname.replace(/^\//, ""));

  if (!LOCAL_HOSTS.has(database.hostname)) {
    throw new Error("Refusing to migrate a non-local database.");
  }

  if (!ALLOWED_DATABASES.has(name)) {
    throw new Error(
      "Refusing to migrate a database other than nexora_logistics or nexora_logistics_test.",
    );
  }

  return name;
}

const isDirectRun =
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectRun) {
  const connectionString =
    process.env.MIGRATE_DATABASE_URL || process.env.DATABASE_URL;

  if (!connectionString) {
    console.error("DATABASE_URL is not configured.");
    process.exit(1);
  }

  const { Pool } = pg;
  const pool = new Pool({ connectionString });

  try {
    const name = databaseTarget(connectionString);
    const applied = await applyMigrations(pool);
    console.log(
      applied.length
        ? `Applied ${applied.join(", ")} on ${name}.`
        : `No pending migrations on ${name}.`,
    );
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}
