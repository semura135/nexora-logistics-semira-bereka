import { ArrowRight, ClipboardCheck, Truck, Users } from "lucide-react";

import PublicFooter from "../../../components/common/PublicFooter";
import PublicNavbar from "../../../components/common/PublicNavbar";

const benefits = [
  {
    icon: ClipboardCheck,
    title: "Assign shipments",
    description:
      "Coordinate shipment assignments by selecting available delivery resources for the work.",
  },
  {
    icon: Users,
    title: "Coordinate drivers",
    description:
      "Review driver availability as part of organizing who will handle each delivery.",
  },
  {
    icon: Truck,
    title: "Match vehicles to deliveries",
    description:
      "Consider vehicle availability alongside the driver when arranging a shipment assignment.",
  },
];

export default function DispatchManagement() {
  return (
    <div className="min-h-screen bg-white">
      <header className="bg-slate-950 text-white">
        <PublicNavbar />
        <div className="mx-auto max-w-7xl px-5 pb-16 pt-36 md:px-8 md:pb-20">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-blue-300">
            Public Services
          </p>
          <h1 className="mt-4 max-w-3xl text-4xl font-extrabold leading-tight tracking-tight md:text-5xl">
            Dispatch Management
          </h1>
          <p className="mt-5 max-w-3xl text-base leading-7 text-slate-300 md:text-lg md:leading-8">
            Bring shipment assignments, driver availability, and vehicle
            coordination into one organized workflow. Nexora helps logistics
            staff arrange deliveries and keep assignment records together.
          </p>
        </div>
      </header>

      <main>
        <section className="py-16 md:py-20">
          <div className="mx-auto max-w-7xl px-5 md:px-8">
            <div className="max-w-3xl">
              <p className="text-sm font-bold uppercase tracking-[0.18em] text-blue-700">
                Coordinated dispatch
              </p>
              <h2 className="mt-3 text-3xl font-bold leading-tight tracking-tight text-slate-900 md:text-4xl">
                Organize the people and vehicles behind each delivery
              </h2>
            </div>

            <div className="mt-10 grid gap-8 md:grid-cols-3">
              {benefits.map(({ icon: Icon, title, description }) => (
                <article key={title} className="border-t border-slate-200 pt-6">
                  <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                    <Icon size={22} />
                  </div>
                  <h3 className="mt-5 text-lg font-bold text-slate-900">
                    {title}
                  </h3>
                  <p className="mt-3 text-sm leading-7 text-slate-600">
                    {description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-slate-50 py-12">
          <div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 sm:flex-row sm:items-center sm:justify-between md:px-8">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Manage delivery assignments
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Dispatch tools are available to authorized logistics staff.
              </p>
            </div>
            <a
              href="/login"
              className="inline-flex items-center gap-2 self-start rounded-lg bg-blue-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-800 sm:self-auto"
            >
              Staff login
              <ArrowRight size={17} />
            </a>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
