import { useEffect, useRef, useState } from "react";

export default function ServiceReveal({
  children,
  className = "",
  delay = 0,
  as = "div",
}) {
  const Tag = as;
  const ref = useRef(null);
  const [visible, setVisible] = useState(() => {
    if (typeof window === "undefined") {
      return true;
    }

    if (!("IntersectionObserver" in window)) {
      return true;
    }

    return (
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false
    );
  });

  useEffect(() => {
    if (visible) {
      return undefined;
    }

    const node = ref.current;
    if (!node) {
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.unobserve(node);
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -32px 0px" },
    );

    observer.observe(node);

    return () => observer.disconnect();
  }, [visible]);

  return (
    <Tag
      ref={ref}
      className={`service-reveal ${visible ? "is-visible" : ""} ${className}`}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </Tag>
  );
}
