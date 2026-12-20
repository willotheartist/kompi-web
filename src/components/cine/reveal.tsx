"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Fades and lifts its content into view the first time it scrolls in.
 * Content is visible by default (no JS, crawlers, reduced motion); it is only
 * hidden once the observer confirms it starts below the fold.
 */
export function Reveal({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"idle" | "pending" | "in">("idle");
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(entries => {
      for (const e of entries) {
        if (e.isIntersecting) { setState(s => (s === "pending" ? "in" : s)); io.disconnect(); }
        else if (e.boundingClientRect.top > 0) setState(s => (s === "idle" ? "pending" : s));
      }
    }, { rootMargin: "0px 0px -8% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <div ref={ref} className={`cx-reveal d${delay} ${state} ${className}`}>{children}</div>;
}
