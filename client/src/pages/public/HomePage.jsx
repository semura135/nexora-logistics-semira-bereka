import { useEffect, useRef, useState } from "react";
import {
  Package,
  Truck,
  MapPin,
  ArrowRight,
  Search,
  Clock3,
  Route,
  CheckCircle2,
  PackageCheck,
  Globe2,
  ShieldCheck,
  MoveUpRight,
  Boxes,
} from "lucide-react";

import PublicNavbar from "../../components/layout/PublicNavbar";
import HeroCarousel from "../../components/home/HeroCarousel";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const services = [
  {
    icon: Package,
    number: "01",
    title: "Shipment Management",
    description:
      "Keep shipment orders organized from registration to final delivery.",
  },
  {
    icon: Truck,
    number: "02",
    title: "Delivery Coordination",
    description:
      "Coordinate available drivers and vehicles for every assigned shipment.",
  },
  {
    icon: Route,
    number: "03",
    title: "Progress Monitoring",
    description:
      "Follow shipment status updates throughout the delivery journey.",
  },
  {
    icon: MapPin,
    number: "04",
    title: "Public Tracking",
    description:
      "Check your shipment's route and progress using its tracking number.",
  },
];

const steps = [
  {
    number: "01",
    title: "Shipment registered",
    description:
      "A shipment is created and receives its own unique tracking number.",
    icon: Package,
  },
  {
    number: "02",
    title: "Delivery coordinated",
    description:
      "An available driver and vehicle are assigned to the shipment.",
    icon: Truck,
  },
  {
    number: "03",
    title: "Progress recorded",
    description: "Shipment updates are recorded as the delivery moves forward.",
    icon: CheckCircle2,
  },
];

function Reveal({ children, className = "", delay = "" }) {
  const elementRef = useRef(null);

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          element.classList.add("is-visible");
          observer.unobserve(element);
        }
      },
      { threshold: 0.12 },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={elementRef} className={`reveal ${delay} ${className}`}>
      {children}
    </div>
  );
}

