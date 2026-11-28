
import express from "express";
import {
  getAllDrivers,
  getDriverById,
  createDriver,
  updateDriver,
} from "../controllers/driverController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

const router = express.Router();

// All driver routes require authentication.
router.use(authMiddleware);

// Admin and Staff can view driver records.
router.get("/", authorizeRoles("admin", "staff"), getAllDrivers);
router.get("/:id", authorizeRoles("admin", "staff"), getDriverById);

// Only Admin can create and update driver records.
router.post("/", authorizeRoles("admin"), createDriver);
router.put("/:id", authorizeRoles("admin"), updateDriver);

export default router;
