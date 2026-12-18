import { ArrowRight, CarFront, Gauge, Users } from "lucide-react";

import PublicFooter from "../../../components/common/PublicFooter";
import PublicNavbar from "../../../components/common/PublicNavbar";

const benefits = [
  {
    icon: CarFront,
    title: "Maintain vehicle records",
    description:
      "Keep vehicle details, type, capacity, and operational status organized for logistics teams.",
  },
  {
    icon: Gauge,
    title: "See availability",
    description:
      "Review vehicle availability when coordinating shipments and planning assignments.",
  },
  {
    icon: Users,
    title: "Coordinate fleet resources",
    description:
      "Manage driver and vehicle information in one workflow to support organized transportation operations.",
  },
];

export default function FleetManagement() {
  return (
    <div className="min-h-screen bg-white">
      <header className="bg-slate-950 text-white">
        <PublicNavbar />
        <div className="mx-auto max-w-7xl px-5 pb-16 pt-36 md:px-8 md:pb-20">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-blue-300">
            Public Services
          </p>
          <h1 className="mt-4 max-w-3xl text-4xl font-extrabold leading-tight tracking-tight md:text-5xl">
            Fleet Management
          </h1>
          <p className="mt-5 max-w-3xl text-base leading-7 text-slate-300 md:text-lg md:leading-8">
            Keep vehicle and driver records organized and make operational
            availability visible to the team. Nexora supports coordinated
            transportation operations with fleet information that helps staff
            choose resources for shipment assignments.
          </p>
        </div>
      </header>

      <main>
        <section className="py-16 md:py-20">
          <div className="mx-auto max-w-7xl px-5 md:px-8">
            <div className="max-w-3xl">
              <p className="text-sm font-bold uppercase tracking-[0.18em] text-blue-700">
                A more organized fleet
              </p>
              <h2 className="mt-3 text-3xl font-bold leading-tight tracking-tight text-slate-900 md:text-4xl">
                Keep transportation resources visible to your team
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
                Coordinate your fleet
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Authorized team members can access fleet tools by signing in.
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