function formatStatus(status = "") {
  return status
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatDate(date) {
  if (!date) return "";

  const parsedDate = new Date(date);
  if (Number.isNaN(parsedDate.getTime())) return "";

  return parsedDate.toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function TrackingResult({ shipment }) {
  const status = shipment.status || shipment.current_status || "Unknown";

  const history =
    shipment.status_history || shipment.statusHistory || shipment.history || [];

  return (
    <div className="tracking-result mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-slate-900/10">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 bg-slate-50 px-6 py-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.15em] text-slate-500">
            Tracking number
          </p>
          <p className="mt-2 break-all text-lg font-extrabold text-slate-950">
            {shipment.tracking_number}
          </p>
        </div>

        <span className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-4 py-2 text-sm font-bold text-blue-700">
          <span className="h-2 w-2 animate-pulse rounded-full bg-blue-600" />
          {formatStatus(status)}
        </span>
      </div>

      <div className="grid gap-6 px-6 py-7 sm:grid-cols-2">
        <div className="flex items-start gap-4">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
            <MapPin size={21} />
          </span>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Origin
            </p>
            <p className="mt-1 font-bold text-slate-900">
              {shipment.origin || "Not available"}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-4">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
            <MapPin size={21} />
          </span>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Destination
            </p>
            <p className="mt-1 font-bold text-slate-900">
              {shipment.destination || "Not available"}
            </p>
          </div>
        </div>
      </div>

      <div className="border-t border-slate-100 px-6 py-7">
        <h3 className="mb-6 flex items-center gap-2 font-extrabold text-slate-900">
          <Clock3 size={19} className="text-blue-700" />
          Shipment history
        </h3>

        {Array.isArray(history) && history.length > 0 ? (
          <div className="space-y-5">
            {history.map((item, index) => (
              <div key={item.id || index} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-50 text-blue-700">
                    <CheckCircle2 size={17} />
                  </span>
                  {index !== history.length - 1 && (
                    <span className="mt-2 h-7 w-px bg-slate-200" />
                  )}
                </div>

                <div className="pb-2">
                  <p className="font-bold text-slate-900">
                    {formatStatus(item.status || "Status updated")}
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    {formatDate(
                      item.created_at || item.updated_at || item.changed_at,
                    )}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-xl bg-slate-50 p-5">
            <p className="font-bold text-slate-900">{formatStatus(status)}</p>
            <p className="mt-1 text-sm text-slate-500">
              Current shipment status
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function HomePage() {
  const [trackingNumber, setTrackingNumber] = useState("");
  const [trackingResult, setTrackingResult] = useState(null);
  const [trackingError, setTrackingError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleTracking = async (event) => {
    event.preventDefault();

    const number = trackingNumber.trim();

    if (!number) {
      setTrackingError("Please enter your tracking number.");
      setTrackingResult(null);
      return;
    }

    setLoading(true);
    setTrackingError("");
    setTrackingResult(null);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/public/track/${encodeURIComponent(number)}`,
      );

      const result = await response.json();

      if (!response.ok || !result.success || !result.data) {
        throw new Error(
          result.message ||
            "Tracking number not found. Please check it and try again.",
        );
      }

      setTrackingResult(result.data);
    } catch (error) {
      setTrackingError(
        error.message ||
          "Unable to connect to the tracking service. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <PublicNavbar />

      <main>
        <HeroCarousel />

        {/* Brand introduction strip */}
        <section className="relative z-20 -mt-1 bg-white">
          <div className="mx-auto grid max-w-7xl grid-cols-2 divide-y divide-slate-100 px-6 py-8 sm:grid-cols-4 sm:divide-x sm:divide-y-0 lg:px-10">
            {[
              { icon: ShieldCheck, label: "Organized operations" },
              { icon: PackageCheck, label: "Shipment visibility" },
              { icon: Truck, label: "Delivery coordination" },
              { icon: Globe2, label: "Connected workflow" },
            ].map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.label}
                  className="flex items-center gap-3 px-3 py-4 sm:justify-center sm:px-5"
                >
                  <Icon size={21} className="shrink-0 text-blue-700" />
                  <span className="text-xs font-bold text-slate-700 sm:text-sm">
                    {item.label}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Tracking */}
        <section
          id="tracking"
          className="relative scroll-mt-10 overflow-hidden bg-[#f4f7fc] px-6 py-24 lg:px-10"
        >
          <div className="tracking-orb pointer-events-none absolute -right-28 top-0 h-96 w-96 rounded-full bg-blue-200/40 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-blue-100/70 blur-3xl" />

          <div className="relative mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-[0.85fr_1.15fr]">
            <Reveal>
              <span className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white px-4 py-2 text-xs font-extrabold uppercase tracking-[0.14em] text-blue-700 shadow-sm">
                <PackageCheck size={15} />
                Track your shipment
              </span>

              <h2 className="mt-6 text-4xl font-extrabold leading-tight tracking-tight text-slate-950 sm:text-5xl">
                Your delivery.
                <span className="block text-blue-700">One search away.</span>
              </h2>

              <p className="mt-6 max-w-lg text-base leading-8 text-slate-600">
                Stay informed about your shipment. Enter your tracking number to
                check its current status, delivery route, and recorded progress.
              </p>

              <div className="mt-8 flex items-center gap-3 text-sm font-semibold text-slate-600">
                <ShieldCheck size={19} className="text-blue-700" />
                Public tracking without an account
              </div>
            </Reveal>

            <Reveal delay="reveal-delay-2">
              <div className="relative rounded-3xl border border-white bg-white p-5 shadow-2xl shadow-blue-950/10 sm:p-8">
                <div className="absolute -right-3 -top-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-700 text-white shadow-lg shadow-blue-700/30">
                  <Search size={22} />
                </div>

                <div className="mb-7">
                  <p className="text-sm font-bold text-slate-500">
                    SHIPMENT LOOKUP
                  </p>
                  <h3 className="mt-2 text-2xl font-extrabold text-slate-950">
                    Track a delivery
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-slate-500">
                    Use the tracking number provided when your shipment was
                    created.
                  </p>
                </div>

                <form onSubmit={handleTracking}>
                  <label
                    htmlFor="tracking-number"
                    className="mb-2 block text-sm font-bold text-slate-700"
                  >
                    Tracking number
                  </label>

                  <div className="flex flex-col gap-3 sm:flex-row">
                    <input
                      id="tracking-number"
                      type="text"
                      value={trackingNumber}
                      onChange={(event) =>
                        setTrackingNumber(event.target.value)
                      }
                      placeholder="e.g. NX-XXXXXXXX"
                      className="h-14 min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold text-slate-900 outline-none transition placeholder:font-normal placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
                    />

                    <button
                      type="submit"
                      disabled={loading}
                      className="inline-flex h-14 items-center justify-center gap-2 rounded-xl bg-blue-700 px-6 font-bold text-white shadow-lg shadow-blue-700/20 transition hover:-translate-y-0.5 hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {loading ? "Searching..." : "Track now"}
                      {!loading && <ArrowRight size={18} />}
                    </button>
                  </div>
                </form>

                {trackingError && (
                  <div
                    role="alert"
                    className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
                  >
                    {trackingError}
                  </div>
                )}

                {trackingResult && <TrackingResult shipment={trackingResult} />}

                {!trackingResult && !trackingError && (
                  <div className="mt-6 flex items-center gap-3 border-t border-slate-100 pt-5 text-xs text-slate-500">
                    <Package size={17} className="text-blue-700" />
                    Your shipment details are protected.
                  </div>
                )}
              </div>
            </Reveal>
          </div>
        </section>

        {/* Services */}
        <section
          id="services"
          className="scroll-mt-10 bg-white px-6 py-24 lg:px-10"
        >
          <div className="mx-auto max-w-7xl">
            <Reveal>
              <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
                <div className="max-w-2xl">
                  <span className="text-xs font-extrabold uppercase tracking-[0.18em] text-blue-700">
                    What we do
                  </span>
                  <h2 className="mt-4 text-4xl font-extrabold tracking-tight text-slate-950 sm:text-5xl">
                    Logistics, brought together.
                  </h2>
                  <p className="mt-5 max-w-xl leading-8 text-slate-600">
                    A connected platform for organizing shipments, coordinating
                    deliveries, and keeping progress visible.
                  </p>
                </div>

                <a
                  href="#tracking"
                  className="group inline-flex items-center gap-2 font-bold text-blue-700"
                >
                  Track a shipment
                  <MoveUpRight
                    size={18}
                    className="transition-transform group-hover:-translate-y-1 group-hover:translate-x-1"
                  />
                </a>
              </div>
            </Reveal>

            <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {services.map((service, index) => {
                const Icon = service.icon;

                return (
                  <Reveal
                    key={service.number}
                    delay={`reveal-delay-${index + 1}`}
                  >
                    <article className="service-card group relative h-full overflow-hidden rounded-2xl border border-slate-200 bg-white p-7">
                      <div className="absolute -right-12 -top-12 h-32 w-32 rounded-full bg-blue-50 transition-transform duration-500 group-hover:scale-[2.2]" />

                      <div className="relative flex items-center justify-between">
                        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-700 transition duration-300 group-hover:bg-blue-700 group-hover:text-white">
                          <Icon size={26} strokeWidth={1.8} />
                        </span>
                        <span className="text-sm font-extrabold text-slate-300">
                          {service.number}
                        </span>
                      </div>

                      <div className="relative">
                        <h3 className="mt-8 text-lg font-extrabold text-slate-950">
                          {service.title}
                        </h3>
                        <p className="mt-3 text-sm leading-7 text-slate-600">
                          {service.description}
                        </p>
                      </div>

                      <div className="relative mt-7 flex items-center justify-between border-t border-slate-100 pt-5">
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                          Nexora Logistics
                        </span>
                        <ArrowRight
                          size={18}
                          className="text-blue-700 transition-transform duration-300 group-hover:translate-x-2"
                        />
                      </div>
                    </article>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* About */}
        <section
          id="about"
          className="scroll-mt-10 overflow-hidden bg-[#f4f7fc] px-6 py-24 lg:px-10"
        >
          <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-2">
            <Reveal>
              <div className="about-visual relative min-h-[420px] overflow-hidden rounded-3xl bg-slate-950 p-8 shadow-2xl sm:p-12">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_75%_25%,rgba(37,99,235,0.45),transparent_38%)]" />
                <div className="about-ring absolute -right-20 -top-20 h-80 w-80 rounded-full border border-blue-300/20" />
                <div className="about-ring absolute -right-4 top-16 h-56 w-56 rounded-full border border-blue-300/20" />

                <div className="relative flex h-full min-h-[340px] flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-lg shadow-blue-600/30">
                      <Globe2 size={29} />
                    </span>
                    <span className="rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-bold tracking-wider text-blue-100">
                      CONNECTED LOGISTICS
                    </span>
                  </div>

                  <div>
                    <div className="mb-5 flex items-center gap-3">
                      <span className="h-px w-10 bg-blue-400" />
                      <span className="text-xs font-bold uppercase tracking-[0.2em] text-blue-300">
                        The Nexora approach
                      </span>
                    </div>

                    <h3 className="max-w-lg text-4xl font-extrabold leading-tight text-white sm:text-5xl">
                      Every shipment has a journey.
                    </h3>

                    <p className="mt-5 max-w-md leading-7 text-slate-300">
                      Bring the people, vehicles, and shipment updates together
                      in one organized workflow.
                    </p>
                  </div>

                  <div className="mt-8 flex items-center gap-3 text-sm font-semibold text-white/80">
                    <span className="h-2 w-2 rounded-full bg-blue-400 shadow-[0_0_12px_rgba(96,165,250,0.9)]" />
                    One connected platform
                  </div>
                </div>
              </div>
            </Reveal>

            <Reveal delay="reveal-delay-2">
              <span className="text-xs font-extrabold uppercase tracking-[0.18em] text-blue-700">
                About Nexora
              </span>

              <h2 className="mt-4 text-4xl font-extrabold leading-tight tracking-tight text-slate-950 sm:text-5xl">
                A clearer view of every delivery.
              </h2>

              <p className="mt-6 leading-8 text-slate-600">
                Nexora Logistics is a shipment management platform designed to
                bring shipment orders, drivers, vehicles, and delivery updates
                together in one organized system.
              </p>

              <p className="mt-4 leading-8 text-slate-600">
                Logistics staff can coordinate deliveries while customers can
                check shipment progress using a tracking number, without needing
                an account.
              </p>

              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                {[
                  "Organized shipment records",
                  "Driver and vehicle coordination",
                  "Recorded shipment history",
                  "Public shipment tracking",
                ].map((item) => (
                  <div key={item} className="flex items-center gap-3">
                    <CheckCircle2
                      size={19}
                      className="shrink-0 text-blue-700"
                    />
                    <span className="text-sm font-bold text-slate-800">
                      {item}
                    </span>
                  </div>
                ))}
              </div>

              <a
                href="#services"
                className="group mt-9 inline-flex items-center gap-3 rounded-xl bg-blue-700 px-6 py-4 font-bold text-white shadow-lg shadow-blue-700/20 transition hover:-translate-y-1 hover:bg-blue-800"
              >
                Discover the platform
                <ArrowRight
                  size={18}
                  className="transition-transform group-hover:translate-x-1"
                />
              </a>
            </Reveal>
          </div>
        </section>

        {/* Workflow */}
        <section className="relative overflow-hidden bg-slate-950 px-6 py-24 lg:px-10">
          <div className="pointer-events-none absolute -left-48 top-0 h-[500px] w-[500px] rounded-full bg-blue-700/10 blur-3xl" />

          <div className="relative mx-auto max-w-7xl">
            <Reveal>
              <div className="mx-auto max-w-2xl text-center">
                <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-blue-300">
                  How it works
                </span>
                <h2 className="mt-4 text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
                  One journey. Three key stages.
                </h2>
                <p className="mt-5 leading-8 text-slate-400">
                  A clear workflow helps keep every shipment moving through its
                  delivery stages.
                </p>
              </div>
            </Reveal>

            <div className="relative mt-16 grid gap-8 md:grid-cols-3">
              <div className="workflow-line absolute left-[16%] right-[16%] top-8 hidden h-px bg-gradient-to-r from-blue-700/20 via-blue-400/70 to-blue-700/20 md:block" />

              {steps.map((step, index) => {
                const Icon = step.icon;

                return (
                  <Reveal key={step.number} delay={`reveal-delay-${index + 1}`}>
                    <article className="relative text-center md:text-left">
                      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-blue-400/30 bg-blue-500/10 text-blue-300 shadow-[0_0_30px_rgba(37,99,235,0.12)] md:mx-0">
                        <Icon size={27} />
                      </div>

                      <p className="mt-7 text-xs font-extrabold tracking-[0.2em] text-blue-300">
                        STEP {step.number}
                      </p>

                      <h3 className="mt-3 text-xl font-extrabold text-white">
                        {step.title}
                      </h3>

                      <p className="mx-auto mt-3 max-w-sm leading-7 text-slate-400 md:mx-0">
                        {step.description}
                      </p>
                    </article>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="bg-white px-6 py-20 lg:px-10">
          <Reveal>
            <div className="cta-panel relative mx-auto max-w-7xl overflow-hidden rounded-3xl bg-blue-700 px-8 py-14 shadow-2xl shadow-blue-900/20 sm:px-12 lg:px-16">
              <div className="absolute -right-16 -top-28 h-80 w-80 rounded-full border border-white/15" />
              <div className="absolute -right-2 -top-12 h-56 w-56 rounded-full border border-white/15" />
              <div className="absolute -bottom-36 left-1/3 h-72 w-72 rounded-full bg-blue-500/40 blur-3xl" />

              <div className="relative flex flex-col items-start justify-between gap-10 lg:flex-row lg:items-center">
                <div className="max-w-2xl">
                  <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-blue-200">
                    Your shipment journey
                  </span>
                  <h2 className="mt-4 text-4xl font-extrabold leading-tight text-white sm:text-5xl">
                    Ready to check your delivery?
                  </h2>
                  <p className="mt-5 max-w-xl leading-8 text-blue-100">
                    Get the latest recorded shipment progress with your Nexora
                    tracking number.
                  </p>
                </div>

                <a
                  href="#tracking"
                  className="group inline-flex shrink-0 items-center gap-3 rounded-xl bg-white px-7 py-4 font-extrabold text-blue-800 shadow-xl transition hover:-translate-y-1 hover:bg-blue-50"
                >
                  Track your shipment
                  <ArrowRight
                    size={19}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </a>
              </div>
            </div>
          </Reveal>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-[#0b1220] px-6 pb-8 pt-16 text-white lg:px-10">
        <div className="mx-auto grid max-w-7xl gap-12 border-b border-white/10 pb-12 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr]">
          <div>
            <a href="#home" className="inline-flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-700 text-white shadow-lg shadow-blue-950/30">
                <Boxes size={23} />
              </span>
              <span className="text-2xl font-extrabold tracking-tight">
                Nexora<span className="text-blue-400">.</span>
              </span>
            </a>

            <p className="mt-6 max-w-sm text-sm leading-7 text-slate-400">
              Bringing shipment management, delivery coordination, and shipment
              visibility together in one connected platform.
            </p>
          </div>

          <div>
            <h3 className="font-extrabold text-white">Explore</h3>
            <div className="mt-6 flex flex-col gap-4 text-sm text-slate-400">
              <a className="footer-link" href="#home">
                Home
              </a>
              <a className="footer-link" href="#about">
                About us
              </a>
              <a className="footer-link" href="#services">
                Services
              </a>
              <a className="footer-link" href="#tracking">
                Track shipment
              </a>
            </div>
          </div>

          <div>
            <h3 className="font-extrabold text-white">Quick access</h3>
            <div className="mt-6 flex flex-col gap-4 text-sm text-slate-400">
              <a className="footer-link" href="/login">
                Staff login
              </a>
              <a className="footer-link" href="#tracking">
                Shipment lookup
              </a>
            </div>
          </div>
        </div>

        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-3 pt-7 text-xs text-slate-500 sm:flex-row">
          <p>
            © {new Date().getFullYear()} Nexora Logistics. All rights reserved.
          </p>
          <a href="#home" className="footer-link">
            Back to top ↑
          </a>
        </div>
      </footer>
    </>
  );
}
