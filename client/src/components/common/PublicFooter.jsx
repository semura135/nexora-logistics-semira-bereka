import { ArrowRight } from "lucide-react";

export default function PublicFooter() {
  return (
    <footer className="bg-slate-950 text-white">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-14 md:grid-cols-2 md:px-8 lg:grid-cols-4">
        <div className="lg:col-span-1">
          <a href="/#home" className="inline-flex flex-col">
            <span className="text-2xl font-extrabold tracking-tight">
              NEXORA
            </span>
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-400">
              Logistics
            </span>
          </a>

          <p className="mt-5 max-w-xs text-sm leading-7 text-slate-400">
            A connected platform for shipment management, fleet coordination,
            dispatch, and shipment tracking.
          </p>
        </div>

        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-white">
            Quick Links
          </h3>

          <ul className="mt-5 space-y-3 text-sm text-slate-400">
            <li>
              <a href="/#home" className="transition hover:text-white">
                Home
              </a>
            </li>
            <li>
              <a href="/#services" className="transition hover:text-white">
                Services
              </a>
            </li>
            <li>
              <a
                href="/#how-it-works"
                className="transition hover:text-white"
              >
                How It Works
              </a>
            </li>
            <li>
              <a href="/#about" className="transition hover:text-white">
                About Us
              </a>
            </li>
            <li>
              <a href="/#faq" className="transition hover:text-white">
                FAQ
              </a>
            </li>
            <li>
              <a href="/#contact" className="transition hover:text-white">
                Contact
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-white">
            Our Services
          </h3>

          <ul className="mt-5 space-y-3 text-sm text-slate-400">
            <li>
              <a
                href="/services/shipment-management"
                className="transition hover:text-white"
              >
                Shipment Management
              </a>
            </li>
            <li>
              <a
                href="/services/fleet-management"
                className="transition hover:text-white"
              >
                Fleet Management
              </a>
            </li>
            <li>
              <a
                href="/services/dispatch-management"
                className="transition hover:text-white"
              >
                Dispatch Management
              </a>
            </li>
            <li>
              <a href="/track" className="transition hover:text-white">
                Shipment Tracking
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-white">
            Internal Access
          </h3>

          <p className="mt-5 text-sm leading-7 text-slate-400">
            Authorized team members can access the internal logistics
            management system through the staff login page.
          </p>

          <a
            href="/login"
            className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-blue-400 transition hover:text-blue-300"
          >
            Staff Login
            <ArrowRight size={16} />
          </a>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-6 text-xs text-slate-500 md:flex-row md:items-center md:justify-between md:px-8">
          <p>
            © {new Date().getFullYear()} Nexora Logistics. All rights
            reserved.
          </p>
          <p>Logistics Management System</p>
        </div>
      </div>
    </footer>
  );
}
