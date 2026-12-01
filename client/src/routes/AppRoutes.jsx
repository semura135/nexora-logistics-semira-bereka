import { Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute";
import AdminLayout from "../components/layout/AdminLayout";

import HomePage from "../pages/public/HomePage";
import Login from "../pages/Login";
import Dashboard from "../pages/Dashboard";
import Shipments from "../pages/Shipments";
import CreateShipment from "../pages/CreateShipment";
import AssignShipment from "../pages/AssignShipment";
import DriverDashboard from "../pages/DriverDashboard";
import PublicTracking from "../pages/PublicTracking";
import NotFound from "../pages/NotFound";

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<Login />} />
      <Route path="/track" element={<PublicTracking />} />

      <Route element={<ProtectedRoute allowedRoles={["admin", "staff"]} />}>
        <Route element={<AdminLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/shipments" element={<Shipments />} />
          <Route path="/shipments/new" element={<CreateShipment />} />
          <Route path="/assignments" element={<AssignShipment />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute allowedRoles={["driver"]} />}>
        <Route element={<AdminLayout />}>
          <Route path="/driver" element={<DriverDashboard />} />
        </Route>
      </Route>

      <Route path="/admin" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
