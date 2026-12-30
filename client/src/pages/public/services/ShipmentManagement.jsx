import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  EyeOff,
} from "lucide-react";

import PublicFooter from "../../../components/common/PublicFooter";
import PublicNavbar from "../../../components/common/PublicNavbar";
import ServiceReveal from "../../../components/common/ServiceReveal";
import useDocumentTitle from "../../../hooks/useDocumentTitle";

const journeySteps = [
  {
    status: "Pending",
    dot: "bg-slate-400",
    detail:
      "Registered with route, party details, and a random tracking number.",
  },
  {
    status: "Assigned",
    dot: "bg-blue-500",
    detail: "Matched with an available driver and operational vehicle.",
  },
  {
    status: "Picked Up",
    dot: "bg-blue-600",
    detail: "Driver confirms collection and logs the pickup milestone.",
  },
  {
    status: "In Transit",
    dot: "bg-indigo-600",
    detail: "Moves toward destination with timestamped progress recorded.",
  },
  {
    status: "Delivered",
    dot: "bg-emerald-600",
    detail: "Completion recorded and assigned resources released.",
  },
];

const publicView = [
  "Unique tracking reference (NX- format)",
  "Origin and destination route",
  "Current recorded shipment status",
  "Timestamped chronological timeline",
];

const internalOnly = [
  "Sender and receiver names and phone numbers",
  "Cargo description and internal package notes",
  "Delivery failure reasons and operational remarks",
  "Staff account identifiers and assignment internals",
];

const recordPrinciples = [
  {
    title: "Complete Party & Route Records",
    description:
      "Sender and receiver contact details, origin, destination, and optional cargo weight stay organized in one structured shipment record.",
  },
  {
    title: "Cryptographic Tracking Numbers",
    description:
      "Every shipment receives a non-sequential NX- tracking reference at creation that remains permanently linked and uneditable.",
  },
  {
    title: "Controlled Corrections",
    description:
      "Authorized staff can update eligible contact, route, or weight fields while lifecycle status and creator ownership remain safeguarded.",
  },
  {
    title: "Fast Search & Status Filtering",
    description:
      "Operations teams locate pending dispatches, active runs, or completed shipments quickly without digging through scattered logs.",
  },
];

