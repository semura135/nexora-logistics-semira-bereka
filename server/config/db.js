
import dotenv from "dotenv";
import pg from "pg";

// Load environment variables from the project root.
dotenv.config({ path: "../.env" });

const { Pool } = pg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

pool.on("error", (error) => {
  console.error("Unexpected PostgreSQL pool error:", error);
});

export default pool;
