import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  CarFront,
  ClipboardCheck,
  Database,
  Layers,
  Users,
} from "lucide-react";

import PublicFooter from "../../../components/common/PublicFooter";
import PublicNavbar from "../../../components/common/PublicNavbar";
import ServiceReveal from "../../../components/common/ServiceReveal";
import useDocumentTitle from "../../../hooks/useDocumentTitle";

const vehicleFields = [
  { label: "Plate Number", value: "Unique fleet identifier" },
  { label: "Vehicle Type", value: "Category matching delivery work" },
  { label: "Capacity (kg)", value: "Optional positive load limit" },
  { label: "Status", value: "Available · In Use · Unavailable" },
];

const driverFields = [
  { label: "Linked Account", value: "Role-authorized active user" },
  { label: "License Number", value: "Unique recorded credential" },
  { label: "Phone Number", value: "Operational contact reference" },
  { label: "Status", value: "Available · Busy · Inactive" },
];

const alignmentSteps = [
  {
    number: "01",
    icon: Database,
    title: "Master Fleet Records",
    description:
      "Administrators maintain vehicle capacities, classifications, and driver credentials in one organized directory.",
  },
  {
    number: "02",
    icon: Layers,
    title: "Operational Readiness",
    description:
      "Clear statuses distinguish ready equipment and drivers from resources already committed or held out of rotation.",
  },
  {
    number: "03",
    icon: ClipboardCheck,
    title: "Informed Allocation",
    description:
      "Staff review capacity and availability together before committing any vehicle and driver pair to a shipment.",
  },
];

const transitions = [
  {
    event: "Ready for dispatch",
    vehicle: "Available",
    driver: "Available",
    vehicleTone: "bg-emerald-50 text-emerald-700",
    driverTone: "bg-emerald-50 text-emerald-700",
  },
  {
    event: "Assigned to shipment",
    vehicle: "In Use",
    driver: "Busy",
    vehicleTone: "bg-blue-50 text-blue-700",
    driverTone: "bg-blue-50 text-blue-700",
  },
  {
    event: "Completed or cancelled",
    vehicle: "Available",
    driver: "Available",
    vehicleTone: "bg-emerald-50 text-emerald-700",
    driverTone: "bg-emerald-50 text-emerald-700",
  },
  {
    event: "Held out by Administrator",
    vehicle: "Unavailable",
    driver: "Inactive",
    vehicleTone: "bg-slate-200 text-slate-700",
    driverTone: "bg-slate-200 text-slate-700",
  },
];

