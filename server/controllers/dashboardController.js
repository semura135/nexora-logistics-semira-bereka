import pool from "../config/db.js";

export const getDashboardSummary = async (req, res, next) => {
  try {
    const result = await pool.query(`
  SELECT
    (SELECT COUNT(*)::int FROM shipments) AS total_shipments,
    (SELECT COUNT(*)::int FROM shipments WHERE status = 'pending') AS pending_shipments,
    (SELECT COUNT(*)::int FROM shipments WHERE status = 'assigned') AS assigned_shipments,
    (SELECT COUNT(*)::int FROM shipments WHERE status = 'picked_up') AS picked_up_shipments,
    (SELECT COUNT(*)::int FROM shipments WHERE status = 'in_transit') AS in_transit_shipments,
    (SELECT COUNT(*)::int FROM shipments WHERE status = 'delivered') AS delivered_shipments,
    (SELECT COUNT(*)::int FROM shipments WHERE status = 'cancelled') AS cancelled_shipments,
    (SELECT COUNT(*)::int FROM shipments WHERE status = 'failed') AS failed_shipments,
    (SELECT COUNT(*)::int FROM drivers WHERE status = 'available') AS available_drivers,
    (SELECT COUNT(*)::int FROM vehicles WHERE status = 'available') AS available_vehicles
`);

    return res.status(200).json({
      success: true,
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};
