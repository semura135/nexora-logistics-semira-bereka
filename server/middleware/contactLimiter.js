import { rateLimit } from "express-rate-limit";

const contactLimit = Number(process.env.CONTACT_SUBMISSION_RATE_LIMIT ?? 8);

if (!Number.isSafeInteger(contactLimit) || contactLimit < 1) {
  throw new Error("CONTACT_SUBMISSION_RATE_LIMIT must be a positive integer.");
}

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: contactLimit,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many contact submissions. Try again later.",
  },
});

export default contactLimiter;
