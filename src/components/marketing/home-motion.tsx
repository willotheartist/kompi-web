"use client";

import { useEffect } from "react";

export function HomeMotion() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".kh");
    if (!root || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("kh-visible");
        observer.unobserve(entry.target);
      }
    }, { rootMargin: "0px 0px -3% 0px" });

    const targets = root.querySelectorAll<HTMLElement>(".kh-art, .kh-copy, .kh-row, .kh-examples, .kh-stories, .kh-end h2");
    targets.forEach(el => observer.observe(el));
    root.classList.add("kh-moving");
    return () => {
      observer.disconnect();
      root.classList.remove("kh-moving");
    };
  }, []);
  return null;
}
