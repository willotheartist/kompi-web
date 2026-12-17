"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Pause, Play } from "lucide-react";

const query = "(prefers-reduced-motion: reduce)";
function subscribe(onChange: () => void) {
  const media = matchMedia(query);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}
const prefersReduced = () => matchMedia(query).matches;

export function HomeMotion() {
  const reduced = useSyncExternalStore(subscribe, prefersReduced, () => true);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".kh");
    const intro = root?.querySelector<HTMLElement>(".kh-about h2");
    if (!root || !intro || reduced || paused) return;
    const words = Array.from(intro.querySelectorAll("span"));
    let frame = 0;
    let previous = -1;
    function draw() {
      frame = 0;
      const box = intro!.getBoundingClientRect();
      const progress = (window.innerHeight * .89 - box.top) / (window.innerHeight * .38 + box.height * .45);
      const count = Math.max(0, Math.min(words.length, Math.ceil(progress * words.length)));
      if (count === previous) return;
      words.forEach((word,i) => word.classList.toggle("kh-read",i < count));
      previous = count;
    }
    const update = () => { if (!frame) frame = requestAnimationFrame(draw); };
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("kh-visible");
          observer.unobserve(entry.target);
        }
      }
    }, { rootMargin: "0px 0px -4% 0px" });
    root.querySelectorAll(".kh-row,.kh-numbers,.kh-stories,.kh-end h2").forEach(el => observer.observe(el));
    root.classList.add("kh-moving");
    draw();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      root.classList.remove("kh-moving");
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      cancelAnimationFrame(frame);
    };
  }, [reduced, paused]);
  if (reduced) return null;
  return <button className="kh-motion" type="button" aria-pressed={paused}
    aria-label={paused ? "Resume animation" : "Pause animation"} onClick={() => setPaused(p => !p)}>
    {paused ? <Play size={15}/> : <Pause size={15}/>}
  </button>;
}
