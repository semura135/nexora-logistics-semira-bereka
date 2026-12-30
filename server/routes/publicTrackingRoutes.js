import express from "express";
import { rateLimit } from "express-rate-limit";
import { trackShipment } from "../controllers/publicTrackingController.js";

const router = express.Router();
const trackingLimit = Number(process.env.PUBLIC_TRACKING_RATE_LIMIT ?? 30);

if (!Number.isSafeInteger(trackingLimit) || trackingLimit < 1) {
  throw new Error("PUBLIC_TRACKING_RATE_LIMIT must be a positive integer.");
}

const trackingLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: trackingLimit,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many tracking requests. Try again later.",
  },
});

router.use(trackingLimiter);
router.get("/:trackingNumber", trackShipment);

export default router;
