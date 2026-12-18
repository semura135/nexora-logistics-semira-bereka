import { useState } from "react";
import { Package, Menu, X, ArrowUpRight, ChevronDown } from "lucide-react";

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
        {/* Logo */}
        <a
          href="/#home"
          onClick={closeMenus}
          className="flex shrink-0 items-center gap-3"
          aria-label="Nexora home"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white shadow-lg backdrop-blur-md">
            <Package size={23} strokeWidth={2.2} />
          </span>

          <span className="text-2xl font-extrabold tracking-tight text-white">
            Nexora<span className="text-blue-400">.</span>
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
                  <div className="absolute left-0 top-full mt-4 w-64 overflow-hidden rounded-xl border border-white/10 bg-slate-950/95 p-2 shadow-2xl backdrop-blur-xl">
                    {item.children.map((child) => (
                      <a
                        key={child.label}
                        href={child.href}
                        onClick={closeMenus}
                        className="block rounded-lg px-4 py-3 text-sm font-medium text-white/80 transition hover:bg-white/10 hover:text-blue-300"
                      >
                        {child.label}
                      </a>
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
        <a
          href="/login"
          className="hidden shrink-0 items-center gap-2 rounded-lg bg-white px-5 py-3 text-sm font-bold text-blue-800 shadow-lg transition hover:-translate-y-0.5 hover:bg-blue-50 xl:inline-flex"
        >
          Staff Login
          <ArrowUpRight size={17} />
        </a>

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
                        <a
                          key={child.label}
                          href={child.href}
                          onClick={closeMenus}
                          className="rounded-lg py-2 text-sm font-medium text-white/70 transition hover:text-blue-300"
                        >
                          {child.label}
                        </a>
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

            <a
              href="/login"
              onClick={closeMenus}
              className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-center font-bold text-white transition hover:bg-blue-500"
            >
              Staff Login
              <ArrowUpRight size={17} />
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
