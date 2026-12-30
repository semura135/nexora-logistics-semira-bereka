import { Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute";
import AdminLayout from "../components/layout/AdminLayout";

import HomePage from "../pages/public/HomePage";
import ShipmentManagement from "../pages/public/services/ShipmentManagement";
import FleetManagement from "../pages/public/services/FleetManagement";
import DispatchManagement from "../pages/public/services/DispatchManagement";
import Login from "../pages/other/Login";
import Dashboard from "../pages/staff/Dashboard";
import Shipments from "../pages/staff/Shipments";
import CreateShipment from "../pages/staff/CreateShipment";
import AssignShipment from "../pages/staff/dispatcher/AssignShipment";
import DriverDashboard from "../pages/driver/DriverDashboard";
import PublicTracking from "../pages/public/services/PublicTracking";
import NotFound from "../pages/other/NotFound";
import Drivers from "../pages/staff/Drivers";
import Vehicles from "../pages/staff/Vehicles";
import Users from "../pages/staff/admin/Users";
import Inbox from "../pages/staff/admin/Inbox";

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public pages */}
      <Route path="/" element={<HomePage />} />
      <Route
        path="/services/shipment-management"
        element={<ShipmentManagement />}
      />
      <Route path="/services/fleet-management" element={<FleetManagement />} />
      <Route
        path="/services/dispatch-management"
        element={<DispatchManagement />}
      />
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
          <Route path="/inbox" element={<Inbox />} />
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
