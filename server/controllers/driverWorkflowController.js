
import pool from "../config/db.js";

// GET /api/driver/shipments
// A Driver can only see shipments assigned to their own Driver profile.
export const getMyShipments = async (req, res, next) => {
  try {
    const driverResult = await pool.query(
      `SELECT u.full_name, d.license_no
       FROM drivers d
       JOIN users u ON u.id = d.user_id
       WHERE d.user_id = $1`,
      [req.user.id],
    );

    if (driverResult.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Driver profile not found.",
      });
    }

    const result = await pool.query(
      `SELECT
         s.id,
         s.tracking_number,
         s.sender_name,
         s.receiver_name,
         s.origin,
         s.destination,
         s.description,
         s.weight_kg,
         s.status,
         a.assigned_at,
         v.plate_no AS vehicle_plate
       FROM drivers d
       JOIN assignments a ON a.driver_id = d.id
       JOIN shipments s ON s.id = a.shipment_id
       JOIN vehicles v ON v.id = a.vehicle_id
       WHERE d.user_id = $1
         AND a.is_active = TRUE
       ORDER BY a.assigned_at DESC`,
      [req.user.id],
    );

    return res.status(200).json({
      success: true,
      count: result.rows.length,
      driver: driverResult.rows[0],
      shipments: result.rows,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/shipments/:id/status
// A Driver can update only their own active shipment.
export const updateDriverShipmentStatus = async (req, res, next) => {
  const client = await pool.connect();

  try {
    const shipmentId = Number(req.params.id);
    const { status, note } = req.body ?? {};

    if (
      !Number.isSafeInteger(shipmentId) ||
      shipmentId <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid shipment ID.",
      });
    }

    const allowedStatuses = [
      "picked_up",
      "in_transit",
      "delivered",
      "failed",
    ];

    if (typeof status !== "string" || !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid shipment status.",
      });
    }

    if (status === "failed" && (typeof note !== "string" || !note.trim())) {
      return res.status(400).json({
        success: false,
        message: "A note is required when a shipment fails.",
      });
    }

    if (note !== undefined && typeof note !== "string") {
      return res.status(400).json({
        success: false,
        message: "Note must be a string.",
      });
    }

    await client.query("BEGIN");

    // Lock the shipment first, matching the assignment workflow's lock order.
    const shipmentResult = await client.query(
      `SELECT id, status
       FROM shipments
       WHERE id = $1
       FOR UPDATE`,
      [shipmentId],
    );

    if (shipmentResult.rows.length === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({
        success: false,
        message: "Shipment not found.",
      });
    }

    const shipment = shipmentResult.rows[0];

    const transitions = {
      assigned: ["picked_up"],
      picked_up: ["in_transit", "failed"],
      in_transit: ["delivered", "failed"],
    };

    if (!transitions[shipment.status]?.includes(status)) {
      await client.query("ROLLBACK");
      return res.status(409).json({
        success: false,
        message: `Cannot change shipment status from ${shipment.status} to ${status}.`,
      });
    }

    // Lock assigned resources before the assignment, matching other workflows.
    const assignmentResult = await client.query(
      `SELECT
         a.id,
         a.driver_id,
         a.vehicle_id,
         d.user_id
       FROM assignments a
       JOIN drivers d ON d.id = a.driver_id
       WHERE a.shipment_id = $1
         AND a.is_active = TRUE`,
      [shipmentId],
    );

    if (assignmentResult.rows.length === 0) {
      await client.query("ROLLBACK");
      return res.status(409).json({
        success: false,
        message: "No active driver assignment exists for this shipment.",
      });
    }

    const assignment = assignmentResult.rows[0];

    if (assignment.user_id !== req.user.id) {
      await client.query("ROLLBACK");
      return res.status(403).json({
        success: false,
        message: "You are not assigned to this shipment.",
      });
    }

    const vehicleResult = await client.query(
      `SELECT id
       FROM vehicles
       WHERE id = $1
       FOR UPDATE`,
      [assignment.vehicle_id],
    );

    const userResult = await client.query(
      `SELECT id, is_active
       FROM users
       WHERE id = $1
       FOR UPDATE`,
      [req.user.id],
    );

    const driverResult = await client.query(
      `SELECT id, user_id
       FROM drivers
       WHERE id = $1
       FOR UPDATE`,
      [assignment.driver_id],
    );

    if (
      vehicleResult.rowCount === 0 ||
      userResult.rowCount === 0 ||
      driverResult.rowCount === 0 ||
      !userResult.rows[0].is_active ||
      driverResult.rows[0].user_id !== req.user.id
    ) {
      await client.query("ROLLBACK");
      return res.status(409).json({
        success: false,
        message: "The active driver assignment is no longer valid.",
      });
    }

    const lockedAssignmentResult = await client.query(
      `SELECT id, driver_id, vehicle_id
       FROM assignments
       WHERE id = $1
         AND shipment_id = $2
         AND is_active = TRUE
       FOR UPDATE`,
      [assignment.id, shipmentId],
    );

    if (
      lockedAssignmentResult.rowCount === 0 ||
      lockedAssignmentResult.rows[0].driver_id !== assignment.driver_id ||
      lockedAssignmentResult.rows[0].vehicle_id !== assignment.vehicle_id
    ) {
      await client.query("ROLLBACK");
      return res.status(409).json({
        success: false,
        message: "The active driver assignment changed. Refresh and try again.",
      });
    }

    // Update shipment status.
    await client.query(
      `UPDATE shipments
       SET status = $1
       WHERE id = $2`,
      [status, shipmentId],
    );

    // Record every status change.
    await client.query(
      `INSERT INTO shipment_status_history
         (shipment_id, status, note, changed_by)
       VALUES ($1, $2, $3, $4)`,
      [shipmentId, status, status === "failed" ? note.trim() : note ?? null, req.user.id],
    );

    // Terminal statuses release the Driver and Vehicle.
    if (status === "delivered" || status === "failed") {
      await client.query(
        `UPDATE assignments
         SET is_active = FALSE
         WHERE id = $1`,
        [assignment.id],
      );

      await client.query(
        `UPDATE drivers
         SET status = 'available'
         WHERE id = $1`,
        [assignment.driver_id],
      );

      await client.query(
        `UPDATE vehicles
         SET status = 'available'
         WHERE id = $1`,
        [assignment.vehicle_id],
      );
    }

    await client.query("COMMIT");

    return res.status(200).json({
      success: true,
      message: "Shipment status updated successfully.",
      shipment: {
        id: shipmentId,
        status,
      },
    });
  } catch (error) {
    await client.query("ROLLBACK");
    next(error);
  } finally {
    client.release();
  }
};
