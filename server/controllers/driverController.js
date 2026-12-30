
import bcrypt from "bcrypt";
import pool from "../config/db.js";

// GET /api/drivers
// Admin and Staff can view driver records.
export const getAllDrivers = async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT d.id, d.user_id, u.full_name, u.email,
              u.is_active, d.license_no, d.phone, d.status
       FROM drivers d
       JOIN users u ON u.id = d.user_id
       ORDER BY d.id DESC`,
    );

    return res.status(200).json({
      success: true,
      count: result.rowCount,
      drivers: result.rows,
    });
  } catch (error) {
    return next(error);
  }
};

// GET /api/drivers/:id
// Admin and Staff can view an individual driver.
export const getDriverById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!/^[1-9]\d*$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid driver ID.",
      });
    }

    const result = await pool.query(
      `SELECT d.id, d.user_id, u.full_name, u.email,
              u.is_active, d.license_no, d.phone, d.status
       FROM drivers d
       JOIN users u ON u.id = d.user_id
       WHERE d.id = $1`,
      [id],
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Driver not found.",
      });
    }

    return res.status(200).json({
      success: true,
      driver: result.rows[0],
    });
  } catch (error) {
    return next(error);
  }
};

// POST /api/drivers
// Create the Driver account and Driver profile in one transaction.
export const createDriver = async (req, res, next) => {
  try {
    const allowedFields = [
      "full_name",
      "email",
      "password",
      "license_no",
      "phone",
    ];

    const body = req.body ?? {};

    if (
      typeof body !== "object" ||
      Array.isArray(body)
    ) {
      return res.status(400).json({
        success: false,
        message: "A valid request body is required.",
      });
    }

    const unknownFields = Object.keys(body).filter(
      (field) => !allowedFields.includes(field),
    );

    if (unknownFields.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Unsupported fields: ${unknownFields.join(", ")}.`,
      });
    }

    const {
      full_name,
      email,
      password,
      license_no,
      phone,
    } = body;

    if (
      typeof full_name !== "string" ||
      !full_name.trim() ||
      full_name.trim().length > 100
    ) {
      return res.status(400).json({
        success: false,
        message:
          "A valid full name of at most 100 characters is required.",
      });
    }

    if (
      typeof email !== "string" ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
      email.trim().length > 150
    ) {
      return res.status(400).json({
        success: false,
        message:
          "A valid email address of at most 150 characters is required.",
      });
    }

    if (typeof password !== "string" || password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters.",
      });
    }

    if (
      typeof license_no !== "string" ||
      !license_no.trim() ||
      license_no.trim().length > 50
    ) {
      return res.status(400).json({
        success: false,
        message:
          "A valid license number of at most 50 characters is required.",
      });
    }

    if (
      typeof phone !== "string" ||
      !phone.trim() ||
      phone.trim().length > 20
    ) {
      return res.status(400).json({
        success: false,
        message:
          "A valid phone number of at most 20 characters is required.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const normalizedLicense = license_no.trim();

    const passwordHash = await bcrypt.hash(password, 12);
    const client = await pool.connect();

    try {
      await client.query("BEGIN");

      // Create the linked User account.
      const userResult = await client.query(
        `INSERT INTO users (full_name, email, password_hash, role)
         VALUES ($1, $2, $3, 'driver')
         RETURNING id, full_name, email, role, is_active`,
        [
          full_name.trim(),
          normalizedEmail,
          passwordHash,
        ],
      );

      const user = userResult.rows[0];

      // Create the Driver profile using the new User ID.
      const driverResult = await client.query(
        `INSERT INTO drivers (user_id, license_no, phone)
         VALUES ($1, $2, $3)
         RETURNING id, user_id, license_no, phone, status`,
        [
          user.id,
          normalizedLicense,
          phone.trim(),
        ],
      );

      await client.query("COMMIT");

      return res.status(201).json({
        success: true,
        message:
          "Driver account and profile created successfully.",
        driver: {
          ...driverResult.rows[0],
          full_name: user.full_name,
          email: user.email,
          is_active: user.is_active,
        },
      });
    } catch (error) {
      try {
        await client.query("ROLLBACK");
      } catch (rollbackError) {
        console.error(
          "Driver creation rollback failed:",
          rollbackError,
        );
      }

      if (error.code === "23505") {
        if (error.constraint === "users_email_key") {
          return res.status(409).json({
            success: false,
            message:
              "An account with this email already exists.",
          });
        }

        if (error.constraint === "drivers_license_no_key") {
          return res.status(409).json({
            success: false,
            message:
              "A driver with this license number already exists.",
          });
        }
      }

      throw error;
    } finally {
      client.release();
    }
  } catch (error) {
    return next(error);
  }
};

// PUT /api/drivers/:id
// Admin can update Driver account and operational details.
export const updateDriver = async (req, res, next) => {
  const { id } = req.params;

  if (!/^[1-9]\d*$/.test(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid driver ID.",
    });
  }

  const allowedFields = [
    "full_name",
    "email",
    "license_no",
    "phone",
    "is_active",
    "status",
  ];

  const body = req.body;

  if (
    !body ||
    typeof body !== "object" ||
    Array.isArray(body)
  ) {
    return res.status(400).json({
      success: false,
      message: "A valid request body is required.",
    });
  }

  const providedFields = Object.keys(body);

  if (providedFields.length === 0) {
    return res.status(400).json({
      success: false,
      message: "Provide at least one field to update.",
    });
  }

  const unknownFields = providedFields.filter(
    (field) => !allowedFields.includes(field),
  );

  if (unknownFields.length > 0) {
    return res.status(400).json({
      success: false,
      message: `Unsupported fields: ${unknownFields.join(", ")}.`,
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
          "Full name must be a non-empty string of at most 100 characters.",
      });
    }

    updates.full_name = body.full_name.trim();
  }

  if (Object.hasOwn(body, "email")) {
    if (
      typeof body.email !== "string" ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim()) ||
      body.email.trim().length > 150
    ) {
      return res.status(400).json({
        success: false,
        message:
          "A valid email address of at most 150 characters is required.",
      });
    }

    updates.email = body.email.trim().toLowerCase();
  }

  if (Object.hasOwn(body, "license_no")) {
    if (
      typeof body.license_no !== "string" ||
      !body.license_no.trim() ||
      body.license_no.trim().length > 50
    ) {
      return res.status(400).json({
        success: false,
        message:
          "License number must be a non-empty string of at most 50 characters.",
      });
    }

    updates.license_no = body.license_no.trim();
  }

  if (Object.hasOwn(body, "phone")) {
    if (
      typeof body.phone !== "string" ||
      !body.phone.trim() ||
      body.phone.trim().length > 20
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Phone number must be a non-empty string of at most 20 characters.",
      });
    }

    updates.phone = body.phone.trim();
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

  if (Object.hasOwn(body, "status")) {
    if (!["available", "inactive"].includes(body.status)) {
      return res.status(400).json({
        success: false,
        message:
          "Operational status must be available or inactive. Assignment workflows manage busy status.",
      });
    }

    updates.status = body.status;
  }

  let client;
  let transactionStarted = false;

  try {
    client = await pool.connect();

    await client.query("BEGIN");
    transactionStarted = true;

    // Read the linked User ID.
    // This initial lookup does not acquire a row lock.
    const ownerResult = await client.query(
      `SELECT user_id
       FROM drivers
       WHERE id = $1`,
      [id],
    );

    if (ownerResult.rowCount === 0) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(404).json({
        success: false,
        message: "Driver not found.",
      });
    }

    const userId = ownerResult.rows[0].user_id;

    // Lock the User row first.
    // User Management uses this same locking order.
    const userResult = await client.query(
      `SELECT id, is_active
       FROM users
       WHERE id = $1
       FOR UPDATE`,
      [userId],
    );

    if (userResult.rowCount === 0) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(404).json({
        success: false,
        message: "Driver not found.",
      });
    }

    // Lock the Driver row second.
    const driverResult = await client.query(
      `SELECT id, user_id, status
       FROM drivers
       WHERE id = $1
         AND user_id = $2
       FOR UPDATE`,
      [id, userId],
    );

    if (driverResult.rowCount === 0) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(404).json({
        success: false,
        message: "Driver not found.",
      });
    }

    // Preserve the properties used by the existing update logic.
    const currentDriver = {
      ...driverResult.rows[0],
      is_active: userResult.rows[0].is_active,
    };

    const deactivatingAccount =
      updates.is_active === false &&
      currentDriver.is_active === true;

    const changingOperationalStatus =
      updates.status !== undefined &&
      updates.status !== currentDriver.status;

    // Lock active assignments after User and Driver rows.
    // An active assignment prevents account deactivation
    // or manual operational status changes.
    if (deactivatingAccount || changingOperationalStatus) {
      const assignmentResult = await client.query(
        `SELECT id
         FROM assignments
         WHERE driver_id = $1
           AND is_active = TRUE
         FOR UPDATE`,
        [currentDriver.id],
      );

      if (assignmentResult.rowCount > 0) {
        await client.query("ROLLBACK");
        transactionStarted = false;

        return res.status(409).json({
          success: false,
          message:
            "Cannot deactivate this account or change operational status while the driver has an active assignment.",
        });
      }
    }

    const userUpdates = {};
    const driverUpdates = {};

    if (updates.full_name !== undefined) {
      userUpdates.full_name = updates.full_name;
    }

    if (updates.email !== undefined) {
      userUpdates.email = updates.email;
    }

    if (updates.is_active !== undefined) {
      userUpdates.is_active = updates.is_active;

      if (deactivatingAccount) {
        // Invalidate all previously issued JWTs.
        await client.query(
          `UPDATE users
           SET token_version = token_version + 1
           WHERE id = $1`,
          [currentDriver.user_id],
        );
      }
    }

    if (updates.license_no !== undefined) {
      driverUpdates.license_no = updates.license_no;
    }

    if (updates.phone !== undefined) {
      driverUpdates.phone = updates.phone;
    }

    if (updates.status !== undefined) {
      driverUpdates.status = updates.status;
    }

    // Update User account fields.
    if (Object.keys(userUpdates).length > 0) {
      const values = [];
      const setClauses = [];

      for (const [field, value] of Object.entries(userUpdates)) {
        values.push(value);
        setClauses.push(`${field} = $${values.length}`);
      }

      values.push(currentDriver.user_id);

      await client.query(
        `UPDATE users
         SET ${setClauses.join(", ")}
         WHERE id = $${values.length}`,
        values,
      );
    }

    // Update Driver profile fields.
    if (Object.keys(driverUpdates).length > 0) {
      const values = [];
      const setClauses = [];

      for (const [field, value] of Object.entries(driverUpdates)) {
        values.push(value);
        setClauses.push(`${field} = $${values.length}`);
      }

      values.push(currentDriver.id);

      await client.query(
        `UPDATE drivers
         SET ${setClauses.join(", ")}
         WHERE id = $${values.length}`,
        values,
      );
    }

    // Return the updated Driver without exposing password data.
    const updatedResult = await client.query(
      `SELECT d.id, d.user_id, u.full_name, u.email,
              u.is_active, d.license_no, d.phone, d.status
       FROM drivers d
       JOIN users u ON u.id = d.user_id
       WHERE d.id = $1`,
      [currentDriver.id],
    );

    await client.query("COMMIT");
    transactionStarted = false;

    return res.status(200).json({
      success: true,
      message: "Driver updated successfully.",
      driver: updatedResult.rows[0],
    });
  } catch (error) {
    if (client && transactionStarted) {
      try {
        await client.query("ROLLBACK");
      } catch (rollbackError) {
        console.error(
          "Driver update rollback failed:",
          rollbackError,
        );
      }
    }

    if (error.code === "23505") {
      if (error.constraint === "users_email_key") {
        return res.status(409).json({
          success: false,
          message:
            "An account with this email already exists.",
        });
      }

      if (error.constraint === "drivers_license_no_key") {
        return res.status(409).json({
          success: false,
          message:
            "A driver with this license number already exists.",
        });
      }
    }

    return next(error);
  } finally {
    client?.release();
  }
};
