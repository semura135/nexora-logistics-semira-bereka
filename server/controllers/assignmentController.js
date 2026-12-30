
import pool from "../config/db.js";

export const assignShipment = async (req, res, next) => {
  const shipmentId = Number(req.params.id);
  const body = req.body;

  // Validate shipment ID.
  if (!Number.isSafeInteger(shipmentId) || shipmentId <= 0) {
    return res.status(400).json({
      success: false,
      message: "Invalid shipment ID.",
    });
  }

  // Validate request body.
  if (
    body === null ||
    typeof body !== "object" ||
    Array.isArray(body)
  ) {
    return res.status(400).json({
      success: false,
      message: "A valid request body is required.",
    });
  }

  const allowedFields = ["driver_id", "vehicle_id"];

  if (Object.keys(body).some((field) => !allowedFields.includes(field))) {
    return res.status(400).json({
      success: false,
      message: "Request contains unsupported fields.",
    });
  }

  const { driver_id, vehicle_id } = body;

  if (
    !Number.isSafeInteger(driver_id) ||
    driver_id <= 0 ||
    !Number.isSafeInteger(vehicle_id) ||
    vehicle_id <= 0
  ) {
    return res.status(400).json({
      success: false,
      message: "Valid driver_id and vehicle_id are required.",
    });
  }

  let client;
  let transactionStarted = false;

  try {
    client = await pool.connect();

    await client.query("BEGIN");
    transactionStarted = true;

    // 1. Lock the Shipment row.
    const shipmentResult = await client.query(
      `SELECT id, status, weight_kg
       FROM shipments
       WHERE id = $1
       FOR UPDATE`,
      [shipmentId],
    );

    if (shipmentResult.rowCount === 0) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(404).json({
        success: false,
        message: "Shipment not found.",
      });
    }

    const shipment = shipmentResult.rows[0];

    if (shipment.status !== "pending") {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(409).json({
        success: false,
        message: "Only Pending shipments can be assigned.",
      });
    }

    // 2. Lock the Vehicle row.
    // Vehicle updates and assignments use the same vehicle-first lock order.
    const vehicleResult = await client.query(
      `SELECT id, plate_no, capacity_kg, status
       FROM vehicles
       WHERE id = $1
       FOR UPDATE`,
      [vehicle_id],
    );

    if (vehicleResult.rowCount === 0) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(404).json({
        success: false,
        message: "Vehicle not found.",
      });
    }

    const vehicle = vehicleResult.rows[0];

    if (vehicle.status !== "available") {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(409).json({
        success: false,
        message: "Vehicle is not available.",
      });
    }

    // 3. Find the Driver's linked User ID.
    // This lookup does not acquire a row lock.
    const ownerResult = await client.query(
      `SELECT user_id
       FROM drivers
       WHERE id = $1`,
      [driver_id],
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

    // 4. Lock the User row before the Driver row.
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
        message: "Driver account not found.",
      });
    }

    if (!userResult.rows[0].is_active) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(409).json({
        success: false,
        message: "Driver account is inactive.",
      });
    }

    // 5. Lock the Driver row.
    const driverResult = await client.query(
      `SELECT id, user_id, status
       FROM drivers
       WHERE id = $1 AND user_id = $2
       FOR UPDATE`,
      [driver_id, userId],
    );

    if (driverResult.rowCount === 0) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(404).json({
        success: false,
        message: "Driver not found.",
      });
    }

    const driver = driverResult.rows[0];

    if (driver.status !== "available") {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(409).json({
        success: false,
        message: "Driver is not available.",
      });
    }

    // 6. Check vehicle capacity when both weights are provided.
    if (
      vehicle.capacity_kg !== null &&
      shipment.weight_kg !== null &&
      Number(vehicle.capacity_kg) < Number(shipment.weight_kg)
    ) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(409).json({
        success: false,
        message: "Vehicle capacity is insufficient for this shipment.",
      });
    }

    // 7. Check for existing active assignment conflicts.
    const conflictResult = await client.query(
      `SELECT id
       FROM assignments
       WHERE is_active = TRUE
         AND (
           shipment_id = $1
           OR driver_id = $2
           OR vehicle_id = $3
         )
       ORDER BY id
       FOR UPDATE`,
      [shipmentId, driver_id, vehicle_id],
    );

    if (conflictResult.rowCount > 0) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(409).json({
        success: false,
        message:
          "Shipment, driver, or vehicle already has an active assignment.",
      });
    }

    // 8. Create the active assignment.
    const assignmentResult = await client.query(
      `INSERT INTO assignments (
         shipment_id,
         driver_id,
         vehicle_id,
         is_active
       )
       VALUES ($1, $2, $3, TRUE)
       RETURNING id, shipment_id, driver_id, vehicle_id, is_active, assigned_at`,
      [shipmentId, driver_id, vehicle_id],
    );

    // 9. Mark the Driver as busy.
    await client.query(
      `UPDATE drivers
       SET status = 'busy'
       WHERE id = $1`,
      [driver_id],
    );

    // 10. Mark the Vehicle as in use.
    await client.query(
      `UPDATE vehicles
       SET status = 'in_use'
       WHERE id = $1`,
      [vehicle_id],
    );

    // 11. Change the Shipment status to assigned.
    await client.query(
      `UPDATE shipments
       SET status = 'assigned'
       WHERE id = $1`,
      [shipmentId],
    );

    // 12. Record the status history event.
    await client.query(
      `INSERT INTO shipment_status_history (
         shipment_id,
         status,
         changed_by
       )
       VALUES ($1, 'assigned', $2)`,
      [shipmentId, req.user.id],
    );

    // All operations succeed together.
    await client.query("COMMIT");
    transactionStarted = false;

    return res.status(201).json({
      success: true,
      message: "Shipment assigned successfully.",
      assignment: assignmentResult.rows[0],
    });
  } catch (error) {
    if (client && transactionStarted) {
      try {
        await client.query("ROLLBACK");
      } catch (rollbackError) {
        console.error("Assignment rollback failed:", rollbackError);
      }
    }

    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message:
          "An active assignment conflict occurred. Please check resource availability.",
      });
    }

    next(error);
  } finally {
    client?.release();
  }
};