export default function FleetManagement() {
  useDocumentTitle("Fleet Management");
  return (
    <div className="min-h-screen overflow-x-clip bg-white text-slate-900">
      {/* HERO WITH PROMINENT INTEGRATED FLEET PHOTOGRAPHY */}
      <div className="relative bg-slate-950 text-white">
        <PublicNavbar />

        <section className="relative mx-auto max-w-7xl px-5 pb-14 pt-28 sm:px-6 lg:px-10 lg:pb-10 lg:pt-32">
          <div className="grid items-center gap-12 lg:grid-cols-[0.86fr_1.14fr] lg:gap-14">
            <div className="service-hero-copy min-w-0 lg:pb-12">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-300">
                Fleet Management
              </p>

              <h1 className="mt-4 text-4xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-[3.3rem]">
                Structured fleet visibility for every dispatch.
              </h1>

              <p className="mt-6 max-w-md text-base leading-8 text-slate-300">
                Accurate records of vehicles, cargo capacities, and driver
                readiness keep transportation operations dependable. Nexora
                organizes every resource so teams allocate with confidence.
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
                  href="#resource-alignment"
                  className="inline-flex items-center gap-2 rounded-lg border border-white/25 px-6 py-3.5 text-sm font-semibold text-white transition-all duration-200 hover:border-white/55 hover:bg-white/5 focus:outline-none focus:ring-4 focus:ring-white/20"
                >
                  Resource alignment
                </a>
              </div>
            </div>

            {/* Wide architectural fleet image sweeping subtly across section seam */}
            <div className="service-hero-media relative min-w-0 lg:-mb-20">
              <div className="group relative overflow-hidden rounded-bl-[4.5rem] rounded-tl-2xl rounded-tr-2xl rounded-br-2xl bg-slate-900 shadow-2xl shadow-slate-950/40">
                <div className="aspect-[16/10] w-full overflow-hidden">
                  <img
                    src="/images/services/fleet-hero.jpg"
                    alt="Row of clean white and dark-navy commercial box trucks and delivery vans parked at a modern logistics depot"
                    className="service-media-zoom h-full w-full object-cover object-center"
                  />
                </div>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/55 via-transparent to-transparent"
                />
                <div className="absolute bottom-5 right-5 flex flex-wrap items-center gap-3 rounded-full bg-slate-950/80 px-4 py-2 text-[11px] font-semibold text-white/95 backdrop-blur-sm">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-emerald-400" />
                    Available
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-blue-400" />
                    In Use
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-slate-400" />
                    Unavailable
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      <main>
        {/* TWO OPEN RESOURCE LEDGERS */}
        <section className="bg-white pb-20 pt-20 lg:pb-28 lg:pt-36">
          <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-10">
            <ServiceReveal>
              <div className="max-w-2xl">
                <h2 className="text-3xl font-bold leading-[1.16] tracking-tight text-slate-900 sm:text-4xl">
                  Vehicles and drivers maintained as one dependable directory.
                </h2>
                <p className="mt-4 text-base leading-8 text-slate-600">
                  Administrators control fleet records and status updates;
                  logistics staff view readiness alongside shipment details
                  during daily planning.
                </p>
              </div>
            </ServiceReveal>

            <div className="mt-16 grid gap-14 lg:grid-cols-2 lg:gap-20">
              <ServiceReveal>
                <div className="flex items-center gap-3.5 pb-6">
                  <CarFront size={22} className="text-slate-900" />
                  <h3 className="text-xl font-bold text-slate-900">
                    Vehicle Records
                  </h3>
                </div>
                <dl className="divide-y divide-slate-200 border-t border-slate-900">
                  {vehicleFields.map((item) => (
                    <div
                      key={item.label}
                      className="flex flex-col justify-between gap-1 py-4 sm:flex-row sm:items-baseline sm:gap-6"
                    >
                      <dt className="text-sm font-semibold text-slate-900">
                        {item.label}
                      </dt>
                      <dd className="text-sm text-slate-600 sm:text-right">
                        {item.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </ServiceReveal>

              <ServiceReveal delay={90}>
                <div className="flex items-center gap-3.5 pb-6">
                  <Users size={22} className="text-blue-700" />
                  <h3 className="text-xl font-bold text-slate-900">
                    Driver Profiles
                  </h3>
                </div>
                <dl className="divide-y divide-slate-200 border-t border-blue-700">
                  {driverFields.map((item) => (
                    <div
                      key={item.label}
                      className="flex flex-col justify-between gap-1 py-4 sm:flex-row sm:items-baseline sm:gap-6"
                    >
                      <dt className="text-sm font-semibold text-slate-900">
                        {item.label}
                      </dt>
                      <dd className="text-sm text-slate-600 sm:text-right">
                        {item.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </ServiceReveal>
            </div>
          </div>
        </section>

        {/* RESOURCE ALIGNMENT BAND */}
        <section
          id="resource-alignment"
          className="scroll-mt-20 bg-slate-950 py-20 text-white lg:py-28"
        >
          <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-10">
            <ServiceReveal>
              <div className="max-w-2xl">
                <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                  From fleet information to informed allocation
                </h2>
                <p className="mt-4 text-base leading-8 text-slate-300">
                  Well-kept equipment records directly improve dispatch accuracy
                  by making capacity and real availability visible before a run
                  begins.
                </p>
              </div>
            </ServiceReveal>

            <div className="mt-16 grid gap-10 lg:grid-cols-[1fr_auto_1fr_auto_1fr] lg:items-start lg:gap-8">
              {alignmentSteps.map((stage, index) => {
                const Icon = stage.icon;
                return (
                  <div key={stage.number} className="contents">
                    <ServiceReveal
                      delay={index * 90}
                      className="group min-w-0"
                    >
                      <div className="flex items-end justify-between border-b border-white/15 pb-5">
                        <Icon
                          size={22}
                          className="text-blue-400 transition-transform duration-300 group-hover:-translate-y-0.5"
                        />
                        <span className="text-4xl font-extrabold leading-none tracking-tight text-white/15">
                          {stage.number}
                        </span>
                      </div>
                      <h3 className="mt-6 text-xl font-bold text-white">
                        {stage.title}
                      </h3>
                      <p className="mt-3 text-sm leading-7 text-slate-300">
                        {stage.description}
                      </p>
                    </ServiceReveal>

                    {index < alignmentSteps.length - 1 && (
                      <div
                        aria-hidden="true"
                        className="hidden pt-3 text-blue-400/70 lg:flex"
                      >
                        <ArrowRight size={20} />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <ServiceReveal delay={180}>
              <p className="mt-16 max-w-3xl text-sm leading-7 text-slate-400">
                Operational availability reflects recorded shipment assignments
                and administrator updates—not live GPS telematics, sensor feeds,
                fuel monitoring, or predictive maintenance software.
              </p>
            </ServiceReveal>
          </div>
        </section>

        {/* SYNCHRONIZED STATUS TRANSITIONS */}
        <section className="bg-white py-20 lg:py-28">
          <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-10">
            <div className="grid gap-14 lg:grid-cols-[0.82fr_1.18fr] lg:items-center lg:gap-20">
              <ServiceReveal>
                <h2 className="text-3xl font-bold leading-[1.16] tracking-tight text-slate-900 sm:text-4xl">
                  Availability stays synchronized with real commitments.
                </h2>
                <p className="mt-5 text-base leading-8 text-slate-600">
                  When a shipment is assigned, both vehicle and driver statuses
                  shift together so neither can be double-booked. Reaching a
                  final delivery state—or cancelling an eligible shipment—frees
                  both resources automatically.
                </p>
              </ServiceReveal>

              <ServiceReveal delay={90}>
                <div className="divide-y divide-slate-200 border-y border-slate-200">
                  <div className="hidden grid-cols-[1.3fr_0.75fr_0.75fr] pb-3.5 pt-4 text-xs font-semibold text-slate-400 sm:grid">
                    <span>Operational event</span>
                    <span>Vehicle</span>
                    <span>Driver</span>
                  </div>

                  {transitions.map((row) => (
                    <div
                      key={row.event}
                      className="grid gap-3 py-5 transition-colors duration-200 hover:bg-slate-50/70 sm:grid-cols-[1.3fr_0.75fr_0.75fr] sm:items-center sm:px-2"
                    >
                      <p className="text-sm font-semibold text-slate-900">
                        {row.event}
                      </p>
                      <div className="flex items-center gap-2 sm:block">
                        <span className="text-xs text-slate-400 sm:hidden">
                          Vehicle:
                        </span>
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${row.vehicleTone}`}
                        >
                          {row.vehicle}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 sm:block">
                        <span className="text-xs text-slate-400 sm:hidden">
                          Driver:
                        </span>
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${row.driverTone}`}
                        >
                          {row.driver}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </ServiceReveal>
            </div>
          </div>
        </section>

        {/* QUIET EDITORIAL ENDING (NO DUPLICATED CTA BUTTONS) */}
        <section className="border-t border-slate-200 bg-slate-50 py-20 lg:py-24">
          <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-10">
            <ServiceReveal>
              <div className="grid gap-10 lg:grid-cols-3 lg:gap-12">
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Dispatch-ready clarity
                  </h3>
                  <p className="mt-2.5 text-sm leading-7 text-slate-600">
                    Teams assign shipments using recorded readiness rather than
                    informal messages or outdated spreadsheets.
                  </p>
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Capacity-aware decisions
                  </h3>
                  <p className="mt-2.5 text-sm leading-7 text-slate-600">
                    Vehicle load ratings directly back weight checks inside the
                    dispatch transaction whenever both figures exist.
                  </p>
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Clear role separation
                  </h3>
                  <p className="mt-2.5 text-sm leading-7 text-slate-600">
                    Administrators govern fleet master data while logistics
                    staff focus on coordinating daily deliveries.
                  </p>
                </div>
              </div>

              <div className="mt-14 flex flex-wrap items-center gap-x-8 gap-y-4 border-t border-slate-200 pt-8 text-sm">
                <span className="text-slate-500">Continue exploring</span>
                <Link
                  to="/services/dispatch-management"
                  className="group inline-flex items-center gap-1.5 font-semibold text-slate-900 transition-colors hover:text-blue-700"
                >
                  Dispatch Management
                  <ArrowUpRight
                    size={16}
                    className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  />
                </Link>
                <Link
                  to="/services/shipment-management"
                  className="group inline-flex items-center gap-1.5 font-semibold text-slate-900 transition-colors hover:text-blue-700"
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
