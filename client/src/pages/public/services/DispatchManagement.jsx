import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  History,
  ShieldCheck,
  Users,
} from "lucide-react";

import PublicFooter from "../../../components/common/PublicFooter";
import PublicNavbar from "../../../components/common/PublicNavbar";
import ServiceReveal from "../../../components/common/ServiceReveal";
import useDocumentTitle from "../../../hooks/useDocumentTitle";

const dispatchSequence = [
  {
    number: "01",
    title: "Shipment Ready",
    summary:
      "A registered shipment waits in Pending status with its route and optional cargo weight recorded.",
  },
  {
    number: "02",
    title: "Check Readiness",
    summary:
      "Logistics staff review currently available drivers and operational vehicles from one workspace.",
  },
  {
    number: "03",
    title: "Confirm Capacity",
    summary:
      "When weight and vehicle capacity are both present, load fit is verified before committing.",
  },
  {
    number: "04",
    title: "Commit Together",
    summary:
      "One transaction links shipment, driver, and vehicle—updating all three statuses in lockstep.",
  },
  {
    number: "05",
    title: "Close & Release",
    summary:
      "Completion or eligible cancellation closes the run and returns both resources to available.",
  },
];

const controls = [
  {
    title: "Conflict-free assignments",
    detail:
      "Unique database constraints permit only one active dispatch per shipment, per driver, and per vehicle.",
  },
  {
    title: "Capacity verification",
    detail:
      "Insufficient vehicle load capacity blocks the assignment transaction whenever both weight and capacity are recorded.",
  },
  {
    title: "Availability gating",
    detail:
      "Busy or inactive drivers and in-use or unavailable vehicles are excluded from new dispatch selections.",
  },
  {
    title: "Role-protected workflow",
    detail:
      "Only authorized logistics staff can assign shipments, keeping operational ownership unambiguous.",
  },
  {
    title: "Preserved history",
    detail:
      "Assignment timestamps remain logged, and closed records stay intact for operational review rather than being overwritten.",
  },
];

const outcomes = [
  {
    icon: Users,
    title: "Single point of ownership",
    text: "Every active run pairs one named driver with one identified vehicle—removing handoff confusion between teams.",
  },
  {
    icon: ShieldCheck,
    title: "Fewer scheduling errors",
    text: "Built-in checks catch double-bookings and capacity mismatches before freight ever leaves the bay.",
  },
  {
    icon: History,
    title: "Traceable decisions",
    text: "Each assignment and delivery milestone stays recorded chronologically for dependable follow-up.",
  },
];

