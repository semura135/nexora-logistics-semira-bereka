import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";

export default function AdminLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 md:flex-row">
      <Sidebar />
      <main className="min-w-0 flex-1">
        <div className="border-b border-slate-200 bg-white px-4 py-4 sm:px-8 sm:py-5">
          <p className="text-sm font-medium text-slate-500">
            Nexora Logistics / Operations
          </p>
        </div>
        <div className="p-4 sm:p-6 md:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
