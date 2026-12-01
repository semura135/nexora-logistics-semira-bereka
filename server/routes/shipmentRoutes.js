import express from "express";
import {
  getAllShipments,
  createShipment,
  updateShipment,
  cancelShipment,
} from "../controllers/shipmentController.js";
import { updateDriverShipmentStatus } from "../controllers/driverWorkflowController.js";
import { assignShipment } from "../controllers/assignmentController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

const router = express.Router();

router.use(authMiddleware);

// Admin and Staff shipment management.
router.get("/", authorizeRoles("admin", "staff"), getAllShipments);
router.post("/", authorizeRoles("admin", "staff"), createShipment);
router.put("/:id", authorizeRoles("admin", "staff"), updateShipment);
router.patch("/:id/cancel", authorizeRoles("admin", "staff"), cancelShipment);

// Staff-only shipment assignment.
router.post("/:id/assign", authorizeRoles("staff"), assignShipment);

// Driver-only shipment status updates.
router.patch(
  "/:id/status",
  authorizeRoles("driver"),
  updateDriverShipmentStatus,
);

export default router;
