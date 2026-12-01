import pool from "../config/db.js";

export const trackShipment = async (req, res, next) => {
  try {
    const trackingNumber = req.params.trackingNumber?.trim();
    if (!trackingNumber) {
      return res.status(400).json({
        success: false,
        message: "Tracking number is required.",
      });
    }

    const result = await pool.query(
      `SELECT
          s.tracking_number,
          s.origin,
          s.destination,
          s.status,
          s.created_at,
          h.status AS history_status,
          h.changed_at
       FROM shipments s
       LEFT JOIN shipment_status_history h
          ON h.shipment_id = s.id
       WHERE s.tracking_number = $1
       ORDER BY h.changed_at ASC, h.id ASC`,
      [trackingNumber],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Shipment not found. Please check your tracking number.",
      });
    }

    const shipment = result.rows[0];

    const timeline = result.rows
      .filter((row) => row.history_status !== null)
      .map((row) => ({
        status: row.history_status,
        changed_at: row.changed_at,
      }));

    return res.status(200).json({
      success: true,
      data: {
        tracking_number: shipment.tracking_number,
        origin: shipment.origin,
        destination: shipment.destination,
        status: shipment.status,
        created_at: shipment.created_at,
        timeline,
      },
    });
  } catch (error) {
    next(error);
  }
};