export default function DispatchManagement() {
  useDocumentTitle("Dispatch Management");
  return (
    <div className="min-h-screen overflow-x-clip bg-white text-slate-900">
      {/* HERO */}
      <div className="relative overflow-hidden bg-slate-950 text-white">
        <PublicNavbar />

        <section className="relative mx-auto max-w-7xl px-5 pb-16 pt-28 sm:px-6 lg:px-10 lg:pb-20 lg:pt-32">
          <div className="grid items-center gap-12 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16">
            <div className="service-hero-copy min-w-0">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-300">
                Dispatch Management
              </p>

              <h1 className="mt-4 text-4xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-[3.35rem]">
                Coordinated dispatch built for reliable execution.
              </h1>

              <p className="mt-6 max-w-lg text-base leading-8 text-slate-300">
                Bring shipment readiness, driver availability, and vehicle
                allocation into one disciplined workflow. Nexora helps logistics
                teams assign deliveries cleanly, prevent conflicts, and keep
                every handoff record intact.
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-4">
                <a
                  href="/#contact"
                  className="group inline-flex items-center gap-2.5 rounded-lg bg-blue-600 px-6 py-3.5 text-sm font-bold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/40"
                >
                  Contact Us
                  <ArrowRight
                    size={16}
                    className="transition-transform duration-200 group-hover:translate-x-0.5"
                  />
                </a>

                <a
                  href="#dispatch-flow"
                  className="inline-flex items-center gap-2 rounded-lg border border-white/25 px-6 py-3.5 text-sm font-semibold text-white transition-all duration-200 hover:border-white/55 hover:bg-white/5 focus:outline-none focus:ring-4 focus:ring-white/20"
                >
                  Explore workflow
                </a>
              </div>
            </div>

            {/* Integrated organic hero composition */}
            <div className="service-hero-media relative min-w-0 lg:pl-4">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-4 -right-4 hidden h-full w-full rounded-br-[4rem] rounded-tl-[4rem] rounded-bl-2xl rounded-tr-2xl border border-blue-400/25 sm:block"
              />
              <div className="group relative overflow-hidden rounded-br-[4rem] rounded-tl-[4rem] rounded-bl-2xl rounded-tr-2xl bg-slate-900 shadow-2xl shadow-slate-950/60">
                <div className="aspect-[3/2] w-full overflow-hidden">
                  <img
                    src="/images/services/dispatch-hero.jpg"
                    alt="Dispatch coordinator reviewing shipment and vehicle assignment schedules on dual monitors"
                    className="service-media-zoom h-full w-full object-cover object-center"
                  />
                </div>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-slate-950/55 via-slate-950/10 to-transparent"
                />
                <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-white/95">
                  <span className="rounded-full bg-slate-950/80 px-3.5 py-1.5 backdrop-blur-sm">
                    Transactional assignment · Conflict protection
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      <main>
        {/* EDITORIAL STATEMENT + CLEAN METRIC-FREE INDEX */}
        <section className="bg-white py-20 lg:py-28">
          <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-10">
            <ServiceReveal>
              <div className="grid gap-10 lg:grid-cols-[1fr_1fr] lg:items-end lg:gap-20">
                <h2 className="text-3xl font-bold leading-[1.16] tracking-tight text-slate-900 sm:text-4xl">
                  One assignment step connecting people, vehicles, and freight.
                </h2>

                <p className="max-w-xl text-base leading-8 text-slate-600">
                  Informal dispatch handoffs invite double-bookings, mismatched
                  vehicles, and lost accountability. Nexora commits shipment,
                  driver, and vehicle together in one controlled database
                  transaction—so operational schedules reflect real availability
                  every time.
                </p>
              </div>
            </ServiceReveal>

            <ServiceReveal delay={90}>
              <div className="mt-16 grid gap-8 border-t border-slate-200 pt-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-10">
                {[
                  { index: "01", text: "One active dispatch per shipment" },
                  { index: "02", text: "One active assignment per driver" },
                  { index: "03", text: "One active assignment per vehicle" },
                  { index: "04", text: "Timestamped record preserved" },
                ].map((item) => (
                  <div key={item.index} className="min-w-0">
                    <span className="text-xs font-bold tracking-widest text-blue-700">
                      {item.index}
                    </span>
                    <p className="mt-2.5 text-base font-semibold leading-snug text-slate-900">
                      {item.text}
                    </p>
                  </div>
                ))}
              </div>
            </ServiceReveal>
          </div>
        </section>

        {/* FLOWING DISPATCH SEQUENCE */}
        <section
          id="dispatch-flow"
          className="scroll-mt-20 bg-slate-50 py-20 lg:py-28"
        >
          <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-10">
            <ServiceReveal>
              <div className="max-w-2xl">
                <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                  How a dispatch moves from queue to completion
                </h2>
                <p className="mt-4 text-base leading-8 text-slate-600">
                  Five clear stages keep logistics staff aligned on what has
                  been checked, who is assigned, and when resources return to
                  rotation.
                </p>
              </div>
            </ServiceReveal>

            <div className="relative mt-16">
              {/* Flowing connector line on desktop */}
              <div
                aria-hidden="true"
                className="service-flow-line absolute left-0 right-0 top-[22px] hidden h-[2px] rounded-full lg:block"
              />

              <ol className="grid gap-10 sm:grid-cols-2 lg:grid-cols-5 lg:gap-7">
                {dispatchSequence.map((step, idx) => (
                  <ServiceReveal
                    key={step.number}
                    as="li"
                    delay={idx * 70}
                    className="group relative min-w-0"
                  >
                    <div className="relative z-10 inline-flex h-11 w-11 items-center justify-center rounded-full bg-slate-950 text-xs font-bold tracking-wider text-white ring-4 ring-slate-50 transition-colors duration-200 group-hover:bg-blue-700">
                      {step.number}
                    </div>
                    <h3 className="mt-6 text-lg font-bold text-slate-900">
                      {step.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-7 text-slate-600">
                      {step.summary}
                    </p>
                  </ServiceReveal>
                ))}
              </ol>
            </div>

            <ServiceReveal delay={160}>
              <p className="mt-14 max-w-3xl text-sm leading-7 text-slate-500">
                Nexora is designed for structured, staff-led dispatch
                coordination. Automated route optimization, live GPS tracking,
                and reassignment of already-assigned shipments are outside the
                current workflow.
              </p>
            </ServiceReveal>
          </div>
        </section>

        {/* OPEN SAFEGUARDS MATRIX */}
        <section className="bg-white py-20 lg:py-28">
          <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-10">
            <div className="grid gap-14 lg:grid-cols-[0.72fr_1.28fr] lg:items-start lg:gap-20">
              <ServiceReveal>
                <h2 className="text-3xl font-bold leading-[1.16] tracking-tight text-slate-900 sm:text-4xl">
                  Rules enforced inside the assignment itself.
                </h2>
                <p className="mt-5 text-base leading-8 text-slate-600">
                  Rather than relying on manual double-checks, core constraints
                  execute atomically during dispatch—protecting your schedule
                  and preserving reliable records for every shipment.
                </p>
              </ServiceReveal>

              <ServiceReveal delay={80}>
                <dl className="divide-y divide-slate-200 border-y border-slate-200">
                  {controls.map((row) => (
                    <div
                      key={row.title}
                      className="grid gap-2 py-6 transition-colors duration-200 hover:bg-slate-50/70 sm:grid-cols-[0.38fr_0.62fr] sm:gap-8 sm:px-3"
                    >
                      <dt className="text-base font-bold text-slate-900">
                        {row.title}
                      </dt>
                      <dd className="text-sm leading-7 text-slate-600">
                        {row.detail}
                      </dd>
                    </div>
                  ))}
                </dl>
              </ServiceReveal>
            </div>
          </div>
        </section>

        {/* CALM EDITORIAL ENDING (NO DUPLICATED CTA BUTTONS) */}
        <section className="bg-slate-950 py-20 text-white lg:py-24">
          <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-10">
            <ServiceReveal>
              <div className="grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-20">
                <div>
                  <h2 className="text-3xl font-bold leading-[1.16] tracking-tight text-white sm:text-4xl">
                    Built to keep growing delivery operations calm and
                    accountable.
                  </h2>
                  <p className="mt-5 max-w-xl text-base leading-8 text-slate-300">
                    When shipment records, driver availability, and vehicle
                    status stay connected through one workflow, teams spend less
                    time resolving mix-ups and more time delivering reliably.
                  </p>
                </div>

                <div className="space-y-8">
                  {outcomes.map(({ icon: Icon, title, text }) => (
                    <div key={title} className="flex gap-4">
                      <Icon
                        size={20}
                        className="mt-1 shrink-0 text-blue-400"
                      />
                      <div>
                        <h3 className="text-base font-bold text-white">
                          {title}
                        </h3>
                        <p className="mt-1.5 text-sm leading-7 text-slate-300">
                          {text}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-16 flex flex-wrap items-center gap-x-8 gap-y-4 border-t border-white/10 pt-8 text-sm">
                <span className="text-slate-400">Continue exploring</span>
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
                <Link
                  to="/services/shipment-management"
                  className="group inline-flex items-center gap-1.5 font-semibold text-white transition-colors hover:text-blue-300"
                >
                  Shipment Management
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
