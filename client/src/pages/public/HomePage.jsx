import { useEffect, useRef } from "react";
import {
  Package,
  Truck,
  ClipboardList,
  MapPin,
  ArrowRight,
  CheckCircle2,
  Boxes,
  Users,
  ShieldCheck,
  Activity,
} from "lucide-react";

import PublicNavbar from "../../components/layout/PublicNavbar";
import HeroCarousel from "../../components/home/HeroCarousel";

const services = [
  {
    number: "01",
    icon: Package,
    title: "Shipment Management",
    description:
      "Create and organize shipment records, generate unique tracking numbers, and manage shipment information from one place.",
    features: [
      "Shipment registration and records",
      "Search and status filtering",
      "Shipment status history",
    ],
    path: "/services/shipment-management",
  },
  {
    number: "02",
    icon: Truck,
    title: "Fleet Management",
    description:
      "Maintain driver and vehicle records while keeping their operational availability visible to logistics staff.",
    features: [
      "Driver profiles and availability",
      "Vehicle records and capacity",
      "Driver and vehicle status",
    ],
    path: "/services/fleet-management",
  },
  {
    number: "03",
    icon: ClipboardList,
    title: "Dispatch Management",
    description:
      "Coordinate deliveries by assigning available drivers and vehicles to shipments while keeping assignment records.",
    features: [
      "Driver and vehicle assignment",
      "Availability validation",
      "Assignment history",
    ],
    path: "/services/dispatch-management",
  },
  {
    number: "04",
    icon: MapPin,
    title: "Shipment Tracking",
    description:
      "Allow customers to check shipment progress using a unique tracking number, without creating an account.",
    features: [
      "Public shipment lookup",
      "Current shipment status",
      "Shipment status timeline",
    ],
    path: "/track",
  },
];

const steps = [
  {
    number: "01",
    icon: Package,
    title: "Shipment Registered",
    description:
      "Logistics staff create a shipment record and the system generates a unique tracking number.",
  },
  {
    number: "02",
    icon: Truck,
    title: "Delivery Assigned",
    description:
      "Available drivers and vehicles are assigned to the shipment for delivery.",
  },
  {
    number: "03",
    icon: Activity,
    title: "Progress Updated",
    description:
      "Drivers update delivery progress as the shipment moves through its status lifecycle.",
  },
  {
    number: "04",
    icon: MapPin,
    title: "Status Made Visible",
    description:
      "Customers can use their tracking number to view the shipment status and recorded updates.",
  },
];

const faqs = [
  {
    question: "What is Nexora Logistics?",
    answer:
      "Nexora Logistics is a web-based logistics management platform for organizing shipment records, managing drivers and vehicles, coordinating delivery assignments, and checking shipment progress.",
  },
  {
    question: "How can I track my shipment?",
    answer:
      "Open the Shipment Tracking page and enter the unique tracking number provided for your shipment. You do not need to create an account.",
  },
  {
    question: "Can I track a shipment without an account?",
    answer:
      "Yes. Public shipment tracking is available to customers using their shipment tracking number.",
  },
  {
    question: "Does shipment tracking show a live GPS location?",
    answer:
      "No. The current platform displays shipment status and recorded progress updates. Live GPS and real-time map tracking are not part of the current system.",
  },
  {
    question: "Who updates shipment progress?",
    answer:
      "Assigned drivers update the delivery progress of their shipments through the internal driver workflow.",
  },
  {
    question: "Who can access the management system?",
    answer:
      "The internal system is for authorized Admin, Logistics Staff, and Driver accounts. Customers can access the public tracking page without logging in.",
  },
];

