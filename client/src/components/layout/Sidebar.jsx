import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  PlusCircle,
  Truck,
  ClipboardList,
  LogOut,
  Users,
  CarFront,
} from "lucide-react";
import useAuth from "../../hooks/useAuth";

export default function Sidebar() {
  const { user, logout } = useAuth();

  const role = user?.role;

  const adminLinks = [
    { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { to: "/shipments", label: "Shipments", icon: Package },
    { to: "/shipments/new", label: "Create Shipment", icon: PlusCircle },
    { to: "/drivers", label: "Drivers", icon: Truck },
    { to: "/vehicles", label: "Vehicles", icon: CarFront },
    { to: "/users", label: "Users", icon: Users },
  ];

  const staffLinks = [
    { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { to: "/shipments", label: "Shipments", icon: Package },
    { to: "/shipments/new", label: "Create Shipment", icon: PlusCircle },
    { to: "/assignments", label: "Assignments", icon: ClipboardList },
    { to: "/drivers", label: "Drivers", icon: Truck },
    { to: "/vehicles", label: "Vehicles", icon: CarFront },
  ];

  const driverLinks = [{ to: "/driver", label: "My Deliveries", icon: Truck }];

  const links =
    role === "admin"
      ? adminLinks
      : role === "staff"
        ? staffLinks
        : role === "driver"
          ? driverLinks
          : [];

  return (
    <aside className="flex min-h-screen w-64 shrink-0 flex-col border-r border-slate-200 bg-white">
      <div className="flex h-20 items-center gap-3 border-b border-slate-100 px-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-700 text-white">
          <Package size={22} />
        </div>
        <span className="text-xl font-extrabold text-slate-900">
          Nexora<span className="text-blue-700">.</span>
        </span>
      </div>

      <div className="px-4 py-6">
        <p className="mb-3 px-3 text-xs font-bold uppercase tracking-wider text-slate-400">
          Workspace
        </p>

        <nav className="space-y-1">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/shipments"}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-semibold transition ${
                  isActive
                    ? "bg-blue-50 text-blue-700"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`
              }
            >
              <Icon size={19} />
              {label}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="mt-auto border-t border-slate-100 p-4">
        <div className="mb-4 px-2">
          <p className="truncate text-sm font-bold text-slate-800">
            {user?.full_name || user?.fullName || "User"}
          </p>
          <p className="text-xs capitalize text-slate-500">{role}</p>
        </div>

        <button
          onClick={logout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm font-semibold text-slate-600 hover:bg-red-50 hover:text-red-700"
        >
          <LogOut size={18} />
          Sign out
        </button>
      </div>
    </aside>
  );
}
