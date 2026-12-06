import { useState } from "react";
import { Package, Menu, X, ArrowUpRight } from "lucide-react";

const links = [
  { label: "Home", href: "/#home" },
  { label: "About", href: "/#about" },
  { label: "Services", href: "/#services" },
  { label: "Track Shipment", href: "/#tracking" },
];

export default function PublicNavbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="absolute inset-x-0 top-0 z-50">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:px-10">
        <a href="/#home" className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white shadow-lg backdrop-blur-md">
            <Package size={23} strokeWidth={2.2} />
          </span>

          <span className="text-2xl font-extrabold tracking-tight text-white">
            Nexora<span className="text-blue-400">.</span>
          </span>
        </a>

        <div className="hidden items-center gap-8 lg:flex">
          {links.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="text-sm font-semibold text-white/90 transition hover:text-blue-300"
            >
              {link.label}
            </a>
          ))}
        </div>

        <a
          href="/login"
          className="hidden items-center gap-2 rounded-lg bg-white px-5 py-3 text-sm font-bold text-blue-800 shadow-lg transition hover:-translate-y-0.5 hover:bg-blue-50 lg:inline-flex"
        >
          Staff Login
          <ArrowUpRight size={17} />
        </a>

        <button
          type="button"
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
          className="rounded-lg border border-white/20 bg-white/10 p-2 text-white backdrop-blur-md lg:hidden"
        >
          {menuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </nav>

      {menuOpen && (
        <div className="mx-5 rounded-xl border border-white/15 bg-slate-950/95 p-5 shadow-2xl backdrop-blur-xl lg:hidden">
          <div className="flex flex-col gap-5">
            {links.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="font-semibold text-white transition hover:text-blue-300"
              >
                {link.label}
              </a>
            ))}

            <a
              href="/login"
              onClick={() => setMenuOpen(false)}
              className="rounded-lg bg-blue-600 px-5 py-3 text-center font-bold text-white transition hover:bg-blue-500"
            >
              Staff Login
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
