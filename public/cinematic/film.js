// Native touch momentum and a single eased wheel scroll for desktop.
(() => {
  const root = document.documentElement;
  const support = document.querySelector(".support"),
    help = document.querySelector("#support-panel");
  const portraits = matchMedia("(max-aspect-ratio:4/5)");
  const clips = Array.from(document.querySelectorAll(".movie"));
  const showing = new Set();
  const reduced = () => root.classList.contains("paused");
  const sources = new Map();
  let engine;
  function scrollMode() {
    if (reduced()) {
      if (engine) {
        engine.destroy();
        engine = undefined;
      }
      return;
    }
    if (!engine && window.Lenis) {
      engine = new Lenis({
        smoothWheel: true,
        syncTouch: false,
        lerp: 0.116,
        wheelMultiplier: 1,
        autoRaf: true,
        prevent: (node) => node.hasAttribute?.("data-lenis-prevent"),
      });
      engine.on("scroll", () => render());
    }
  }
  function toggleHelp(open) {
    help.hidden = !open;
    support.setAttribute("aria-expanded", open);
    support.setAttribute("aria-label", open ? "Close help" : "Open help");
    support.innerHTML = icon(open ? "x" : "chat");
  }
  support.addEventListener("click", () => toggleHelp(help.hidden));
  document.addEventListener("pointerdown", (e) => {
    if (!help.hidden && !help.contains(e.target) && !support.contains(e.target))
      toggleHelp(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !help.hidden) {
      toggleHelp(false);
      support.focus();
    }
  });
  document.addEventListener("click", (e) => {
    if (e.target.closest("#support-panel a")) toggleHelp(false);
    const a = e.target.closest('a[href^="#"]');
    if (
      !a ||
      e.ctrlKey ||
      e.metaKey ||
      e.altKey ||
      e.shiftKey ||
      e.defaultPrevented ||
      !engine ||
      a.target
    )
      return;
    const target = document.getElementById(a.getAttribute("href").slice(1));
    if (!target) return;
    e.preventDefault();
    if (location.hash !== a.hash) history.pushState(null, "", a.hash);
    // Keep the product name clear of the returning header on upward jumps.
    const offset =
      target.id === "top"
        ? 0
        : target.getBoundingClientRect().top < 0
          ? -94
          : -22;
    engine.scrollTo(target, {
      offset,
      duration: Math.min(
        1.42,
        0.56 + Math.abs(target.getBoundingClientRect().top) / 7000,
      ),
      easing: (t) => 1 - (1 - t) ** 3.6,
      onComplete: () => {
        if (!e.detail) {
          if (!target.hasAttribute("tabindex")) target.tabIndex = -1;
          target.focus({ preventScroll: true });
        }
      },
    });
  });
  function setClip(v) {
    const coast = v.id === "coast";
    const name = coast ? "coast" : portraits.matches ? "tall" : "wide";
    const type =
      !coast && v.canPlayType('video/webm; codecs="vp9"') && !v.dataset.fallback
        ? "webm"
        : "mp4";
    const src = "/cinematic/film/" + name + "." + type;
    if (sources.get(v) === src) return;
    const time = v.currentTime;
    sources.set(v, src);
    v.muted = v.defaultMuted = true;
    v.src = src;
    if (time > 0) v.currentTime = time;
  }
  function syncMovie(v) {
    if (
      !showing.has(v) ||
      document.hidden ||
      reduced() ||
      document.querySelector("dialog[open]")
    ) {
      if (!v.paused) v.pause();
      return;
    }
    setClip(v);
    if (!v.paused) return;
    v.play().catch((e) => {
      if (e.name === "NotAllowedError" && v.id === "reel") {
        // Low Power Mode can require a direct tap to start playback.
        if (!reduced()) document.querySelector(".pause").click();
      }
    });
  }
  const watcher = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) showing.add(target);
        else showing.delete(target);
        syncMovie(target);
      }
    },
    { rootMargin: "100px 0px" },
  );
  for (const v of clips) {
    v.addEventListener("error", () => {
      if (sources.get(v)?.endsWith(".webm")) {
        v.dataset.fallback = "mp4";
        syncMovie(v);
      } else v.classList.remove("ready");
    });
    v.addEventListener("playing", () => v.classList.add("ready"));
    watcher.observe(v);
  }
  const update = () => clips.forEach(syncMovie);
  const states = new MutationObserver(() => {
    scrollMode();
    if (engine) {
      if (document.querySelector("dialog[open]")) engine.stop();
      else if (engine.isStopped) engine.start();
    }
    update();
  });
  states.observe(document.querySelector("dialog"), {
    attributes: true,
    attributeFilter: ["open"],
  });
  // Listen only for changes to the motion preference. Lenis also updates the root class.
  let wasPaused = reduced();
  new MutationObserver(() => {
    if (wasPaused === reduced()) return;
    wasPaused = reduced();
    scrollMode();
    update();
  }).observe(root, { attributes: true, attributeFilter: ["class"] });
  portraits.addEventListener("change", update);
  document.addEventListener("visibilitychange", update);
  addEventListener("pageshow", update);
  scrollMode();
  // A small lift for the first view of large objects. Never hide the content before it loads.
  const lift = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        lift.unobserve(entry.target);
        if (!reduced() && entry.boundingClientRect.top > innerHeight * 0.45)
          entry.target.animate(
            [
              { translate: "0 34px", opacity: 0.6 },
              { translate: "0 0", opacity: 1 },
            ],
            {
              duration: 850,
              delay: Number(entry.target.dataset.delay || 0),
              easing: "cubic-bezier(.18,.8,.18,1)",
              fill: "backwards",
            },
          );
      }
    }
  });
  document
    .querySelectorAll(".files .folder, .stories>a,.creator")
    .forEach((el) => {
      el.dataset.delay =
        Array.from(el.parentNode.children).indexOf(el) *
        (innerWidth < 768 ? 0 : 62);
      lift.observe(el);
    });
  document
    .querySelectorAll(".edit-grid, .grid .tile, .pricing .plans")
    .forEach((el) => lift.observe(el));
})();
