import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import helmet from "helmet";
import authRoutes from "./routes/authRoutes.js";
import vehicleRoutes from "./routes/vehicleRoutes.js";
import driverRoutes from "./routes/driverRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import shipmentRoutes from "./routes/shipmentRoutes.js";
import driverWorkflowRoutes from "./routes/driverWorkflowRoutes.js";
import publicTrackingRoutes from "./routes/publicTrackingRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import {
  adminRouter as contactAdminRoutes,
  publicRouter as contactPublicRoutes,
} from "./routes/contactRoutes.js";
import authMiddleware from "./middleware/authMiddleware.js";

dotenv.config({ path: "../.env" });

const app = express();
const PORT = process.env.PORT || 5000;

// Trust only the explicitly configured number of proxy hops.
const trustProxyHops = Number(process.env.TRUST_PROXY_HOPS ?? 0);

if (!Number.isInteger(trustProxyHops) || trustProxyHops < 0) {
  throw new Error("TRUST_PROXY_HOPS must be a non-negative integer.");
}

app.set("trust proxy", trustProxyHops);

// Security and request middleware
app.use(helmet());

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
  }),
);

app.use(express.json({ limit: "10kb" }));
app.use("/api/auth", authRoutes);
app.use("/api/vehicles", vehicleRoutes);
app.use("/api/drivers", driverRoutes);
app.use("/api/users", userRoutes);
app.use("/api/shipments", shipmentRoutes);
app.use("/api/driver", driverWorkflowRoutes);
app.use("/api/track", publicTrackingRoutes);
app.use("/api/public/track", publicTrackingRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/contact", contactPublicRoutes);
app.use("/api/contact-messages", contactAdminRoutes);

// Health check
app.get("/api/health", authMiddleware, (req, res) => {
  res.status(200).json({
    success: true,
    message: "Nexora Logistics API is running",
  });
});

// Central error handler
app.use((err, req, res, next) => {
  console.error(err);

  const status = err.status || 500;

  res.status(status).json({
    success: false,
    message: status >= 500 ? "Internal server error" : err.message,
  });
});

app.listen(PORT, () => {
  console.log(`Nexora API running on http://localhost:${PORT}`);
});
