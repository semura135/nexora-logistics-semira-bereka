
import express from "express";
import {
  getAllShipments,
  createShipment,
  updateShipment,
} from "../controllers/shipmentController.js";
import { assignShipment } from "../controllers/assignmentController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

const router = express.Router();

router.use(authMiddleware, authorizeRoles("admin", "staff"));

router.get("/", getAllShipments);
router.post("/", createShipment);
router.put("/:id", updateShipment);

// Assignment is restricted to Logistics Staff.
router.post("/:id/assign", authorizeRoles("staff"), assignShipment);

export default router;
