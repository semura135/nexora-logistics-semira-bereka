import { Link } from "react-router-dom";
import {
  Activity,
  ArrowRight,
  Boxes,
  ClipboardList,
  Mail,
  MapPin,
  Package,
  Phone,
  ShieldCheck,
  Truck,
  Users,
} from "lucide-react";

import PublicNavbar from "../../components/common/PublicNavbar";
import HeroCarousel from "../../components/HeroCarousel";
import PublicFooter from "../../components/common/PublicFooter";
import ContactForm from "../../components/common/ContactForm";
import ServiceReveal from "../../components/common/ServiceReveal";
import CinematicIntro from "../../components/common/CinematicIntro";
import useDocumentTitle from "../../hooks/useDocumentTitle";

const services = [
  {
    icon: Package,
    title: "Shipment Management",
    description:
      "Register consignments, generate random NX- tracking numbers, and manage shipment details through recorded delivery.",
    path: "/services/shipment-management",
  },
  {
    icon: Truck,
    title: "Fleet Management",
    description:
      "Maintain vehicle types, capacities, and driver profiles while keeping real availability visible to logistics staff.",
    path: "/services/fleet-management",
  },
  {
    icon: ClipboardList,
    title: "Dispatch Management",
    description:
      "Assign available drivers and suitable vehicles to pending shipments inside one conflict-free transaction.",
    path: "/services/dispatch-management",
  },
  {
    icon: MapPin,
    title: "Public Tracking",
    description:
      "Let customers check current recorded status and chronological history with their tracking number—no account needed.",
    path: "/track",
  },
];

