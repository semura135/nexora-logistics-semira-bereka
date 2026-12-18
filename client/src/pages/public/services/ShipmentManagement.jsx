import { ArrowRight, ClipboardList, History, PackageCheck } from "lucide-react";

import PublicFooter from "../../../components/common/PublicFooter";
import PublicNavbar from "../../../components/common/PublicNavbar";

const benefits = [
  {
    icon: ClipboardList,
    title: "Keep shipment details organized",
    description:
      "Maintain sender and receiver information, shipment details, and delivery locations together in a structured record.",
  },
  {
    icon: History,
    title: "Follow delivery progress",
    description:
      "Review recorded status updates as a shipment moves through its delivery lifecycle.",
  },
  {
    icon: PackageCheck,
    title: "Make updates easy to check",
    description:
      "Share a tracking number so customers can view the current shipment status and recorded history.",
  },
];

export default function ShipmentManagement() {
  return (
    <div className="min-h-screen bg-white">
      <header className="bg-slate-950 text-white">
        <PublicNavbar />
        <div className="mx-auto max-w-7xl px-5 pb-16 pt-36 md:px-8 md:pb-20">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-blue-300">
            Public Services
          </p>
          <h1 className="mt-4 max-w-3xl text-4xl font-extrabold leading-tight tracking-tight md:text-5xl">
            Shipment Management
          </h1>
          <p className="mt-5 max-w-3xl text-base leading-7 text-slate-300 md:text-lg md:leading-8">
            Keep shipment information organized from registration through
            delivery. Nexora brings shipment records and progress updates
            together, while giving customers a straightforward way to check
            recorded status using a tracking number.
          </p>
        </div>
      </header>

      <main>
        <section className="py-16 md:py-20">
          <div className="mx-auto max-w-7xl px-5 md:px-8">
            <div className="max-w-3xl">
              <p className="text-sm font-bold uppercase tracking-[0.18em] text-blue-700">
                Organized from start to delivery
              </p>
              <h2 className="mt-3 text-3xl font-bold leading-tight tracking-tight text-slate-900 md:text-4xl">
                A clear view of shipment information and progress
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
                Have a tracking number?
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Check a shipment’s current status and recorded updates.
              </p>
            </div>
            <a
              href="/track"
              className="inline-flex items-center gap-2 self-start rounded-lg bg-blue-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-800 sm:self-auto"
            >
              Track a shipment
              <ArrowRight size={17} />
            </a>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
