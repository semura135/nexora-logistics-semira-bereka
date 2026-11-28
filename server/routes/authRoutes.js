
import express from "express";
import { login, logout } from "../controllers/authController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import loginLimiter from "../middleware/loginLimiter.js";

const router = express.Router();

// Login
router.post("/login", loginLimiter, login);

// Logout
router.post("/logout", authMiddleware, logout);

// Verify current authenticated user
router.get("/me", authMiddleware, (req, res) => {
  res.status(200).json({
    success: true,
    user: req.user,
  });
});

export default router;
