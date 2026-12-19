// Kompi's 40-frame word artwork. One observer and one animation clock serve the page.
(() => {
  const words = {
    "Card.": ["card", 3.28, 0.63],
    "bio.": ["bio", 2.48, 0.61],
    "click?": ["click", 3.32, 0.55],
    Sell: ["sell", 2.4, 0.57],
    "page.": ["page", 3.2, 0.47],
    "links.": ["links", 3.12, 0.56],
  };
  const noMotion = matchMedia(
    "(prefers-reduced-motion: reduce), (forced-colors: active)",
  );
  const compact = matchMedia("(max-width:760px)");
  const root = document.documentElement;
  const clamp01 = (x) => Math.max(0, Math.min(1, x));
  const active = new Map();
  let request = 0,
    previous = 0;
  const enabled = () => !noMotion.matches && !root.classList.contains("paused");
  function schedule() {
    if (!request && enabled() && !document.hidden)
      request = requestAnimationFrame(animate);
  }
  function animate(now) {
    request = 0;
    if (!enabled()) return;
    const dt = previous ? Math.min(50, now - previous) : 16;
    let moving = false;
    for (const unit of active.values()) {
      if (!unit.loaded) continue;
      const bounds = unit.title.getBoundingClientRect();
      const location = (bounds.top + bounds.height * unit.anchor) / innerHeight;
      const target = unit.title.classList.contains("intertitle")
        ? clamp01(
            (scrollY /
              Math.max(
                1,
                document.querySelector(".opening").offsetHeight -
                  document.querySelector(".pinned").offsetHeight,
              ) -
              0.56) /
              0.32,
          )
        : unit.hero
          ? clamp01(
              scrollY / Math.min(innerHeight * 0.14, bounds.height * 0.68),
            )
          : clamp01((0.88 - location) / 0.35);
      const remaining = target - unit.position;
      const increment = Math.min(
        dt / (unit.hero ? 310 : 445),
        Math.abs(remaining) * (1 - Math.exp(-dt / 56)),
      );
      unit.position =
        Math.abs(remaining) < 0.004
          ? target
          : unit.position + Math.sign(remaining) * increment;
      if (unit.position !== target) moving = true;
      draw(unit, Math.round(unit.position * 39));
    }
    previous = moving ? now : 0;
    if (moving) schedule();
  }
  function draw(unit, frame) {
    if (frame === unit.frame) return;
    const { canvas, line, ctx, image } = unit;
    if (frame > 0) {
      const w = canvas.width,
        h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(
        image,
        (frame % 5) * w,
        Math.floor(frame / 5) * h,
        w,
        h,
        0,
        0,
        w,
        h,
      );
    }
    const u = clamp01(frame / 33.345);
    line.style.setProperty("--puff", u * u * (3 - 2 * u));
    line.toggleAttribute("data-inflated", frame !== 0);
    unit.frame = frame;
  }
  function release(word) {
    const item = active.get(word);
    if (!item) return;
    item.image.onload = null;
    item.line.removeAttribute("data-inflated");
    item.line.style.removeProperty("--puff");
    active.delete(word);
  }
  function prepare(word) {
    if (!enabled() || active.has(word)) return;
    const [file, width, growth] = words[word.dataset.word];
    const title = word.closest("h1,h2,h3");
    const line = word.closest(".cloud-line");
    const canvas = word.querySelector("canvas"),
      ctx = canvas.getContext("2d");
    if (!ctx) return;
    line.style.setProperty("--word-width", width + "em");
    line.style.setProperty("--growth", growth + "em");
    const image = new Image();
    const unit = {
      image,
      title,
      line,
      canvas,
      ctx,
      hero: title.tagName === "H1",
      anchor:
        file === "card"
          ? 0.5
          : file === "sell" || file === "links"
            ? 0.25
            : 0.75,
      position: 0,
      frame: -1,
      loaded: false,
    };
    active.set(word, unit);
    image.onload = () => {
      canvas.width = image.naturalWidth / 5;
      canvas.height = image.naturalHeight / 8;
      unit.loaded = true;
      schedule();
    };
    image.decoding = "async";
    image.src = "/cinematic/motion/" + file + (compact.matches ? "-small" : "") + ".webp";
  }
  if (!("IntersectionObserver" in window)) return;
  const observer = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        const word = target.querySelector(".cloud-word");
        if (isIntersecting) prepare(word);
        else release(word);
      }
    },
    { rootMargin: "360px 0px" },
  );
  function reset() {
    observer.disconnect();
    cancelAnimationFrame(request);
    request = previous = 0;
    Array.from(active.keys()).forEach(release);
    if (enabled())
      document
        .querySelectorAll(".cloud-word")
        .forEach((word) => observer.observe(word.closest("h1,h2,h3")));
  }
  new MutationObserver(reset).observe(root, {
    attributes: true,
    attributeFilter: ["class"],
  });
  noMotion.addEventListener("change", reset);
  compact.addEventListener("change", reset);
  document.addEventListener("visibilitychange", schedule);
  addEventListener("scroll", schedule, { passive: true });
  addEventListener("resize", schedule);
  addEventListener("pageshow", schedule);
  document.fonts.ready.then(schedule);
  reset();
})();
