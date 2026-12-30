import express from "express";
import { getDashboardSummary } from "../controllers/dashboardController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

const router = express.Router();

router.use(authMiddleware);

router.get("/", authorizeRoles("admin", "staff"), getDashboardSummary);
router.get("/summary", authorizeRoles("admin", "staff"), getDashboardSummary);

export default router;
