import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

export default function PublicFooter() {
  return (
    <footer className="bg-slate-950 text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-2 md:px-8 lg:grid-cols-4 lg:px-10">
        <div>
          <Link to="/#home" className="inline-flex items-center gap-3">
            <img
              src="/Nexora-Logo.png"
              alt="Nexora Logistics"
              className="h-9 w-9 rounded-full object-contain"
            />
            <span className="text-lg font-bold tracking-tight text-white">
              Nexora Logistics
            </span>
          </Link>

          <p className="mt-4 max-w-xs text-sm leading-6 text-slate-400">
            Shipment records, fleet coordination, dispatch workflows, and public
            tracking in one connected platform.
          </p>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
            Quick Links
          </h3>

          <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
            <li>
              <a href="/#home" className="transition-colors hover:text-white">
                Home
              </a>
            </li>
            <li>
              <a
                href="/#services"
                className="transition-colors hover:text-white"
              >
                Services
              </a>
            </li>
            <li>
              <a
                href="/#how-it-works"
                className="transition-colors hover:text-white"
              >
                How It Works
              </a>
            </li>
            <li>
              <a href="/#about" className="transition-colors hover:text-white">
                About Us
              </a>
            </li>
            <li>
              <a href="/#faq" className="transition-colors hover:text-white">
                FAQ
              </a>
            </li>
            <li>
              <a
                href="/#contact"
                className="transition-colors hover:text-white"
              >
                Contact
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
            Services
          </h3>

          <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
            <li>
              <Link
                to="/services/shipment-management"
                className="transition-colors hover:text-white"
              >
                Shipment Management
              </Link>
            </li>
            <li>
              <Link
                to="/services/fleet-management"
                className="transition-colors hover:text-white"
              >
                Fleet Management
              </Link>
            </li>
            <li>
              <Link
                to="/services/dispatch-management"
                className="transition-colors hover:text-white"
              >
                Dispatch Management
              </Link>
            </li>
            <li>
              <Link
                to="/track"
                className="transition-colors hover:text-white"
              >
                Shipment Tracking
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
            Internal Access
          </h3>

          <p className="mt-4 text-sm leading-6 text-slate-400">
            Authorized team members sign in here to manage daily operations.
          </p>

          <Link
            to="/login"
            className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-400 transition-colors hover:text-blue-300"
          >
            Staff Login
            <ArrowRight size={15} />
          </Link>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-5 text-xs text-slate-500 md:flex-row md:items-center md:justify-between md:px-8 lg:px-10">
          <p>© {new Date().getFullYear()} Nexora Logistics. All rights reserved.</p>
          <p>Logistics Management System</p>
        </div>
      </div>
    </footer>
  );
}
