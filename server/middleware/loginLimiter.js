
import { ipKeyGenerator } from "express-rate-limit";

const WINDOW_MS = 15 * 60 * 1000;
const failedAttempts = new Map();

const getLoginKey = (req) => {
  const ip = ipKeyGenerator(req.ip);
  const email =
    typeof req.body?.email === "string"
      ? req.body.email.trim().toLowerCase()
      : "";

  return `${ip}:${email}`;
};

const sendLimitResponse = (res, remainingMs) => {
  const minutes = Math.max(1, Math.ceil(remainingMs / 60_000));

  res.set("Retry-After", String(Math.ceil(remainingMs / 1000)));
  return res.status(429).json({
    success: false,
    message: `Too many failed login attempts. Try again in ${minutes} minute${minutes === 1 ? "" : "s"}.`,
  });
};

const sendPendingLimitResponse = (res) => {
  res.set("Retry-After", "1");
  return res.status(429).json({
    success: false,
    message: "Too many login attempts. Try again shortly.",
  });
};

const cleanupInterval = setInterval(() => {
  const now = Date.now();

  for (const [key, state] of failedAttempts) {
    state.timestamps = state.timestamps.filter(
      (timestamp) => now - timestamp < WINDOW_MS,
    );

    if (state.blockedUntil && state.blockedUntil <= now) {
      state.blockedUntil = null;
    }

    if (!state.timestamps.length && !state.blockedUntil && !state.pending) {
      failedAttempts.delete(key);
    }
  }
}, WINDOW_MS);

cleanupInterval.unref();

const createState = () => ({
  timestamps: [],
  blockedUntil: null,
  pending: 0,
});

const trackAttemptResult = (key, res) => {
  let completed = false;

  const finish = (countAsFailure) => {
    if (completed) {
      return;
    }

    completed = true;
    const now = Date.now();
    const state = failedAttempts.get(key) ?? createState();
    state.pending = Math.max(0, state.pending - 1);
    state.timestamps = state.timestamps.filter(
      (timestamp) => now - timestamp < WINDOW_MS,
    );

    if (countAsFailure) {
      state.timestamps.push(now);
    }

    if (state.timestamps.length >= 5) {
      state.timestamps = [];
      state.blockedUntil = now + WINDOW_MS;
    }

    if (!state.timestamps.length && !state.blockedUntil && !state.pending) {
      failedAttempts.delete(key);
    } else {
      failedAttempts.set(key, state);
    }
  };

  res.once("finish", () => {
    finish(
      res.statusCode >= 400 &&
        res.statusCode < 500 &&
        res.statusCode !== 429,
    );
  });
  res.once("close", () => {
    if (!res.writableFinished) {
      finish(false);
    }
  });
};

const loginLimiter = (req, res, next) => {
  const key = getLoginKey(req);
  const now = Date.now();
  const state = failedAttempts.get(key) ?? createState();

  if (state.blockedUntil > now) {
    return sendLimitResponse(res, state.blockedUntil - now);
  }

  if (state.blockedUntil) {
    state.blockedUntil = null;
  }

  state.timestamps = state.timestamps.filter(
    (timestamp) => now - timestamp < WINDOW_MS,
  );

  if (state.timestamps.length + state.pending >= 5) {
    return sendPendingLimitResponse(res);
  }

  state.pending += 1;
  failedAttempts.set(key, state);
  trackAttemptResult(key, res);

  return next();
};

export default loginLimiter;
