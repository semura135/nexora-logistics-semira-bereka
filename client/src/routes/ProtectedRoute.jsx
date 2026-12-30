import { Navigate, Outlet } from "react-router-dom";
import useAuth from "../hooks/useAuth";

export default function ProtectedRoute({ allowedRoles }) {
  const { user } = useAuth();
  const token = localStorage.getItem("nexora_token");

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const homeRoute = user.role === "driver" ? "/driver" : "/dashboard";
    return <Navigate to={homeRoute} replace />;
  }

  return <Outlet />;
}
