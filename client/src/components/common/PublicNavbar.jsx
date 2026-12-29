import { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X, ArrowUpRight, ChevronDown } from "lucide-react";

const navigation = [
  { label: "Home", href: "/#home" },
  {
    label: "Services",
    children: [
      {
        label: "Shipment Management",
        href: "/services/shipment-management",
      },
      {
        label: "Fleet Management",
        href: "/services/fleet-management",
      },
      {
        label: "Dispatch Management",
        href: "/services/dispatch-management",
      },
      {
        label: "Shipment Tracking",
        href: "/track",
      },
    ],
  },
  { label: "How It Works", href: "/#how-it-works" },
  { label: "About Us", href: "/#about" },
  { label: "FAQ", href: "/#faq" },
  { label: "Contact", href: "/#contact" },
];

export default function PublicNavbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);

  const closeMenus = () => {
    setMenuOpen(false);
    setServicesOpen(false);
  };

  return (
    <header className="absolute inset-x-0 top-0 z-50">
      <nav
        className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:px-10"
        aria-label="Main navigation"
      >
        <a
          href="/#home"
          onClick={closeMenus}
          className="flex shrink-0 items-center gap-3"
          aria-label="Nexora home"
        >
          <img
            src="/Nexora-Logo.png"
            alt="Nexora"
            className="h-11 w-11 rounded-full object-contain"
          />

          <span className="text-xl font-extrabold tracking-tight text-white">
            Nexora Logistics
          </span>
        </a>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-6 xl:flex">
          {navigation.map((item) =>
            item.children ? (
              <div key={item.label} className="relative">
                <button
                  type="button"
                  onClick={() => setServicesOpen((open) => !open)}
                  aria-expanded={servicesOpen}
                  aria-haspopup="true"
                  className="flex items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-white/90 transition hover:text-blue-300"
                >
                  {item.label}
                  <ChevronDown
                    size={15}
                    className={`transition-transform ${
                      servicesOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {servicesOpen && (
                  <div className="absolute left-0 top-full mt-3 w-64 overflow-hidden rounded-lg border border-white/10 bg-slate-950/95 p-1.5 shadow-xl backdrop-blur-md">
                    {item.children.map((child) => (
                      <Link
                        key={child.label}
                        to={child.href}
                        onClick={closeMenus}
                        className="block rounded-md px-3.5 py-2.5 text-sm font-medium text-white/85 transition-colors hover:bg-white/10 hover:text-blue-300"
                      >
                        {child.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <a
                key={item.label}
                href={item.href}
                onClick={closeMenus}
                className="whitespace-nowrap text-sm font-semibold text-white/90 transition hover:text-blue-300"
              >
                {item.label}
              </a>
            ),
          )}
        </div>

        {/* Staff Login */}
        <Link
          to="/login"
          className="hidden shrink-0 items-center gap-2 rounded-md bg-white px-4 py-2.5 text-sm font-bold text-slate-900 shadow-sm transition hover:bg-blue-50 xl:inline-flex"
        >
          Staff Login
          <ArrowUpRight size={16} />
        </Link>

        {/* Mobile Menu Button */}
        <button
          type="button"
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={menuOpen}
          onClick={() => {
            setMenuOpen((open) => !open);
            setServicesOpen(false);
          }}
          className="rounded-lg border border-white/20 bg-white/10 p-2 text-white backdrop-blur-md xl:hidden"
        >
          {menuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </nav>

      {/* Mobile Navigation */}
      {menuOpen && (
        <div className="mx-5 max-h-[80vh] overflow-y-auto rounded-xl border border-white/15 bg-slate-950/95 p-5 shadow-2xl backdrop-blur-xl xl:hidden">
          <div className="flex flex-col gap-5">
            {navigation.map((item) =>
              item.children ? (
                <div key={item.label}>
                  <button
                    type="button"
                    onClick={() => setServicesOpen((open) => !open)}
                    aria-expanded={servicesOpen}
                    className="flex w-full items-center justify-between font-semibold text-white transition hover:text-blue-300"
                  >
                    {item.label}
                    <ChevronDown
                      size={18}
                      className={`transition-transform ${
                        servicesOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {servicesOpen && (
                    <div className="mt-3 flex flex-col gap-1 border-l border-white/20 pl-4">
                      {item.children.map((child) => (
                        <Link
                          key={child.label}
                          to={child.href}
                          onClick={closeMenus}
                          className="rounded-md py-2 text-sm font-medium text-white/75 transition-colors hover:text-blue-300"
                        >
                          {child.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={closeMenus}
                  className="font-semibold text-white transition hover:text-blue-300"
                >
                  {item.label}
                </a>
              ),
            )}

            <Link
              to="/login"
              onClick={closeMenus}
              className="flex items-center justify-center gap-2 rounded-md bg-blue-600 px-5 py-3 text-center font-bold text-white transition-colors hover:bg-blue-500"
            >
              Staff Login
              <ArrowUpRight size={17} />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
