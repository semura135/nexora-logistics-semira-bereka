
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import pool from "../config/db.js";

export const login = async (req, res, next) => {
  try {
   const email =
  typeof req.body?.email === "string"
    ? req.body.email.trim().toLowerCase()
    : "";

const password = req.body?.password;

    if (!email || typeof password !== "string" || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is not configured.");
    }

    const result = await pool.query(
      `SELECT id, full_name, email, password_hash, role,
              is_active, token_version
       FROM users
       WHERE email = $1`,
      [email],
    );

    const user = result.rows[0];

    if (
      !user ||
      !user.is_active ||
      !(await bcrypt.compare(password, user.password_hash))
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const token = jwt.sign(
      {
        sub: String(user.id),
        role: user.role,
        token_version: user.token_version,
      },
      process.env.JWT_SECRET,
      {
        algorithm: "HS256",
        expiresIn: "15m",
      },
    );

    res.set("Cache-Control", "no-store");

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      token,
      user: {
        id: user.id,
        fullName: user.full_name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const logout = async (req, res, next) => {
  try {
    await pool.query(
      `UPDATE users
       SET token_version = token_version + 1
       WHERE id = $1`,
      [req.user.id],
    );

    res.set("Cache-Control", "no-store");

    return res.status(200).json({
      success: true,
      message: "Logout successful.",
    });
  } catch (error) {
    next(error);
  }
};
