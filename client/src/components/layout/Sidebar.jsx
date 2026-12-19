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
    <aside className="flex w-full shrink-0 flex-col border-b border-slate-200 bg-white md:min-h-screen md:w-64 md:border-b-0 md:border-r">
      <div className="flex h-16 items-center gap-3 border-b border-slate-100 px-4 md:h-20 md:px-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-700 text-white">
          <Package size={22} />
        </div>
        <span className="text-xl font-extrabold text-slate-900">
          Nexora<span className="text-blue-700">.</span>
        </span>
      </div>

      <div className="min-w-0 px-3 py-3 md:px-4 md:py-6">
        <p className="mb-3 hidden px-3 text-xs font-bold uppercase tracking-wider text-slate-400 md:block">
          Workspace
        </p>

        <nav className="flex gap-1 overflow-x-auto md:block md:space-y-1">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/shipments"}
              className={({ isActive }) =>
                `flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2.5 text-sm font-semibold transition md:w-full md:gap-3 md:py-3 ${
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

      <div className="flex items-center justify-between gap-3 border-t border-slate-100 p-3 md:mt-auto md:block md:p-4">
        <div className="min-w-0 md:mb-4 md:px-2">
          <p className="truncate text-sm font-bold text-slate-800">
            {user?.full_name || user?.fullName || "User"}
          </p>
          <p className="text-xs capitalize text-slate-500">{role}</p>
        </div>

        <button
          onClick={logout}
          className="flex shrink-0 items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-600 hover:bg-red-50 hover:text-red-700 md:w-full md:gap-3 md:py-3"
        >
          <LogOut size={18} />
          Sign out
        </button>
      </div>
    </aside>
  );
}
