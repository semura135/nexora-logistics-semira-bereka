
import express from "express";
import {
  getMyShipments,
} from "../controllers/driverWorkflowController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

const router = express.Router();

router.use(authMiddleware, authorizeRoles("driver"));

router.get("/shipments", getMyShipments);

export default router;
