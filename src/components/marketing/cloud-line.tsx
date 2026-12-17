"use client";

import { type CSSProperties, useEffect, useRef } from "react";

// Each strip is exported in em units, aligned to the Inter Tight baseline.
// Growth is the extra space the fully inflated letters occupy.
const words = {
  "Card.": { file: "card", width: 3.28, growth: 0.63 },
  "bio.": { file: "bio", width: 2.48, growth: 0.61 },
  Sell: { file: "sell", width: 2.4, growth: 0.57 },
  "click?": { file: "click", width: 3.32, growth: 0.55 },
  "page.": { file: "page", width: 3.2, growth: 0.47 },
  "links.": { file: "links", width: 3.12, growth: 0.56 },
};
type Word = keyof typeof words;
const COLUMNS = 5;
const ROWS = 8;
const LAST_FRAME = COLUMNS * ROWS - 1;
const clamp = (n: number) => Math.max(0, Math.min(1, n));

function watchTitle(title: HTMLHeadingElement, canvas: HTMLCanvasElement, word: Word) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const hero = title.tagName === "H1";
  const anchor = word === "Card." ? 0.5 : word === "Sell" || word === "links." ? 0.25 : 0.75;
  let atlas: HTMLImageElement | null = null;
  let progress = 0;
  let last = -1;
  let raf = 0;
  let previous = 0;

  function tick(now: number) {
    raf = 0;
    if (!atlas?.naturalWidth || !ctx) return;

    // Measure the fixed heading box so the moving lettering never feeds back
    // into its own scroll position. The hero starts inside the viewport.
    const box = title.getBoundingClientRect();
    const y = (box.top + box.height * anchor) / window.innerHeight;
    const target = hero
      ? clamp(window.scrollY / Math.min(window.innerHeight * 0.14, box.height * 0.68))
      : clamp((0.88 - y) / 0.35);
    const dt = previous ? Math.min(50, now - previous) : 16;
    const delta = target - progress;
    const step = Math.min(dt / (hero ? 310 : 445), Math.abs(delta) * (1 - Math.exp(-dt / 56)));
    progress = Math.abs(delta) < 0.004 ? target : progress + Math.sign(delta) * step;
    const frame = Math.round(progress * LAST_FRAME);

    if (frame !== last) {
      if (frame > 0) {
        const { width, height } = canvas;
        ctx.clearRect(0, 0, width, height);
        ctx.drawImage(atlas, (frame % COLUMNS) * width, Math.floor(frame / COLUMNS) * height,
          width, height, 0, 0, width, height);
      }
      const t = clamp(frame / (LAST_FRAME * 0.855));
      title.toggleAttribute("data-inflated", frame > 0);
      title.style.setProperty("--puff", String(t * t * (3 - 2 * t)));
      last = frame;
    }
    previous = 0;
    if (progress !== target) {
      previous = now;
      raf = requestAnimationFrame(tick);
    }
  }

  function schedule() {
    if (atlas?.naturalWidth && !raf) raf = requestAnimationFrame(tick);
  }

  function stop() {
    window.removeEventListener("scroll", schedule);
    window.removeEventListener("resize", schedule);
    cancelAnimationFrame(raf);
    previous = raf = 0;
    // Keep the small visible frame and release the full strip off-screen.
    if (atlas) atlas.onload = null;
    atlas = null;
  }

  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) {
      stop();
      return;
    }
    if (atlas) return;
    const image = new Image();
    atlas = image;
    image.decoding = "async";
    image.onload = () => {
      if (canvas.width !== image.naturalWidth / COLUMNS || canvas.height !== image.naturalHeight / ROWS) {
        canvas.width = image.naturalWidth / COLUMNS;
        canvas.height = image.naturalHeight / ROWS;
        last = -1;
      }
      window.addEventListener("scroll", schedule, { passive: true });
      window.addEventListener("resize", schedule);
      schedule();
    };
    const variant = window.matchMedia("(max-width: 760px)").matches ? "-small" : "";
    image.src = `/motion/${words[word].file}${variant}.webp`;
  }, { rootMargin: "360px 0px" });
  observer.observe(title);
  const copy = title.closest(".kh-copy") ?? title;
  copy.addEventListener("transitionend", schedule);
  return () => {
    copy.removeEventListener("transitionend", schedule);
    observer.disconnect();
    stop();
    title.removeAttribute("data-inflated");
    title.style.removeProperty("--puff");
  };
}

export function CloudLine({ before, word, after }: { before?: string; word: Word; after?: string }) {
  const image = useRef<HTMLCanvasElement>(null);
  const { width, growth } = words[word];
  useEffect(() => {
    const canvas = image.current;
    const title = canvas?.closest<HTMLHeadingElement>("h1, h2");
    if (!title || !canvas || !("IntersectionObserver" in window)) return;
    const skipMotion = window.matchMedia("(prefers-reduced-motion: reduce), (forced-colors: active)");
    let dispose: (() => void) | undefined;
    function sync() {
      dispose?.();
      dispose = !skipMotion.matches && title && canvas ? watchTitle(title, canvas, word) : undefined;
    }
    sync();
    skipMotion.addEventListener("change", sync);
    return () => {
      skipMotion.removeEventListener("change", sync);
      dispose?.();
    };
  }, [word]);

  return (
    <span className="kh-cloud-line" style={{ "--growth": `${growth}em` } as CSSProperties}>
      {before && before + " "}<span className="kh-cloud-word">{word}<canvas
        aria-hidden="true" ref={image} style={{ width: `${width}em` }}
      /></span>{after && <span className="kh-cloud-after"> {after}</span>}
    </span>
  );
}
