
import express from "express";
import {
  getAllVehicles,
  getVehicleById,
  createVehicle,
  updateVehicle,
} from "../controllers/vehicleController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

const router = express.Router();

// All vehicle routes require authentication.
router.use(authMiddleware);

// Admin and Staff can view vehicles.
router.get("/", authorizeRoles("admin", "staff"), getAllVehicles);
router.get("/:id", authorizeRoles("admin", "staff"), getVehicleById);

// Only Admin can create and update vehicles.
router.post("/", authorizeRoles("admin"), createVehicle);
router.put("/:id", authorizeRoles("admin"), updateVehicle);

export default router;
