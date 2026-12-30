
import dotenv from "dotenv";
import bcrypt from "bcrypt";
import pool from "../config/db.js";

dotenv.config({ path: "../.env" });

const seedAdmin = async () => {
  const name = process.env.ADMIN_NAME?.trim();
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!name || !email || !password) {
    throw new Error("ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD must be configured.");
  }

  if (password.length < 8) {
    throw new Error("ADMIN_PASSWORD must contain at least 8 characters.");
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("ADMIN_EMAIL must be a valid email address.");
  }

  const existingUser = await pool.query(
    "SELECT id, role FROM users WHERE email = $1",
    [email],
  );

  if (existingUser.rowCount > 0) {
    console.log(
      `An account with this email already exists (role: ${existingUser.rows[0].role}). No changes were made.`,
    );
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);

  await pool.query(
    `INSERT INTO users (full_name, email, password_hash, role)
     VALUES ($1, $2, $3, 'admin')`,
    [name, email, passwordHash],
  );

  console.log("Admin account created successfully.");
};

try {
  await seedAdmin();
} catch (error) {
  console.error("Admin seed failed:", error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