function Reveal({ children, className = "", delay = 0 }) {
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
    <div
      ref={elementRef}
      className={`reveal ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

function SectionHeading({ eyebrow, title, description, centered = true }) {
  return (
    <div
      className={`mb-12 max-w-3xl ${
        centered ? "mx-auto text-center" : "text-left"
      }`}
    >
      <p className="mb-3 text-sm font-bold uppercase tracking-[0.18em] text-blue-700">
        {eyebrow}
      </p>

      <h2 className="text-3xl font-bold leading-tight tracking-tight text-slate-900 md:text-4xl">
        {title}
      </h2>

      {description && (
        <p className="mt-4 text-base leading-7 text-slate-600 md:text-lg">
          {description}
        </p>
      )}
    </div>
  );
}

function ServiceCard({ service, index }) {
  const Icon = service.icon;

  return (
    <Reveal delay={index * 100} className="h-full">
      <a
        href={service.path}
        className="group flex h-full flex-col rounded-xl border border-slate-200 bg-white p-7 transition duration-300 hover:-translate-y-1 hover:border-blue-300 hover:shadow-xl hover:shadow-slate-200/60"
      >
        <div className="mb-6 flex items-center justify-between">
          <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-blue-50 text-blue-700 transition group-hover:bg-blue-700 group-hover:text-white">
            <Icon size={27} strokeWidth={1.8} />
          </div>

          <span className="text-sm font-semibold tracking-widest text-slate-300">
            {service.number}
          </span>
        </div>

        <h3 className="text-xl font-bold text-slate-900 transition group-hover:text-blue-700">
          {service.title}
        </h3>

        <p className="mt-3 flex-1 text-sm leading-7 text-slate-600">
          {service.description}
        </p>

        <ul className="mt-6 space-y-3 border-t border-slate-100 pt-5">
          {service.features.map((feature) => (
            <li
              key={feature}
              className="flex items-start gap-2 text-sm text-slate-600"
            >
              <CheckCircle2
                size={17}
                className="mt-0.5 shrink-0 text-blue-600"
              />
              <span>{feature}</span>
            </li>
          ))}
        </ul>

        <div className="mt-7 flex items-center gap-2 text-sm font-bold text-blue-700">
          Explore service
          <ArrowRight
            size={17}
            className="transition-transform group-hover:translate-x-1"
          />
        </div>
      </a>
    </Reveal>
  );
}

function StepCard({ step, index }) {
  const Icon = step.icon;

  return (
    <Reveal delay={index * 100} className="relative">
      <div className="flex h-full flex-col rounded-xl border border-slate-200 bg-white p-6">
        <div className="mb-5 flex items-center justify-between">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
            <Icon size={24} strokeWidth={1.8} />
          </div>

          <span className="text-sm font-bold tracking-widest text-slate-300">
            {step.number}
          </span>
        </div>

        <h3 className="text-lg font-bold text-slate-900">{step.title}</h3>

        <p className="mt-3 text-sm leading-7 text-slate-600">
          {step.description}
        </p>
      </div>
    </Reveal>
  );
}

export default function HomePage() {
  return (
    <>
      <PublicNavbar />

      <main>
        {/* HERO */}
        <HeroCarousel />

        {/* SERVICES */}
        <section id="services" className="scroll-mt-24 bg-white py-20 md:py-24">
          <div className="mx-auto max-w-7xl px-5 md:px-8">
            <SectionHeading
              eyebrow="What We Manage"
              title="Logistics Operations, Connected"
              description="A centralized platform for managing shipments, coordinating resources, and keeping delivery progress visible."
            />

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {services.map((service, index) => (
                <ServiceCard
                  key={service.number}
                  service={service}
                  index={index}
                />
              ))}
            </div>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section
          id="how-it-works"
          className="scroll-mt-24 bg-slate-50 py-20 md:py-24"
        >
          <div className="mx-auto max-w-7xl px-5 md:px-8">
            <SectionHeading
              eyebrow="The Process"
              title="How It Works"
              description="From shipment registration to customer tracking, each stage follows a clear delivery workflow."
            />

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {steps.map((step, index) => (
                <StepCard key={step.number} step={step} index={index} />
              ))}
            </div>
          </div>
        </section>

        {/* ABOUT */}
        <section id="about" className="scroll-mt-24 bg-white py-20 md:py-24">
          <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 md:px-8 lg:grid-cols-2">
            <Reveal>
              <p className="mb-3 text-sm font-bold uppercase tracking-[0.18em] text-blue-700">
                About Nexora
              </p>

              <h2 className="max-w-xl text-3xl font-bold leading-tight tracking-tight text-slate-900 md:text-4xl">
                Bringing Shipment Operations Into One Organized System
              </h2>

              <p className="mt-6 text-base leading-8 text-slate-600">
                Nexora Logistics is designed to simplify the way logistics
                operations are managed. It brings shipment records, driver and
                vehicle information, delivery assignments, and shipment progress
                together in one platform.
              </p>

              <p className="mt-4 text-base leading-8 text-slate-600">
                Internal teams can coordinate deliveries through role-based
                workflows, while customers can independently check shipment
                progress using a tracking number.
              </p>

              <a
                href="#services"
                className="mt-8 inline-flex items-center gap-2 rounded-lg bg-blue-700 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-blue-800"
              >
                Explore Our Services
                <ArrowRight size={17} />
              </a>
            </Reveal>

            <Reveal delay={150}>
              <div className="rounded-2xl bg-slate-900 p-8 text-white md:p-10">
                <p className="text-sm font-semibold uppercase tracking-[0.16em] text-blue-300">
                  One Connected Workflow
                </p>

                <h3 className="mt-4 text-2xl font-bold leading-snug md:text-3xl">
                  The essential parts of delivery management, working together.
                </h3>

                <div className="mt-9 space-y-6">
                  {[
                    {
                      icon: Boxes,
                      title: "Organized Shipment Records",
                      text: "Keep shipment information structured and accessible.",
                    },
                    {
                      icon: Users,
                      title: "Coordinated Resources",
                      text: "Manage driver and vehicle availability for assignments.",
                    },
                    {
                      icon: ShieldCheck,
                      title: "Role-Based Access",
                      text: "Give internal users access according to their responsibilities.",
                    },
                    {
                      icon: MapPin,
                      title: "Public Shipment Tracking",
                      text: "Let customers view shipment progress with a tracking number.",
                    },
                  ].map((item) => {
                    const Icon = item.icon;

                    return (
                      <div key={item.title} className="flex gap-4">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-white/10 text-blue-300">
                          <Icon size={22} />
                        </div>

                        <div>
                          <h4 className="font-semibold text-white">
                            {item.title}
                          </h4>
                          <p className="mt-1 text-sm leading-6 text-slate-300">
                            {item.text}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="scroll-mt-24 bg-slate-50 py-20 md:py-24">
          <div className="mx-auto max-w-4xl px-5 md:px-8">
            <SectionHeading
              eyebrow="Frequently Asked Questions"
              title="Questions, Answered"
              description="Find out how Nexora Logistics works and how to use its shipment tracking service."
            />

            <div className="space-y-4">
              {faqs.map((faq, index) => (
                <Reveal key={faq.question} delay={index * 50}>
                  <details className="group rounded-xl border border-slate-200 bg-white p-5 open:border-blue-200 md:p-6">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-5 font-semibold text-slate-900 marker:hidden">
                      <span>{faq.question}</span>

                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition group-open:rotate-45 group-open:bg-blue-50 group-open:text-blue-700">
                        <span className="text-xl font-normal">+</span>
                      </span>
                    </summary>

                    <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-600">
                      {faq.answer}
                    </p>
                  </details>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* CONTACT */}
        <section id="contact" className="scroll-mt-24 bg-white py-20 md:py-24">
          <div className="mx-auto max-w-5xl px-5 md:px-8">
            <Reveal>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-7 py-12 text-center md:px-14 md:py-16">
                <p className="text-sm font-bold uppercase tracking-[0.18em] text-blue-700">
                  Shipment Assistance
                </p>

                <h2 className="mx-auto mt-4 max-w-2xl text-3xl font-bold leading-tight text-slate-900 md:text-4xl">
                  Need to Check Your Shipment Progress?
                </h2>

                <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-slate-600">
                  Use your shipment tracking number to view its current status
                  and recorded delivery updates. If you need to change shipment
                  details, contact the sender or logistics provider who issued
                  your tracking number.
                </p>

                <a
                  href="/track"
                  className="mt-8 inline-flex items-center gap-2 rounded-lg bg-blue-700 px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-blue-800"
                >
                  Go to Shipment Tracking
                  <ArrowRight size={17} />
                </a>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="bg-slate-950 text-white">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-14 md:grid-cols-2 md:px-8 lg:grid-cols-4">
          <div className="lg:col-span-1">
            <a href="/#home" className="inline-flex flex-col">
              <span className="text-2xl font-extrabold tracking-tight">
                NEXORA
              </span>
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-400">
                Logistics
              </span>
            </a>

            <p className="mt-5 max-w-xs text-sm leading-7 text-slate-400">
              A connected platform for shipment management, fleet coordination,
              dispatch, and shipment tracking.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">
              Quick Links
            </h3>

            <ul className="mt-5 space-y-3 text-sm text-slate-400">
              <li>
                <a href="/#home" className="transition hover:text-white">
                  Home
                </a>
              </li>
              <li>
                <a href="/#services" className="transition hover:text-white">
                  Services
                </a>
              </li>
              <li>
                <a
                  href="/#how-it-works"
                  className="transition hover:text-white"
                >
                  How It Works
                </a>
              </li>
              <li>
                <a href="/#about" className="transition hover:text-white">
                  About Us
                </a>
              </li>
              <li>
                <a href="/#faq" className="transition hover:text-white">
                  FAQ
                </a>
              </li>
              <li>
                <a href="/#contact" className="transition hover:text-white">
                  Contact
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">
              Our Services
            </h3>

            <ul className="mt-5 space-y-3 text-sm text-slate-400">
              <li>
                <a
                  href="/services/shipment-management"
                  className="transition hover:text-white"
                >
                  Shipment Management
                </a>
              </li>
              <li>
                <a
                  href="/services/fleet-management"
                  className="transition hover:text-white"
                >
                  Fleet Management
                </a>
              </li>
              <li>
                <a
                  href="/services/dispatch-management"
                  className="transition hover:text-white"
                >
                  Dispatch Management
                </a>
              </li>
              <li>
                <a href="/track" className="transition hover:text-white">
                  Shipment Tracking
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">
              Internal Access
            </h3>

            <p className="mt-5 text-sm leading-7 text-slate-400">
              Authorized team members can access the internal logistics
              management system through the staff login page.
            </p>

            <a
              href="/login"
              className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-blue-400 transition hover:text-blue-300"
            >
              Staff Login
              <ArrowRight size={16} />
            </a>
          </div>
        </div>

        <div className="border-t border-white/10">
          <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-6 text-xs text-slate-500 md:flex-row md:items-center md:justify-between md:px-8">
            <p>
              © {new Date().getFullYear()} Nexora Logistics. All rights
              reserved.
            </p>
            <p>Logistics Management System</p>
          </div>
        </div>
      </footer>
    </>
  );
}
