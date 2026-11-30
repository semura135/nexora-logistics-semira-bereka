
import express from "express";
import {
  getAllShipments,
  createShipment,
  updateShipment,
} from "../controllers/shipmentController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

const router = express.Router();

router.use(authMiddleware, authorizeRoles("admin", "staff"));

router.get("/", getAllShipments);
router.post("/", createShipment);
router.put("/:id", updateShipment);

export default router;