export default function ShipmentManagement() {
  useDocumentTitle("Shipment Management");
  return (
    <div className="min-h-screen overflow-x-clip bg-white text-slate-900">
      {/* HERO */}
      <div className="relative overflow-hidden bg-slate-950 text-white">
        <PublicNavbar />

        <section className="relative mx-auto max-w-7xl px-5 pb-16 pt-28 sm:px-6 lg:px-10 lg:pb-20 lg:pt-32">
          <div className="grid items-center gap-12 lg:grid-cols-[1fr_1fr] lg:gap-16">
            <div className="service-hero-copy min-w-0">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-300">
                Shipment Management
              </p>

              <h1 className="mt-4 text-4xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-[3.35rem]">
                Clear shipment records. Transparent progress.
              </h1>

              <p className="mt-6 max-w-lg text-base leading-8 text-slate-300">
                Organize every consignment from registration through recorded
                delivery confirmation—paired with a clean public tracking lookup
                that keeps customer contact details private.
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-4">
                <Link
                  to="/track"
                  className="group inline-flex items-center gap-2.5 rounded-lg bg-blue-600 px-6 py-3.5 text-sm font-bold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/40"
                >
                  Track a Shipment
                  <ArrowRight
                    size={16}
                    className="transition-transform duration-200 group-hover:translate-x-0.5"
                  />
                </Link>

                <a
                  href="/#contact"
                  className="inline-flex items-center gap-2 rounded-lg border border-white/25 px-6 py-3.5 text-sm font-semibold text-white transition-all duration-200 hover:border-white/55 hover:bg-white/5 focus:outline-none focus:ring-4 focus:ring-white/20"
                >
                  Contact Us
                </a>
              </div>
            </div>

            {/* Integrated asymmetric warehouse composition */}
            <div className="service-hero-media relative min-w-0">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-4 -left-4 hidden h-full w-full rounded-bl-[4rem] rounded-tr-[4rem] rounded-tl-2xl rounded-br-2xl bg-blue-600/15 sm:block"
              />
              <div className="group relative overflow-hidden rounded-bl-[4rem] rounded-tr-[4rem] rounded-tl-2xl rounded-br-2xl bg-slate-900 shadow-2xl shadow-slate-950/60">
                <div className="aspect-[3/2] w-full overflow-hidden">
                  <img
                    src="/images/services/shipment-hero.jpg"
                    alt="Logistics specialist inspecting stacked pallets and uniformly labeled cartons inside a modern distribution warehouse"
                    className="service-media-zoom h-full w-full object-cover object-center"
                  />
                </div>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-tl from-slate-950/50 via-transparent to-transparent"
                />
                <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-center justify-end gap-2 text-xs font-medium text-white/95">
                  <span className="rounded-full bg-slate-950/80 px-3.5 py-1.5 backdrop-blur-sm">
                    NX- tracking · Privacy-safe public lookup
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      <main>
        {/* PROMINENT, CLEAN PUBLIC TRACKING SPOTLIGHT */}
        <section className="bg-white py-20 lg:py-28">
          <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-10">
            <div className="grid gap-14 lg:grid-cols-[0.88fr_1.12fr] lg:items-start lg:gap-20">
              <ServiceReveal>
                <h2 className="text-3xl font-bold leading-[1.16] tracking-tight text-slate-900 sm:text-4xl">
                  Customer visibility designed with privacy first.
                </h2>
                <p className="mt-5 text-base leading-8 text-slate-600">
                  Anyone with a shipment's tracking number can view delivery
                  progress directly without creating an account. The response is
                  intentionally restricted to route and status history—keeping
                  personal contact data and internal notes private.
                </p>
                <p className="mt-4 text-sm leading-7 text-slate-500">
                  Public tracking reflects recorded shipment statuses and
                  timestamps; it does not show live GPS maps or vehicle
                  coordinates.
                </p>

                <Link
                  to="/track"
                  className="group mt-7 inline-flex items-center gap-1.5 border-b border-blue-700 pb-1 text-sm font-bold text-blue-700 transition-colors hover:border-blue-900 hover:text-blue-900"
                >
                  Open public tracking lookup
                  <ArrowUpRight
                    size={16}
                    className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  />
                </Link>
              </ServiceReveal>

              <ServiceReveal delay={90}>
                <div className="grid gap-10 border-t border-slate-200 pt-8 sm:grid-cols-2 sm:gap-12 sm:border-l sm:border-t-0 sm:pl-12 sm:pt-0">
                  <div>
                    <p className="flex items-center gap-2 text-sm font-bold text-emerald-700">
                      <CheckCircle2 size={17} />
                      Shown publicly
                    </p>
                    <ul className="mt-6 space-y-4 text-sm leading-7 text-slate-700">
                      {publicView.map((item) => (
                        <li
                          key={item}
                          className="border-b border-slate-100 pb-3.5 last:border-b-0 last:pb-0"
                        >
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <p className="flex items-center gap-2 text-sm font-bold text-slate-600">
                      <EyeOff size={17} />
                      Kept internal
                    </p>
                    <ul className="mt-6 space-y-4 text-sm leading-7 text-slate-500">
                      {internalOnly.map((item) => (
                        <li
                          key={item}
                          className="border-b border-slate-100 pb-3.5 last:border-b-0 last:pb-0"
                        >
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </ServiceReveal>
            </div>
          </div>
        </section>

        {/* DELIVERY JOURNEY */}
        <section className="bg-slate-50 py-20 lg:py-28">
          <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-10">
            <ServiceReveal>
              <div className="max-w-2xl">
                <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                  The delivery lifecycle at a glance
                </h2>
                <p className="mt-4 text-base leading-8 text-slate-600">
                  Every transition is recorded in status history with a
                  timestamp so staff and customers share the same timeline.
                </p>
              </div>
            </ServiceReveal>

            <div className="relative mt-16">
              <div
                aria-hidden="true"
                className="service-flow-line absolute left-0 right-0 top-[7px] hidden h-[2px] rounded-full lg:block"
              />

              <ol className="grid gap-10 sm:grid-cols-2 lg:grid-cols-5 lg:gap-8">
                {journeySteps.map((step, index) => (
                  <ServiceReveal
                    key={step.status}
                    as="li"
                    delay={index * 70}
                    className="relative min-w-0"
                  >
                    <span
                      className={`relative z-10 inline-flex h-4 w-4 rounded-full ring-4 ring-slate-50 ${step.dot}`}
                    />
                    <h3 className="mt-6 text-lg font-bold text-slate-900">
                      {step.status}
                    </h3>
                    <p className="mt-2.5 text-sm leading-7 text-slate-600">
                      {step.detail}
                    </p>
                  </ServiceReveal>
                ))}
              </ol>
            </div>

            <ServiceReveal delay={140}>
              <div className="mt-16 grid gap-8 border-t border-slate-200 pt-10 md:grid-cols-2 md:gap-16">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    When a delivery fails
                  </h3>
                  <p className="mt-2 text-sm leading-7 text-slate-600">
                    Marking a shipment{" "}
                    <span className="font-semibold text-slate-800">Failed</span>{" "}
                    requires a recorded reason note, ensuring teams have clear
                    context for resolution.
                  </p>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Eligible cancellations
                  </h3>
                  <p className="mt-2 text-sm leading-7 text-slate-600">
                    Shipments in{" "}
                    <span className="font-semibold text-slate-800">
                      Pending
                    </span>{" "}
                    or{" "}
                    <span className="font-semibold text-slate-800">
                      Assigned
                    </span>{" "}
                    status may be cancelled with an optional note, preserved in
                    the timeline.
                  </p>
                </div>
              </div>
            </ServiceReveal>
          </div>
        </section>

        {/* RECORD INTEGRITY */}
        <section className="bg-white py-20 lg:py-28">
          <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-10">
            <ServiceReveal>
              <div className="max-w-2xl">
                <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                  Built on structured, dependable shipment data
                </h2>
              </div>
            </ServiceReveal>

            <div className="mt-14 grid gap-x-14 gap-y-12 sm:grid-cols-2">
              {recordPrinciples.map((item, idx) => (
                <ServiceReveal
                  key={item.title}
                  as="article"
                  delay={idx * 60}
                  className="border-t border-slate-200 pt-6"
                >
                  <h3 className="text-lg font-bold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="mt-3 max-w-md text-sm leading-7 text-slate-600">
                    {item.description}
                  </p>
                </ServiceReveal>
              ))}
            </div>
          </div>
        </section>

        {/* CALM EDITORIAL ENDING (NO DUPLICATED CTA BUTTONS) */}
        <section className="bg-slate-950 py-20 text-white lg:py-24">
          <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-10">
            <ServiceReveal>
              <div className="max-w-3xl">
                <h2 className="text-3xl font-bold leading-[1.16] tracking-tight text-white sm:text-4xl">
                  A single, trustworthy record behind every shipment—and only
                  the right details shared outward.
                </h2>
                <p className="mt-5 max-w-2xl text-base leading-8 text-slate-300">
                  From the moment a consignment is registered until its final
                  recorded outcome, Nexora keeps internal coordination organized
                  and gives customers clear visibility into status changes.
                </p>
              </div>

              <div className="mt-14 flex flex-wrap items-center gap-x-8 gap-y-4 border-t border-white/10 pt-8 text-sm">
                <span className="text-slate-400">Continue exploring</span>
                <Link
                  to="/services/dispatch-management"
                  className="group inline-flex items-center gap-1.5 font-semibold text-white transition-colors hover:text-blue-300"
                >
                  Dispatch Management
                  <ArrowUpRight
                    size={16}
                    className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  />
                </Link>
                <Link
                  to="/services/fleet-management"
                  className="group inline-flex items-center gap-1.5 font-semibold text-white transition-colors hover:text-blue-300"
                >
                  Fleet Management
                  <ArrowUpRight
                    size={16}
                    className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  />
                </Link>
              </div>
            </ServiceReveal>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
