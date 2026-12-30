import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";

const slides = [
  {
    title: "Manage every shipment,",
    highlight: "from one place.",
    description:
      "Register consignments, coordinate delivery assignments, and keep shipment progress organized from intake to completion.",
  },
  {
    title: "Coordinate drivers,",
    highlight: "control deliveries.",
    description:
      "Match available drivers and vehicles to pending shipments inside one structured, conflict-free dispatch workflow.",
  },
  {
    title: "Track every shipment,",
    highlight: "stay informed.",
    description:
      "Share a simple tracking reference so customers can view current recorded status without creating an account.",
  },
];

export default function HeroCarousel() {
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (prefersReduced) return undefined;

    const interval = setInterval(() => {
      setActiveSlide((current) => (current + 1) % slides.length);
    }, 7000);

    return () => clearInterval(interval);
  }, []);

  const previousSlide = () => {
    setActiveSlide((current) => (current - 1 + slides.length) % slides.length);
  };

  const nextSlide = () => {
    setActiveSlide((current) => (current + 1) % slides.length);
  };

  const slide = slides[activeSlide];

  return (
    <section
      id="home"
      className="relative flex min-h-[600px] items-center overflow-hidden bg-slate-950 pt-24 lg:min-h-[680px]"
    >
      <div className="absolute inset-0">
        <img
          src="/images/hero/hero-logistics-hub.jpg"
          alt=""
          className="h-full w-full object-cover object-right"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-slate-950/92 via-slate-950/72 to-slate-950/20"
        />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 pb-20 pt-14 sm:px-6 lg:px-10 lg:pb-24 lg:pt-16">
        <div className="max-w-2xl" aria-live="polite" aria-atomic="true">
          <h1
            key={slide.title}
            className="service-hero-copy text-4xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-[4rem]"
          >
            {slide.title}
            <span className="mt-1.5 block text-blue-400">
              {slide.highlight}
            </span>
          </h1>

          <p className="mt-6 max-w-lg text-base leading-7 text-slate-200 sm:text-lg sm:leading-8">
            {slide.description}
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3.5">
            <Link
              to="/track"
              className="group inline-flex items-center gap-2 rounded-md bg-blue-600 px-6 py-3.5 text-sm font-bold text-white transition-colors hover:bg-blue-500 focus:outline-none focus-visible:ring-4 focus-visible:ring-blue-400/40"
            >
              Track a Shipment
              <ArrowRight
                size={17}
                className="transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </Link>

            <a
              href="#services"
              className="inline-flex items-center rounded-md border border-white/30 bg-slate-950/35 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:border-white/60 hover:bg-slate-950/55 focus:outline-none focus-visible:ring-4 focus-visible:ring-white/25"
            >
              Explore Services
            </a>
          </div>
        </div>
      </div>

      {/* Minimal carousel controls */}
      <div className="absolute bottom-7 left-5 right-5 z-20 mx-auto flex max-w-7xl items-center justify-between sm:left-6 sm:right-6 lg:left-10 lg:right-10">
        <div className="flex items-center gap-3">
          {slides.map((item, index) => (
            <button
              key={item.title}
              type="button"
              onClick={() => setActiveSlide(index)}
              aria-label={`Show slide ${index + 1}: ${item.title}`}
              aria-current={index === activeSlide}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                index === activeSlide
                  ? "w-10 bg-blue-400"
                  : "w-5 bg-white/35 hover:bg-white/60"
              }`}
            />
          ))}
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={previousSlide}
            aria-label="Previous slide"
            className="flex h-10 w-10 items-center justify-center rounded-md border border-white/25 bg-slate-950/40 text-white transition-colors hover:bg-white hover:text-slate-950 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
          >
            <ChevronLeft size={19} />
          </button>

          <button
            type="button"
            onClick={nextSlide}
            aria-label="Next slide"
            className="flex h-10 w-10 items-center justify-center rounded-md border border-white/25 bg-slate-950/40 text-white transition-colors hover:bg-white hover:text-slate-950 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
          >
            <ChevronRight size={19} />
          </button>
        </div>
      </div>
    </section>
  );
}
