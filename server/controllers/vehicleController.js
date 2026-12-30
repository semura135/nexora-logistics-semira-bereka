import pool from "../config/db.js";

// GET /api/vehicles
export const getAllVehicles = async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT id, plate_no, type, capacity_kg, status
       FROM vehicles
       ORDER BY id DESC`,
    );

    return res.status(200).json({
      success: true,
      count: result.rowCount,
      vehicles: result.rows,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/vehicles/:id
export const getVehicleById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!/^[1-9]\d*$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid vehicle ID.",
      });
    }

    const result = await pool.query(
      `SELECT id, plate_no, type, capacity_kg, status
       FROM vehicles
       WHERE id = $1`,
      [id],
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Vehicle not found.",
      });
    }

    return res.status(200).json({
      success: true,
      vehicle: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/vehicles
export const createVehicle = async (req, res, next) => {
  try {
    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
      return res.status(400).json({
        success: false,
        message: "A valid request body is required.",
      });
    }
    const { plate_no, type, capacity_kg, status = "available" } = req.body;

    if (typeof plate_no !== "string" || !plate_no.trim()) {
      return res.status(400).json({
        success: false,
        message: "Vehicle plate number is required.",
      });
    }

    const normalizedPlate = plate_no.trim().toUpperCase();

    if (normalizedPlate.length > 20) {
      return res.status(400).json({
        success: false,
        message: "Plate number cannot exceed 20 characters.",
      });
    }

    if (
      type !== undefined &&
      type !== null &&
      (typeof type !== "string" || type.trim().length > 50)
    ) {
      return res.status(400).json({
        success: false,
        message: "Vehicle type must be a string of at most 50 characters.",
      });
    }

    let capacity = null;

    if (capacity_kg !== undefined && capacity_kg !== null) {
      if (
        typeof capacity_kg !== "number" &&
        (typeof capacity_kg !== "string" || !capacity_kg.trim())
      ) {
        return res.status(400).json({
          success: false,
          message: "Vehicle capacity must be a positive number.",
        });
      }

      capacity = Number(capacity_kg);

      if (!Number.isFinite(capacity) || capacity <= 0) {
        return res.status(400).json({
          success: false,
          message: "Vehicle capacity must be a positive number.",
        });
      }
    }

    if (!["available", "unavailable"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Initial status must be available or unavailable.",
      });
    }

    const result = await pool.query(
      `INSERT INTO vehicles (plate_no, type, capacity_kg, status)
       VALUES ($1, $2, $3, $4)
       RETURNING id, plate_no, type, capacity_kg, status`,
      [normalizedPlate, type?.trim() || null, capacity, status],
    );

    return res.status(201).json({
      success: true,
      message: "Vehicle created successfully.",
      vehicle: result.rows[0],
    });
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "A vehicle with this plate number already exists.",
      });
    }

    next(error);
  }
};

// PUT /api/vehicles/:id
export const updateVehicle = async (req, res, next) => {
  const { id } = req.params;

  if (!/^[1-9]\d*$/.test(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid vehicle ID.",
    });
  }

  const allowedFields = ["plate_no", "type", "capacity_kg", "status"];
  const body = req.body;

  if (!body || typeof body !== "object" || Array.isArray(body)) {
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

  if (Object.hasOwn(body, "plate_no")) {
    if (typeof body.plate_no !== "string" || !body.plate_no.trim()) {
      return res.status(400).json({
        success: false,
        message: "Vehicle plate number cannot be empty.",
      });
    }

    updates.plate_no = body.plate_no.trim().toUpperCase();

    if (updates.plate_no.length > 20) {
      return res.status(400).json({
        success: false,
        message: "Plate number cannot exceed 20 characters.",
      });
    }
  }

  if (Object.hasOwn(body, "type")) {
    if (
      body.type !== null &&
      (typeof body.type !== "string" || body.type.trim().length > 50)
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Vehicle type must be a string of at most 50 characters or null.",
      });
    }

    updates.type = body.type === null ? null : body.type.trim() || null;
  }

  if (Object.hasOwn(body, "capacity_kg")) {
    if (body.capacity_kg === null) {
      updates.capacity_kg = null;
    } else {
      if (
        typeof body.capacity_kg !== "number" &&
        (typeof body.capacity_kg !== "string" || !body.capacity_kg.trim())
      ) {
        return res.status(400).json({
          success: false,
          message: "Vehicle capacity must be a positive number or null.",
        });
      }

      const capacity = Number(body.capacity_kg);

      if (!Number.isFinite(capacity) || capacity <= 0) {
        return res.status(400).json({
          success: false,
          message: "Vehicle capacity must be a positive number or null.",
        });
      }

      updates.capacity_kg = capacity;
    }
  }

  if (Object.hasOwn(body, "status")) {
    if (!["available", "unavailable"].includes(body.status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be available or unavailable.",
      });
    }

    updates.status = body.status;
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Lock the vehicle first. Assignment workflows must use
    // the same vehicle-first lock order.
    const vehicleResult = await client.query(
      `SELECT id, plate_no, type, capacity_kg, status
       FROM vehicles
       WHERE id = $1
       FOR UPDATE`,
      [id],
    );

    if (vehicleResult.rowCount === 0) {
      await client.query("ROLLBACK");

      return res.status(404).json({
        success: false,
        message: "Vehicle not found.",
      });
    }

    const currentVehicle = vehicleResult.rows[0];

    // A status change must not conflict with an active assignment.
    if (
      updates.status !== undefined &&
      updates.status !== currentVehicle.status
    ) {
      const assignmentResult = await client.query(
        `SELECT id
         FROM assignments
         WHERE vehicle_id = $1
           AND is_active = TRUE
         FOR UPDATE`,
        [id],
      );

      if (assignmentResult.rowCount > 0) {
        await client.query("ROLLBACK");

        return res.status(409).json({
          success: false,
          message:
            "Cannot change vehicle status while it has an active assignment.",
        });
      }
    }

    const values = [];
    const setClauses = [];

    for (const [field, value] of Object.entries(updates)) {
      values.push(value);
      setClauses.push(`${field} = $${values.length}`);
    }

    values.push(id);

    const updateResult = await client.query(
      `UPDATE vehicles
       SET ${setClauses.join(", ")}
       WHERE id = $${values.length}
       RETURNING id, plate_no, type, capacity_kg, status`,
      values,
    );

    await client.query("COMMIT");

    return res.status(200).json({
      success: true,
      message: "Vehicle updated successfully.",
      vehicle: updateResult.rows[0],
    });
  } catch (error) {
    try {
      await client.query("ROLLBACK");
    } catch (rollbackError) {
      console.error("Vehicle update rollback failed:", rollbackError);
    }

    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "A vehicle with this plate number already exists.",
      });
    }

    next(error);
  } finally {
    client.release();
  }
};
