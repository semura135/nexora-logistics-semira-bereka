import pool from "../config/db.js";

export const getDashboardSummary = async (req, res, next) => {
  try {
    const [summaryResult, recentShipmentsResult] = await Promise.all([
      pool.query(`
        SELECT
          (SELECT COUNT(*)::int FROM shipments) AS total_shipments,
          (SELECT COUNT(*)::int FROM shipments
           WHERE status IN ('pending', 'assigned', 'picked_up', 'in_transit'))
            AS active_shipments,
          (SELECT COUNT(*)::int FROM shipments WHERE status = 'pending') AS pending_shipments,
          (SELECT COUNT(*)::int FROM shipments WHERE status = 'assigned') AS assigned_shipments,
          (SELECT COUNT(*)::int FROM shipments WHERE status = 'picked_up') AS picked_up_shipments,
          (SELECT COUNT(*)::int FROM shipments WHERE status = 'in_transit') AS in_transit_shipments,
          (SELECT COUNT(*)::int FROM shipments WHERE status = 'delivered') AS delivered_shipments,
          (SELECT COUNT(*)::int FROM shipments WHERE status = 'cancelled') AS cancelled_shipments,
          (SELECT COUNT(*)::int FROM shipments WHERE status = 'failed') AS failed_shipments,
          (SELECT COUNT(*)::int
           FROM drivers d
           JOIN users u ON u.id = d.user_id
           WHERE d.status = 'available' AND u.is_active = TRUE)
            AS available_drivers,
          (SELECT COUNT(*)::int
           FROM drivers d
           JOIN users u ON u.id = d.user_id
           WHERE d.status = 'busy' AND u.is_active = TRUE)
            AS busy_drivers,
          (SELECT COUNT(*)::int FROM drivers WHERE status = 'inactive')
            AS inactive_drivers,
          (SELECT COUNT(*)::int FROM vehicles WHERE status = 'available')
            AS available_vehicles,
          (SELECT COUNT(*)::int FROM vehicles WHERE status = 'in_use')
            AS in_use_vehicles,
          (SELECT COUNT(*)::int FROM vehicles WHERE status = 'unavailable')
            AS unavailable_vehicles
      `),
      pool.query(`
        SELECT id, tracking_number, receiver_name, destination, status, created_at
        FROM shipments
        ORDER BY created_at DESC, id DESC
        LIMIT 5
      `),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        ...summaryResult.rows[0],
        recent_shipments: recentShipmentsResult.rows,
      },
    });
  } catch (error) {
    next(error);
  }
};
