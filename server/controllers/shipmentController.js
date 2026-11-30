
import { randomBytes } from "node:crypto";
import pool from "../config/db.js";

const shipmentFields = [
  "sender_name",
  "sender_phone",
  "receiver_name",
  "receiver_phone",
  "origin",
  "destination",
  "description",
  "weight_kg",
];

const validStatuses = [
  "pending",
  "assigned",
  "picked_up",
  "in_transit",
  "delivered",
  "cancelled",
  "failed",
];

const isValidBody = (body) =>
  body !== null &&
  typeof body === "object" &&
  !Array.isArray(body);

const validateText = (value, field, maxLength = Infinity) => {
  if (
    typeof value !== "string" ||
    !value.trim() ||
    value.trim().length > maxLength
  ) {
    return `${field} is required and must be a valid string.`;
  }

  return null;
};

const validateWeight = (value) => {
  if (value === null) return null;

  if (
    (typeof value !== "number" &&
      (typeof value !== "string" || !value.trim())) ||
    !Number.isFinite(Number(value)) ||
    Number(value) <= 0
  ) {
    return "Weight must be a positive number or null.";
  }

  return null;
};

// GET /api/shipments
export const getAllShipments = async (req, res, next) => {
  try {
    const { status, search } = req.query;

    if (status && !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid shipment status filter.",
      });
    }

    const conditions = [];
    const values = [];

    if (status) {
      values.push(status);
      conditions.push(`status = $${values.length}`);
    }

    if (search !== undefined) {
      if (typeof search !== "string" || search.trim().length > 100) {
        return res.status(400).json({
          success: false,
          message: "Search must be a string of at most 100 characters.",
        });
      }

      const searchTerm = `%${search.trim()}%`;

      values.push(searchTerm);
      const parameter = `$${values.length}`;

      conditions.push(`(
        tracking_number ILIKE ${parameter}
        OR sender_name ILIKE ${parameter}
        OR receiver_name ILIKE ${parameter}
        OR origin ILIKE ${parameter}
        OR destination ILIKE ${parameter}
      )`);
    }

    const whereClause =
      conditions.length > 0
        ? `WHERE ${conditions.join(" AND ")}`
        : "";

    const result = await pool.query(
      `SELECT
         id,
         tracking_number,
         sender_name,
         sender_phone,
         receiver_name,
         receiver_phone,
         origin,
         destination,
         description,
         weight_kg,
         status,
         created_by,
         created_at
       FROM shipments
       ${whereClause}
       ORDER BY created_at DESC, id DESC`,
      values,
    );

    return res.status(200).json({
      success: true,
      count: result.rowCount,
      shipments: result.rows,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/shipments
export const createShipment = async (req, res, next) => {
  if (!isValidBody(req.body)) {
    return res.status(400).json({
      success: false,
      message: "A valid request body is required.",
    });
  }

  const body = req.body;

  const unknownFields = Object.keys(body).filter(
    (field) => !shipmentFields.includes(field),
  );

  if (unknownFields.length > 0) {
    return res.status(400).json({
      success: false,
      message: `Unsupported fields: ${unknownFields.join(", ")}.`,
    });
  }

  const requiredFields = [
    ["sender_name", "Sender name"],
    ["sender_phone", "Sender phone"],
    ["receiver_name", "Receiver name"],
    ["receiver_phone", "Receiver phone"],
    ["origin", "Origin"],
    ["destination", "Destination"],
  ];

  for (const [field, label] of requiredFields) {
    const maxLength =
      field === "origin" || field === "destination"
        ? 150
        : Infinity;

    const error = validateText(body[field], label, maxLength);

    if (error) {
      return res.status(400).json({
        success: false,
        message: error,
      });
    }
  }

  if (
    body.description !== undefined &&
    body.description !== null &&
    typeof body.description !== "string"
  ) {
    return res.status(400).json({
      success: false,
      message: "Description must be a string or null.",
    });
  }

  if (body.weight_kg !== undefined) {
    const error = validateWeight(body.weight_kg);

    if (error) {
      return res.status(400).json({
        success: false,
        message: error,
      });
    }
  }

  const weight =
    body.weight_kg === undefined || body.weight_kg === null
      ? null
      : Number(body.weight_kg);

  const client = await pool.connect();

  try {
    let shipment;

    // Retry if the randomly generated tracking number collides.
    for (let attempt = 1; attempt <= 5; attempt++) {
      await client.query("BEGIN");

      const trackingNumber =
        `NX-${randomBytes(16).toString("hex")}`;

      try {
        const result = await client.query(
          `INSERT INTO shipments (
             tracking_number,
             sender_name,
             sender_phone,
             receiver_name,
             receiver_phone,
             origin,
             destination,
             description,
             weight_kg,
             status,
             created_by
           )
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'pending', $10)
           RETURNING *`,
          [
            trackingNumber,
            body.sender_name.trim(),
            body.sender_phone.trim(),
            body.receiver_name.trim(),
            body.receiver_phone.trim(),
            body.origin.trim(),
            body.destination.trim(),
            body.description?.trim() || null,
            weight,
            req.user.id,
          ],
        );

        shipment = result.rows[0];

        await client.query(
          `INSERT INTO shipment_status_history (
             shipment_id,
             status,
             changed_by
           )
           VALUES ($1, 'pending', $2)`,
          [shipment.id, req.user.id],
        );

        await client.query("COMMIT");
        break;
      } catch (error) {
        await client.query("ROLLBACK");

        if (
          error.code === "23505" &&
          attempt < 5
        ) {
          continue;
        }

        throw error;
      }
    }

    if (!shipment) {
      return res.status(500).json({
        success: false,
        message: "Could not generate a unique tracking number.",
      });
    }

    return res.status(201).json({
      success: true,
      message: "Shipment created successfully.",
      shipment,
    });
  } catch (error) {
    next(error);
  } finally {
    client.release();
  }
};

// PUT /api/shipments/:id
export const updateShipment = async (req, res, next) => {
  const { id } = req.params;

  if (!/^[1-9]\d*$/.test(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid shipment ID.",
    });
  }

  if (!isValidBody(req.body)) {
    return res.status(400).json({
      success: false,
      message: "A valid request body is required.",
    });
  }

  const body = req.body;
  const providedFields = Object.keys(body);

  if (providedFields.length === 0) {
    return res.status(400).json({
      success: false,
      message: "Provide at least one field to update.",
    });
  }

  const unknownFields = providedFields.filter(
    (field) => !shipmentFields.includes(field),
  );

  if (unknownFields.length > 0) {
    return res.status(400).json({
      success: false,
      message: `Unsupported fields: ${unknownFields.join(", ")}.`,
    });
  }

  const updates = {};

  for (const field of [
    "sender_name",
    "sender_phone",
    "receiver_name",
    "receiver_phone",
    "origin",
    "destination",
  ]) {
    if (Object.hasOwn(body, field)) {
      const maxLength =
        field === "origin" || field === "destination"
          ? 150
          : Infinity;

      const error = validateText(body[field], field, maxLength);

      if (error) {
        return res.status(400).json({
          success: false,
          message: error,
        });
      }

      updates[field] = body[field].trim();
    }
  }

  if (Object.hasOwn(body, "description")) {
    if (
      body.description !== null &&
      typeof body.description !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Description must be a string or null.",
      });
    }

    updates.description =
      body.description === null
        ? null
        : body.description.trim() || null;
  }

  if (Object.hasOwn(body, "weight_kg")) {
    const error = validateWeight(body.weight_kg);

    if (error) {
      return res.status(400).json({
        success: false,
        message: error,
      });
    }

    updates.weight_kg =
      body.weight_kg === null
        ? null
        : Number(body.weight_kg);
  }

  const values = [];
  const setClauses = [];

  for (const [field, value] of Object.entries(updates)) {
    values.push(value);
    setClauses.push(`${field} = $${values.length}`);
  }

  values.push(id);

  try {
    const result = await pool.query(
      `UPDATE shipments
       SET ${setClauses.join(", ")}
       WHERE id = $${values.length}
       RETURNING *`,
      values,
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Shipment not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Shipment updated successfully.",
      shipment: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};
