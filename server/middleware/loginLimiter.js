
import { rateLimit, ipKeyGenerator } from "express-rate-limit";

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,

  keyGenerator: (req) => {
    const ip = ipKeyGenerator(req.ip);
    const email =
      typeof req.body?.email === "string"
        ? req.body.email.trim().toLowerCase()
        : "";

    return `${ip}:${email}`;
  },

  handler: (req, res) => {
    res.status(429).json({
      success: false,
      message: "Too many failed login attempts. Try again in 15 minutes.",
    });
  },
});

export default loginLimiter;
