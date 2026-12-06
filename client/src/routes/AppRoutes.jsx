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
import Drivers from "../pages/Drivers";
import Vehicles from "../pages/Vehicles";
import Users from "../pages/Users";

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public pages */}
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<Login />} />
      <Route path="/track" element={<PublicTracking />} />

      {/* Admin and Staff pages */}
      <Route element={<ProtectedRoute allowedRoles={["admin", "staff"]} />}>
        <Route element={<AdminLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/shipments" element={<Shipments />} />
          <Route path="/shipments/new" element={<CreateShipment />} />
          <Route path="/drivers" element={<Drivers />} />
          <Route path="/vehicles" element={<Vehicles />} />
        </Route>
      </Route>

      {/* Staff-only pages */}
      <Route element={<ProtectedRoute allowedRoles={["staff"]} />}>
        <Route element={<AdminLayout />}>
          <Route path="/assignments" element={<AssignShipment />} />
        </Route>
      </Route>

      {/* Admin-only pages */}
      <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
        <Route element={<AdminLayout />}>
          <Route path="/users" element={<Users />} />
        </Route>
      </Route>

      {/* Driver-only pages */}
      <Route element={<ProtectedRoute allowedRoles={["driver"]} />}>
        <Route element={<AdminLayout />}>
          <Route path="/driver" element={<DriverDashboard />} />
        </Route>
      </Route>

      {/* Redirects and fallback */}
      <Route path="/admin" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
