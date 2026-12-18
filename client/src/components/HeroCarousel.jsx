import { useEffect, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";

const slides = [
  {
    title: "Manage Every Shipment,",
    highlight: "From One Place.",
    description:
      "Organize shipments, manage delivery operations, and keep your logistics workflow connected.",
  },
  {
    title: "Coordinate Drivers,",
    highlight: "Control Deliveries.",
    description:
      "Assign drivers and vehicles to shipments and manage delivery progress through one platform.",
  },
  {
    title: "Track Every Shipment,",
    highlight: "Stay Informed.",
    description:
      "Check shipment status and follow delivery progress using a simple public tracking experience.",
  },
];

export default function HeroCarousel() {
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveSlide((current) => (current + 1) % slides.length);
    }, 6500);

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
      className="relative flex min-h-[720px] items-center overflow-hidden bg-slate-950 pt-24 lg:min-h-[760px]"
    >
      {/* Hero background */}
      <div className="absolute inset-0">
        <img
          src="/images/hero/hero-background.jpg"
          alt=""
          className="h-full w-full object-cover object-center"
        />

        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/95 via-slate-950/80 to-slate-950/35" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/50 via-transparent to-slate-950/10" />
      </div>

      {/* Subtle decorative details */}
      <div className="pointer-events-none absolute -right-40 top-20 h-[600px] w-[600px] rounded-full border border-white/10" />
      <div className="pointer-events-none absolute -right-16 top-36 h-[440px] w-[440px] rounded-full border border-white/10" />

      <div className="relative z-10 mx-auto grid w-full max-w-7xl items-center gap-12 px-6 pb-24 pt-20 lg:grid-cols-[1.1fr_0.9fr] lg:px-10">
        {/* Main content */}
        <div className="max-w-2xl" aria-live="polite" aria-atomic="true">
          <h1
            key={slide.title}
            className="hero-title text-5xl font-extrabold leading-[1.12] tracking-tight text-white sm:text-6xl lg:text-[68px] xl:text-[76px]"
          >
            {slide.title}
            <span className="mt-3 block text-blue-400">{slide.highlight}</span>
          </h1>

          <p className="mt-7 max-w-xl text-base leading-8 text-slate-200 sm:text-lg">
            {slide.description}
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <a
              href="/track"
              className="group inline-flex items-center gap-3 rounded-lg bg-blue-600 px-7 py-4 font-bold text-white shadow-xl shadow-blue-950/40 transition duration-300 hover:-translate-y-1 hover:bg-blue-500"
            >
              Track Your Shipment
              <ArrowRight
                size={19}
                className="transition-transform group-hover:translate-x-1"
              />
            </a>

            <a
              href="#services"
              className="rounded-lg border border-white/30 bg-white/10 px-7 py-4 font-bold text-white backdrop-blur-sm transition duration-300 hover:border-white/60 hover:bg-white/20"
            >
              Explore Services
            </a>
          </div>

          <div className="mt-14 flex items-center gap-4 text-sm text-white/75">
            <span className="h-px w-10 bg-blue-400" />
            Smarter logistics. Better delivery.
          </div>
        </div>

        {/* Visual breathing space for the background image */}
        <div className="hidden min-h-[380px] lg:block" />
      </div>

      {/* Single carousel navigation */}
      <div className="absolute bottom-8 left-6 right-6 z-20 mx-auto flex max-w-7xl items-center justify-between lg:left-10 lg:right-10">
        <div className="flex items-center gap-4">
          <span className="text-sm font-bold tabular-nums text-white">
            0{activeSlide + 1}
          </span>

          <div className="flex h-1 w-24 overflow-hidden rounded-full bg-white/30">
            <div
              className="h-full rounded-full bg-blue-400 transition-all duration-500"
              style={{ width: `${((activeSlide + 1) / slides.length) * 100}%` }}
            />
          </div>

          <span className="text-sm tabular-nums text-white/60">
            0{slides.length}
          </span>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={previousSlide}
            aria-label="Previous slide"
            className="flex h-11 w-11 items-center justify-center rounded-lg border border-white/25 bg-white/10 text-white backdrop-blur-sm transition hover:bg-white hover:text-slate-950"
          >
            <ChevronLeft size={21} />
          </button>

          <button
            type="button"
            onClick={nextSlide}
            aria-label="Next slide"
            className="flex h-11 w-11 items-center justify-center rounded-lg border border-white/25 bg-white/10 text-white backdrop-blur-sm transition hover:bg-white hover:text-slate-950"
          >
            <ChevronRight size={21} />
          </button>
        </div>
      </div>
    </section>
  );
}
