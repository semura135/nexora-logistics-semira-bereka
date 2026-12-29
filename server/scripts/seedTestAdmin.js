import dotenv from "dotenv";

dotenv.config({ path: "../.env" });

const testDatabaseUrl = process.env.TEST_DATABASE_URL;

if (!testDatabaseUrl) {
  throw new Error("TEST_DATABASE_URL must be configured.");
}

const database = new URL(testDatabaseUrl);

if (
  !["localhost", "127.0.0.1", "::1"].includes(database.hostname) ||
  database.pathname !== "/nexora_logistics_test"
) {
  throw new Error(
    "Test admin seeding is restricted to the local nexora_logistics_test database.",
  );
}

process.env.DATABASE_URL = testDatabaseUrl;
await import("./seedAdmin.js");