const workflowSteps = [
  {
    icon: Package,
    title: "Shipment registered",
    description:
      "Staff record route and party details; the system generates a unique tracking number.",
  },
  {
    icon: Truck,
    title: "Delivery assigned",
    description:
      "An available driver and vehicle are paired with the shipment in one step.",
  },
  {
    icon: Activity,
    title: "Progress recorded",
    description:
      "Assigned drivers log pickup, transit, delivery, or exception updates.",
  },
  {
    icon: MapPin,
    title: "Status made visible",
    description:
      "Customers view the latest recorded status and timeline via public tracking.",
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

export default function HomePage() {
  useDocumentTitle("Connected Logistics Operations");

  return (
    <div className="min-h-screen overflow-x-clip bg-white text-slate-900">
      <CinematicIntro />
      <PublicNavbar />

      <main>
        <HeroCarousel />

        {/* SERVICES */}
        <section id="services" className="scroll-mt-20 bg-white py-20 lg:py-24">
          <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-10">
            <ServiceReveal>
              <div className="max-w-2xl">
                <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                  Core logistics operations, connected.
                </h2>
                <p className="mt-3 text-base leading-7 text-slate-600">
                  Manage shipments, coordinate fleet resources, and keep
                  delivery status visible through one structured platform.
                </p>
              </div>
            </ServiceReveal>

            <div className="mt-12 grid gap-8 border-t border-slate-200 pt-10 sm:grid-cols-2 lg:grid-cols-4">
              {services.map((service, index) => {
                const Icon = service.icon;
                return (
                  <ServiceReveal key={service.title} delay={index * 60}>
                    <Link
                      to={service.path}
                      className="group flex h-full flex-col"
                    >
                      <span className="flex h-10 w-10 items-center justify-center rounded-md bg-blue-50 text-blue-700 transition-colors group-hover:bg-blue-700 group-hover:text-white">
                        <Icon size={20} strokeWidth={1.9} />
                      </span>

                      <h3 className="mt-5 text-lg font-bold text-slate-900 transition-colors group-hover:text-blue-700">
                        {service.title}
                      </h3>

                      <p className="mt-2.5 flex-1 text-sm leading-6 text-slate-600">
                        {service.description}
                      </p>

                      <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700">
                        Learn more
                        <ArrowRight
                          size={15}
                          className="transition-transform duration-200 group-hover:translate-x-0.5"
                        />
                      </span>
                    </Link>
                  </ServiceReveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section
          id="how-it-works"
          className="scroll-mt-20 border-y border-slate-200 bg-slate-50 py-20 lg:py-24"
        >
          <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-10">
            <ServiceReveal>
              <div className="max-w-2xl">
                <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                  How a delivery moves through Nexora
                </h2>
                <p className="mt-3 text-base leading-7 text-slate-600">
                  From shipment intake to customer lookup, every handoff follows
                  a recorded sequence.
                </p>
              </div>
            </ServiceReveal>

            <ol className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {workflowSteps.map((step, index) => {
                const Icon = step.icon;
                return (
                  <ServiceReveal key={step.title} as="li" delay={index * 60}>
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-950 text-xs font-bold text-white">
                        {index + 1}
                      </span>
                      <Icon size={18} className="text-blue-700" aria-hidden="true" />
                    </div>
                    <h3 className="mt-4 text-base font-bold text-slate-900">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      {step.description}
                    </p>
                  </ServiceReveal>
                );
              })}
            </ol>
          </div>
        </section>

        {/* ABOUT */}
        <section id="about" className="scroll-mt-20 bg-white py-20 lg:py-24">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-10">
            <ServiceReveal>
              <h2 className="max-w-xl text-3xl font-bold leading-tight tracking-tight text-slate-900 sm:text-4xl">
                One organized workspace behind every shipment.
              </h2>

              <p className="mt-5 text-base leading-7 text-slate-600">
                Nexora Logistics brings shipment records, driver and vehicle
                information, dispatch assignments, and recorded delivery updates
                together so internal teams work from the same source of truth.
              </p>

              <p className="mt-4 text-base leading-7 text-slate-600">
                Administrators, logistics staff, and drivers operate within
                clear role boundaries, while customers check delivery status
                independently with a tracking number.
              </p>

              <Link
                to="/services/shipment-management"
                className="group mt-7 inline-flex items-center gap-2 rounded-md bg-blue-700 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-blue-800"
              >
                Explore Shipment Management
                <ArrowRight
                  size={16}
                  className="transition-transform duration-200 group-hover:translate-x-0.5"
                />
              </Link>
            </ServiceReveal>

            <ServiceReveal delay={90}>
              <div className="rounded-lg bg-slate-950 p-7 text-white sm:p-9">
                <h3 className="text-xl font-bold text-white">
                  Built around four core responsibilities
                </h3>

                <div className="mt-7 divide-y divide-white/10">
                  {[
                    {
                      icon: Boxes,
                      title: "Structured shipment records",
                      text: "Sender, receiver, route, and optional weight stored cleanly.",
                    },
                    {
                      icon: Users,
                      title: "Coordinated fleet readiness",
                      text: "Driver and vehicle availability updated automatically with assignments.",
                    },
                    {
                      icon: ShieldCheck,
                      title: "Role-based access control",
                      text: "Distinct workflows for Admin, Logistics Staff, and Driver accounts.",
                    },
                    {
                      icon: MapPin,
                      title: "Privacy-conscious public tracking",
                      text: "Shares status and timeline without exposing personal phone numbers.",
                    },
                  ].map(({ icon: Icon, title, text }) => (
                    <div key={title} className="flex gap-4 py-4 first:pt-0 last:pb-0">
                      <Icon
                        size={19}
                        className="mt-0.5 shrink-0 text-blue-400"
                        aria-hidden="true"
                      />
                      <div>
                        <h4 className="text-sm font-semibold text-white">
                          {title}
                        </h4>
                        <p className="mt-1 text-sm leading-6 text-slate-300">
                          {text}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </ServiceReveal>
          </div>
        </section>

        {/* FAQ */}
        <section
          id="faq"
          className="scroll-mt-20 border-t border-slate-200 bg-slate-50 py-20 lg:py-24"
        >
          <div className="mx-auto max-w-4xl px-5 sm:px-6 lg:px-8">
            <ServiceReveal>
              <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                Frequently asked questions
              </h2>
              <p className="mt-3 text-base text-slate-600">
                Common questions about Nexora Logistics and public tracking.
              </p>
            </ServiceReveal>

            <div className="mt-10 divide-y divide-slate-200 border-y border-slate-200">
              {faqs.map((faq) => (
                <details key={faq.question} className="group py-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-5 text-base font-semibold text-slate-900 marker:hidden">
                    <span>{faq.question}</span>
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-200/70 text-slate-600 transition-transform duration-200 group-open:rotate-45 group-open:bg-blue-50 group-open:text-blue-700">
                      +
                    </span>
                  </summary>
                  <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600">
                    {faq.answer}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* CONTACT */}
        <section id="contact" className="scroll-mt-20 bg-white py-16 lg:py-20">
          <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
            <div className="mb-10 max-w-2xl">
              <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                Get in touch
              </h2>
              <p className="mt-2.5 text-base leading-7 text-slate-600">
                Have a question, shipment inquiry, or job application? Reach out
                directly to the Nexora Logistics team.
              </p>
            </div>

            <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14">
              <div className="min-w-0">
                <h3 className="text-lg font-bold text-slate-900">
                  Nexora Logistics
                </h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                  We help businesses simplify shipment coordination, manage
                  fleet operations, and organize deliveries with greater clarity
                  and accountability.
                </p>

                <div className="mt-7 space-y-5 border-t border-slate-200 pt-7 text-sm">
                  <div className="flex items-start gap-3.5">
                    <Mail size={18} className="mt-0.5 shrink-0 text-blue-700" />
                    <div className="min-w-0">
                      <p className="text-xs text-slate-500">Email us</p>
                      <a
                        href="mailto:nexoratechno01@gmail.com"
                        className="mt-0.5 block break-all font-semibold text-slate-900 hover:text-blue-700"
                      >
                        nexoratechno01@gmail.com
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <Phone size={18} className="mt-0.5 shrink-0 text-blue-700" />
                    <div>
                      <p className="text-xs text-slate-500">Call us</p>
                      <a
                        href="tel:+252636097266"
                        className="mt-0.5 block font-semibold text-slate-900 hover:text-blue-700"
                      >
                        +252 63 6097266
                      </a>
                      <a
                        href="tel:+251915532630"
                        className="mt-0.5 block font-semibold text-slate-900 hover:text-blue-700"
                      >
                        +251 91 5532630
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              <div className="min-w-0 rounded-lg border border-slate-200 bg-slate-50 p-5 sm:p-6">
                <ContactForm />
              </div>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
