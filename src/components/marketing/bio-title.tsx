"use client";

import { useEffect, useRef } from "react";

// Six columns of eight rows, ordered from Inter Tight 800 to fully inflated.
const COLUMNS = 6;
const ROWS = 8;
const LAST_FRAME = COLUMNS * ROWS - 1;
const clamp = (n: number) => Math.max(0, Math.min(1, n));

function watchTitle(title: HTMLHeadingElement, canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const atlas = new Image();
  let near = false;
  let loaded = false;
  let requested = false;
  let progress = 0;
  let last = -1;
  let raf = 0;
  let previous = 0;

  function tick(now: number) {
    raf = 0;
    if (!near || !loaded || !ctx) return;

    // Measure the heading, whose box stays fixed while its contents move.
    const box = title.getBoundingClientRect();
    const y = (box.top + box.height * 0.75) / window.innerHeight;
    const target = clamp((0.88 - y) / 0.35);
    const dt = previous ? Math.min(50, now - previous) : 16;
    const delta = target - progress;
    // Keep trackpad jumps and anchor navigation from skipping the entire puff.
    const step = Math.min(dt / 445, Math.abs(delta) * (1 - Math.exp(-dt / 56)));
    progress = Math.abs(delta) < 0.004 ? target : progress + Math.sign(delta) * step;
    const frame = Math.round(progress * LAST_FRAME);

    if (frame !== last) {
      if (frame > 0) {
        const { width, height } = canvas;
        ctx.clearRect(0, 0, width, height);
        ctx.drawImage(atlas, (frame % COLUMNS) * width, Math.floor(frame / COLUMNS) * height,
          width, height, 0, 0, width, height);
      }
      title.toggleAttribute("data-inflated", frame > 0);
      title.style.setProperty("--bio-lift", String(progress * progress * (3 - 2 * progress)));
      last = frame;
    }
    previous = 0;
    if (progress !== target) {
      previous = now;
      raf = requestAnimationFrame(tick);
    }
  }

  function schedule() {
    if (near && loaded && !raf) raf = requestAnimationFrame(tick);
  }

  function load() {
    if (requested) return;
    requested = true;
    atlas.decoding = "async";
    atlas.onload = () => {
      canvas.width = atlas.naturalWidth / COLUMNS;
      canvas.height = atlas.naturalHeight / ROWS;
      loaded = true;
      schedule();
    };
    atlas.src = window.matchMedia("(max-width: 760px)").matches
      ? "/motion/bio-small.webp"
      : "/motion/bio.webp";
  }

  function stop() {
    window.removeEventListener("scroll", schedule);
    window.removeEventListener("resize", schedule);
    cancelAnimationFrame(raf);
    previous = raf = 0;
  }

  const observer = new IntersectionObserver(([entry]) => {
    near = entry.isIntersecting;
    if (!near) {
      stop();
      return;
    }
    load();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    schedule();
  }, { rootMargin: "480px 0px" });
  observer.observe(title);
  // The section itself slides in as it enters the viewport.
  const copy = title.closest(".kh-copy");
  copy?.addEventListener("transitionend", schedule);
  return () => {
    near = false;
    atlas.onload = null;
    copy?.removeEventListener("transitionend", schedule);
    observer.disconnect();
    stop();
    title.removeAttribute("data-inflated");
    title.style.removeProperty("--bio-lift");
  };
}

export function BioTitle() {
  const heading = useRef<HTMLHeadingElement>(null);
  const image = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const title = heading.current;
    const canvas = image.current;
    if (!title || !canvas || !("IntersectionObserver" in window)) return;
    const skipMotion = window.matchMedia("(prefers-reduced-motion: reduce), (forced-colors: active)");
    let dispose: (() => void) | undefined;
    function sync() {
      dispose?.();
      dispose = !skipMotion.matches && title && canvas ? watchTitle(title, canvas) : undefined;
    }
    sync();
    skipMotion.addEventListener("change", sync);
    return () => {
      skipMotion.removeEventListener("change", sync);
      dispose?.();
    };
  }, []);

  return (
    <h2 className="ks-bio-title" ref={heading}>
      <span>Style your</span><br/>
      <span>link in <span className="ks-bio-word">bio.<canvas aria-hidden="true" ref={image}/></span></span>
    </h2>
  );
}
