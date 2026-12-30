
import bcrypt from "bcrypt";
import pool from "../config/db.js";

// GET /api/users
// Admin can view internal user accounts.
// Password hashes are never returned.
export const getAllUsers = async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT id, full_name, email, role, is_active, created_at
       FROM users
       ORDER BY created_at DESC`,
    );

    return res.status(200).json({
      success: true,
      count: result.rowCount,
      users: result.rows,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/users
// Admin can create Admin or Staff accounts.
// Driver accounts must be created through POST /api/drivers.
export const createUser = async (req, res, next) => {
  try {
    const body = req.body ?? {};

    const fullName =
      typeof body.full_name === "string"
        ? body.full_name.trim()
        : "";

    const email =
      typeof body.email === "string"
        ? body.email.trim().toLowerCase()
        : "";

    const password = body.password;
    const role = body.role;

    if (!fullName || fullName.length > 100) {
      return res.status(400).json({
        success: false,
        message:
          "Full name is required and must not exceed 100 characters.",
      });
    }

    if (
      !email ||
      email.length > 150 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      return res.status(400).json({
        success: false,
        message: "A valid email address is required.",
      });
    }

    if (typeof password !== "string" || password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters.",
      });
    }

    if (!["admin", "staff"].includes(role)) {
      return res.status(400).json({
        success: false,
        message:
          "Role must be admin or staff. Driver accounts must be created through driver management.",
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const result = await pool.query(
      `INSERT INTO users (full_name, email, password_hash, role)
       VALUES ($1, $2, $3, $4)
       RETURNING id, full_name, email, role, is_active, created_at`,
      [fullName, email, passwordHash, role],
    );

    return res.status(201).json({
      success: true,
      message: "User created successfully.",
      user: result.rows[0],
    });
  } catch (error) {
    if (
      error.code === "23505" &&
      error.constraint === "users_email_key"
    ) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    return next(error);
  }
};

// PUT /api/users/:id
// Admin can update user details, role, and account activity.
export const updateUser = async (req, res, next) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({
      success: false,
      message: "Invalid user ID.",
    });
  }

  const body = req.body ?? {};

  const allowedFields = [
    "full_name",
    "email",
    "role",
    "is_active",
  ];

  const unknownFields = Object.keys(body).filter(
    (field) => !allowedFields.includes(field),
  );

  if (unknownFields.length > 0) {
    return res.status(400).json({
      success: false,
      message: `Unsupported field(s): ${unknownFields.join(", ")}.`,
    });
  }

  if (Object.keys(body).length === 0) {
    return res.status(400).json({
      success: false,
      message: "At least one field must be provided for update.",
    });
  }

  const updates = {};

  if (Object.hasOwn(body, "full_name")) {
    if (
      typeof body.full_name !== "string" ||
      !body.full_name.trim() ||
      body.full_name.trim().length > 100
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Full name is required and must not exceed 100 characters.",
      });
    }

    updates.full_name = body.full_name.trim();
  }

  if (Object.hasOwn(body, "email")) {
    if (typeof body.email !== "string") {
      return res.status(400).json({
        success: false,
        message: "A valid email address is required.",
      });
    }

    const email = body.email.trim().toLowerCase();

    if (
      !email ||
      email.length > 150 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      return res.status(400).json({
        success: false,
        message: "A valid email address is required.",
      });
    }

    updates.email = email;
  }

  if (Object.hasOwn(body, "role")) {
    if (!["admin", "staff", "driver"].includes(body.role)) {
      return res.status(400).json({
        success: false,
        message: "Role must be admin or staff.",
      });
    }

    if (body.role === "driver") {
      return res.status(400).json({
        success: false,
        message:
          "Driver accounts must be created through driver management.",
      });
    }

    updates.role = body.role;
  }

  if (Object.hasOwn(body, "is_active")) {
    if (typeof body.is_active !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "Account activity must be a boolean value.",
      });
    }

    updates.is_active = body.is_active;
  }

  let client;
  let transactionStarted = false;

  try {
    client = await pool.connect();

    await client.query("BEGIN");
    transactionStarted = true;

    // Lock the User row first.
    // Driver Management must use the same lock order.
    const userResult = await client.query(
      `SELECT id, full_name, email, role, is_active
       FROM users
       WHERE id = $1
       FOR UPDATE`,
      [id],
    );

    if (userResult.rowCount === 0) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    const currentUser = userResult.rows[0];

    // Lock the linked Driver profile after locking its User row.
    const driverResult = await client.query(
      `SELECT id, status
       FROM drivers
       WHERE user_id = $1
       FOR UPDATE`,
      [id],
    );

    const linkedDriver = driverResult.rows[0] ?? null;
    const isLinkedDriver = linkedDriver !== null;

    // A linked Driver account cannot have its role changed.
    if (
      isLinkedDriver &&
      updates.role !== undefined &&
      updates.role !== currentUser.role
    ) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(409).json({
        success: false,
        message:
          "The role of an account linked to a driver profile cannot be changed.",
      });
    }

    const deactivatingAccount =
      updates.is_active === false &&
      currentUser.is_active === true;

    // A Driver with an active assignment cannot be deactivated.
    if (deactivatingAccount && isLinkedDriver) {
      const assignmentResult = await client.query(
        `SELECT id
         FROM assignments
         WHERE driver_id = $1
           AND is_active = TRUE
         FOR UPDATE`,
        [linkedDriver.id],
      );

      if (assignmentResult.rowCount > 0) {
        await client.query("ROLLBACK");
        transactionStarted = false;

        return res.status(409).json({
          success: false,
          message:
            "Cannot deactivate this account while the driver has an active assignment.",
        });
      }
    }

    // Invalidate previously issued JWTs on account deactivation.
    if (deactivatingAccount) {
      await client.query(
        `UPDATE users
         SET token_version = token_version + 1
         WHERE id = $1`,
        [id],
      );
    }

    // Field names come exclusively from the fixed allowlist above.
    // All values remain parameterized.
    const setClauses = [];
    const values = [];

    for (const [field, value] of Object.entries(updates)) {
      values.push(value);
      setClauses.push(`${field} = $${values.length}`);
    }

    if (setClauses.length > 0) {
      values.push(id);

      await client.query(
        `UPDATE users
         SET ${setClauses.join(", ")}
         WHERE id = $${values.length}`,
        values,
      );
    }

    const updatedResult = await client.query(
      `SELECT id, full_name, email, role, is_active, created_at
       FROM users
       WHERE id = $1`,
      [id],
    );

    await client.query("COMMIT");
    transactionStarted = false;

    return res.status(200).json({
      success: true,
      message: "User updated successfully.",
      user: updatedResult.rows[0],
    });
  } catch (error) {
    if (client && transactionStarted) {
      try {
        await client.query("ROLLBACK");
      } catch (rollbackError) {
        console.error(
          "User update rollback failed:",
          rollbackError,
        );
      }
    }

    if (
      error.code === "23505" &&
      error.constraint === "users_email_key"
    ) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    return next(error);
  } finally {
    client?.release();
  }
};
