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
  Inbox,
  X,
} from "lucide-react";
import useAuth from "../../hooks/useAuth";

const LINKS_BY_ROLE = {
  admin: [
    { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { to: "/shipments", label: "Shipments", icon: Package },
    { to: "/shipments/new", label: "Create Shipment", icon: PlusCircle },
    { to: "/drivers", label: "Drivers", icon: Truck },
    { to: "/vehicles", label: "Vehicles", icon: CarFront },
    { to: "/inbox", label: "Inbox", icon: Inbox },
    { to: "/users", label: "Users", icon: Users },
  ],
  staff: [
    { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { to: "/shipments", label: "Shipments", icon: Package },
    { to: "/shipments/new", label: "Create Shipment", icon: PlusCircle },
    { to: "/assignments", label: "Assignments", icon: ClipboardList },
    { to: "/drivers", label: "Drivers", icon: Truck },
    { to: "/vehicles", label: "Vehicles", icon: CarFront },
  ],
  driver: [{ to: "/driver", label: "My Deliveries", icon: Truck }],
};

const ROLE_LABELS = {
  admin: "Administrator",
  staff: "Logistics Staff",
  driver: "Driver",
};

function SidebarContent({ onNavigate, onClose, showClose = false }) {
  const { user, logout } = useAuth();
  const role = user?.role;
  const links = LINKS_BY_ROLE[role] || [];
  const displayName = user?.full_name || user?.fullName || "User";

  return (
    <div className="flex h-full flex-col bg-white">
      <div className="flex h-16 shrink-0 items-center justify-between gap-2 border-b border-slate-200 px-5">
        <div className="flex min-w-0 items-center gap-2.5">
          <img
            src="/Nexora-Logo.png"
            alt="Nexora Logistics"
            className="h-8 w-8 shrink-0 rounded-full object-contain"
          />
          <span className="truncate text-base font-bold tracking-tight text-slate-900">
            Nexora Logistics
          </span>
        </div>

        {showClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-200"
          >
            <X size={18} />
          </button>
        )}
      </div>

      <nav
        aria-label="Workspace navigation"
        className="flex-1 overflow-y-auto px-3 py-4"
      >
        <ul className="space-y-1">
          {links.map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={to === "/shipments"}
                onClick={onNavigate}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-200 ${
                    isActive
                      ? "bg-blue-50 text-blue-700"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`
                }
              >
                <Icon size={18} className="shrink-0" aria-hidden="true" />
                <span className="truncate">{label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="shrink-0 border-t border-slate-200 p-3">
        <div className="mb-2 px-3 py-1.5">
          <p className="truncate text-sm font-semibold text-slate-900">
            {displayName}
          </p>
          <p className="text-xs text-slate-500">
            {ROLE_LABELS[role] || role}
          </p>
        </div>

        <button
          type="button"
          onClick={logout}
          className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-red-50 hover:text-red-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-200"
        >
          <LogOut size={17} className="shrink-0" aria-hidden="true" />
          Sign out
        </button>
      </div>
    </div>
  );
}

export default function Sidebar({ mobileOpen = false, onClose = () => {} }) {
  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden w-60 shrink-0 border-r border-slate-200 bg-white lg:sticky lg:top-0 lg:block lg:h-screen">
        <SidebarContent />
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-slate-950/50 backdrop-blur-[1px] lg:hidden"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              onClose();
            }
          }}
        >
          <aside className="drawer-enter h-full w-64 max-w-[82vw] border-r border-slate-200 bg-white shadow-xl">
            <SidebarContent
              showClose
              onClose={onClose}
              onNavigate={onClose}
            />
          </aside>
        </div>
      )}
    </>
  );
}
