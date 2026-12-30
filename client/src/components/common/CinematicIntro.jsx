import { useEffect, useState } from "react";

const BRAND_NAME = "NEXORA LOGISTICS";

// Tight brand-reveal timing (ms) — total ~2.4s
const EXIT_START_MS = 1750;
const COMPLETE_MS = 2400;

// Module-level flag: resets on full page refresh (replays intro on refresh),
// but stays true across in-app SPA navigation (does not replay on back/links).
let hasPlayedThisPageLoad = false;

function shouldPlayIntro() {
  if (typeof window === "undefined") {
    return false;
  }

  if (hasPlayedThisPageLoad) {
    return false;
  }

  if (window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) {
    return false;
  }

  return true;
}

export default function CinematicIntro({ onVisibilityChange }) {
  const [phase, setPhase] = useState(() =>
    shouldPlayIntro() ? "brand" : "done",
  );
  const isActive = phase !== "done";

  // Schedule scene transitions once while playing.
  useEffect(() => {
    if (!isActive) {
      onVisibilityChange?.(false);
      return undefined;
    }

    onVisibilityChange?.(true);

    const exitTimer = window.setTimeout(() => {
      setPhase("exiting");
    }, EXIT_START_MS);

    const doneTimer = window.setTimeout(() => {
      hasPlayedThisPageLoad = true;
      setPhase("done");
      onVisibilityChange?.(false);
    }, COMPLETE_MS);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
    };
  }, [isActive, onVisibilityChange]);

  // Lock body scroll ONLY while the intro overlay is mounted.
  // Always restores scrolling as soon as phase becomes "done" or on unmount.
  useEffect(() => {
    if (!isActive) {
      document.body.style.overflow = "";
      return undefined;
    }

    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isActive]);

  if (phase === "done") {
    return null;
  }

  const isExiting = phase === "exiting";

  return (
    <div
      aria-label="Nexora Logistics"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-slate-950 px-6 transition-all duration-700 ease-out ${
        isExiting ? "pointer-events-none scale-[1.015] opacity-0" : "opacity-100"
      }`}
    >
      <div className="flex flex-col items-center text-center">
        <img
          src="/Nexora-Logo.png"
          alt=""
          className="intro-logo-in h-14 w-14 rounded-full object-contain sm:h-16 sm:w-16"
        />

        <p
          aria-label={BRAND_NAME}
          className="mt-6 flex flex-wrap items-center justify-center text-2xl font-bold tracking-[0.14em] text-white sm:text-4xl lg:text-[2.85rem]"
        >
          {BRAND_NAME.split("").map((char, index) => (
            <span
              key={`${char}-${index}`}
              className="intro-char"
              style={{ animationDelay: `${140 + index * 38}ms` }}
              aria-hidden="true"
            >
              {char === " " ? "\u00A0" : char}
            </span>
          ))}
        </p>

        <span
          aria-hidden="true"
          className="intro-rule-in mt-5 h-[2px] w-28 origin-center bg-blue-600 sm:w-36"
        />
      </div>

      {/* Restrained progress hairline */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-[2px] bg-white/10"
      >
        <div className="intro-progress h-full bg-blue-600" />
      </div>
    </div>
  );
}
