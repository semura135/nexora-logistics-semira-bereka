
import express from "express";
import {
  getAllUsers,
  createUser,
  updateUser,
} from "../controllers/userController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

const router = express.Router();

// All user-management routes require authentication and Admin access.
router.use(authMiddleware, authorizeRoles("admin"));

router.get("/", getAllUsers);
router.post("/", createUser);
router.put("/:id", updateUser);

export default router;
