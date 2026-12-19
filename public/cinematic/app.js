"use strict";
const $ = (s, parent = document) => parent.querySelector(s);
const $$ = (s, parent = document) => Array.from(parent.querySelectorAll(s));
const app = "https://kompi.app";
const iconPaths = {
  pause: "M9 5v14M15 5v14",
  play: "M7 4L20 12L7 20Z",
  external: "M5 19L19 5M5 5H19V19",
  copy: "M8 8H21V21H8ZM15 5V3H3V15H5",
  download: "M12 2V16M6 10L12 16L18 10M3 17V21H21V17",
  prev: "M4 12H20M11 5L4 12L11 19",

  right: "M4 12h16m-7-7 7 7-7 7",
  down: "m6 9 6 6 6-6",
  x: "M6 6l12 12M6 18 18 6",
  menu: "M6 9h12M6 15h12",
  plus: "M5 12h14M12 5v14",
  user: "M15.5 7a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0ZM4 20v-2c0-5 16-5 16 0v2Z",
  expand: "M20 10V4h-6M4 14v6h6M4 20l5-5M20 4l-5 5",
  link: "m9 15 6-6m-4-2 2-2a4.2 4.2 0 0 1 6 6l-2 2m-4 4-2 2a4.2 4.2 0 0 1-6-6l2-2",
  palette:
    "M20 13c3-1 1-10-8-10A9 9 0 1 0 12 21c4 0-2-7 4-7ZM7 12h.2m2-4h.2m5 0h.2",
  bell: "M18 10a6 6 0 1 0-12 0c0 5-3 7-3 7h18s-3-2-3-7M10 20q2 3 4 0",
  bank: "M2 9 12 3l10 6H2Zm4 3v5m6-5v5m6-5v5M3 20h18",
  card: "M4 5h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V7q0-2 2-2ZM2 10h20M6 15h3",
  repeat: "M17 2l4 4-4 4M3 11q0-5 5-5h13M7 22l-4-4 4-4m14-1q0 5-5 5H3",
  shield: "M12 2 3 6v5q0 7 9 11 9-4 9-11V6ZM8 12l3 3 5-6",
  cursor: "M4 3l5 18 3-8 8-3Z",
  check: "M5 12l5 5L20 6",
  signal: "M4 20v-4m5 4v-8m5 8V8m5 12V4",
  battery: "M2 7h17v10H2ZM22 11v2M5 10h11v4H5Z",
  phone: "M7 2h10q1 0 1 1v18q0 1-1 1H7q-1 0-1-1V3q0-1 1-1ZM11 19h2",
  tablet: "M4 4h16v16H4ZM11 17h2",
  screen: "M2 4h20v13H2ZM8 20h8m-4 0v-3",
  bag: "M4 7h16l1 14H3ZM8 9V6a4 4 0 0 1 8 0v3",
  cut: "M9 6a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM8 8l12 12M8 16 20 4",
  chat: "M13 4a8 8 0 0 0-8 12l-2 5 5-2a8 8 0 0 0 12-7M21 5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Z",
  help: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM9 9a3 3 0 1 1 5 2q-2 1-2 3m0 3h.1",
  mail: "M2 5h20v14H2ZM2 6l10 8 10-8",
  qr: "M3 3h7v7H3Zm11 0h7v7h-7ZM3 14h7v7H3Zm11 0h3v3h4m-7 4h3m4 0v-1",
  send: "M21 3 2 11l8 3 3 8ZM10 14 21 3",
  whatsapp:
    "M21 12a9 9 0 0 1-13 8l-5 1 1-5a9 9 0 1 1 17-4ZM8 8q1 7 8 8l1-2-2-1-1 1-4-4 1-1-1-2Z",
};
function svg(n) {
  return (
    '<svg viewBox="0 0 24 24" aria-hidden="true" fill="' +
    (n === "cursor" ? "black" : "none") +
    '" stroke="' +
    (n === "cursor" ? "white" : "currentColor") +
    '" stroke-width="' +
    (n === "signal" ? 3 : 1.8) +
    '" stroke-linecap="round" stroke-linejoin="round"><path d="' +
    iconPaths[n] +
    '"/></svg>'
  );
}
function icon(n) {
  return "<i>" + svg(n) + "</i>";
}
$$("[data-i]").forEach((el) => (el.innerHTML = svg(el.dataset.i)));
const signup = "https://app.kompi.app/signup";
const creators = [
  [
    "nico",
    "Nico Cruz",
    "Stylist",
    "Personal styling and vintage finds in London.",
    "My summer lookbook",
    "The styling guide",
    "£12",
    "muse",
    "look",
  ],
  [
    "theo",
    "Theo Bennett",
    "Portrait photographer",
    "Portraits and personal projects on 35mm film.",
    "Portrait series",
    "Shoot checklist",
    "Free",
    "maya",
    "muse",
  ],
  [
    "maya",
    "Maya Reed",
    "DJ & producer",
    "Late sets, studio sessions and new music.",
    "Tour diary",
    "My warm-up set",
    "£7",
    "party",
    "cover",
  ],
  [
    "jules",
    "Jules Carter",
    "Tennis coach",
    "Small groups and one-to-one tennis coaching.",
    "A day on court",
    "Private lesson",
    "£35",
    "serve",
    "jules",
  ],
];
const menus = {
  products: [
    [
      "Create",
      ["Kompi Cards", "Build your link in bio", "#cards", "pass"],
      ["Sell products", "Downloads and bookings", "#shop", "shop"],
      ["Analytics", "See what people click", "#analytics", "stats"],
    ],
    [
      "Share",
      ["QR codes", "Connect a poster to your page", "#qr", "qr"],
      ["Short links", "Name and track your links", "#links", "chain"],
      ["Free tools", "Explore the full toolkit", "/tools", "key"],
    ],
  ],
  explore: [
    [
      "Inspiration",
      ["Example Cards", "See Kompi in action", "#examples", "nico"],
      [
        "Creator Studio",
        "Tools for your next post",
        "/creator-studio",
        "scene",
      ],
      ["3D collection", "Spin the Kompi objects", "studio", "camera"],
    ],
    [
      "Made for",
      ["Creators", "Share and sell your work", "/customers/creators", "maya"],
      [
        "Small businesses",
        "Bookings and customer enquiries",
        "/customers/small-business",
        "theo",
      ],
      [
        "Events",
        "Share a link at your next event",
        "/customers/events",
        "vinyl",
      ],
    ],
  ],
  help: [
    [
      "Get help",
      ["Support", "Talk to the team", "/support"],
      ["Common questions", "Features, billing and setup", "#faq"],
      ["Log in", "Go to your Kompi dashboard", "https://app.kompi.app/signin"],
    ],
    [
      "Resources",
      ["Journal", "Read the latest guides", "#journal"],
      ["QR generator", "Download a static code", "qr"],
      ["UTM builder", "Tag your campaigns", "/tools/utm-builder"],
    ],
  ],
};
function linkTo(link, label, cls = "") {
  const isLink = /^(?:[#/]|https:)/.test(link);
  const attrs = isLink
    ? 'href="' + (link.startsWith("/") ? app : "") + link + '"'
    : 'data-open="' + link + '"';
  const tag = isLink ? "a" : "button";
  return (
    "<" + tag + " " + attrs + ' class="' + cls + '">' + label + "</" + tag + ">"
  );
}
const nav = $(".nav-options"),
  mobile = $(".mobile-nav"),
  trigger = $(".mobile-trigger"),
  head = $("header");
let openMenu = "",
  closeTimer,
  justHovered = "";
function preview(k, j) {
  const panel = $("#" + k + "-menu"),
    visual = $(".panel-visual", panel);
  if (!visual) return;
  const [title, subtitle, link, pic] = menus[k].flatMap((g) => g.slice(1))[j];
  $$(".panel-link", panel).forEach((el, i) =>
    el.classList.toggle("chosen", i === j),
  );
  const photo = ["theo", "nico", "maya", "jules", "friends", "red"].includes(
    pic,
  );
  visual.innerHTML =
    '<img class="' +
    (photo ? "photo" : "") +
    '" src="/cinematic/assets/' +
    pic +
    '.webp" alt=""><h3>' +
    title +
    "</h3><p>" +
    subtitle +
    ".</p>" +
    linkTo(link, "Explore " + icon("right"), "btn");
}
for (const k of Object.keys(menus)) {
  const groups = menus[k]
    .map(
      ([title, ...items]) =>
        '<div class="panel-group"><h3>' +
        title +
        "</h3>" +
        items
          .map(([t, s, l]) =>
            linkTo(l, t + "<small>" + s + "</small>", "panel-link"),
          )
          .join("") +
        "</div>",
    )
    .join("");
  $("#panels").insertAdjacentHTML(
    "beforeend",
    '<div class="panel" id="' +
      k +
      '-menu" hidden>' +
      groups +
      (k === "help" ? "" : '<div class="panel-visual"></div>') +
      "</div>",
  );
  if (k === "help")
    mobile.insertAdjacentHTML(
      "beforeend",
      linkTo("#pricing", "Pricing " + icon("right")),
    );
  mobile.insertAdjacentHTML(
    "beforeend",
    '<details name="mobile"><summary>' +
      (k === "explore" ? "Solutions" : k[0].toUpperCase() + k.slice(1)) +
      icon("down") +
      "</summary>" +
      groups +
      "</details>",
  );
  $$("#" + k + "-menu .panel-link").forEach((el, j) =>
    ["pointerenter", "focus"].forEach((event) =>
      el.addEventListener(event, () => preview(k, j)),
    ),
  );
}
mobile.insertAdjacentHTML(
  "beforeend",
  '<div class="mob-actions">' +
    linkTo("https://app.kompi.app/signin", "Log in", "login") +
    linkTo(
      "https://app.kompi.app/signup",
      "<span>Sign up free</span>" + icon("right"),
      "pair",
    ) +
    "</div>",
);
function setMenu(k = "") {
  clearTimeout(closeTimer);
  openMenu = k;
  nav.classList.toggle("active", !!k);
  $$("[data-menu]").forEach((el) => {
    const show = el.dataset.menu === k;
    el.setAttribute("aria-expanded", show);
    $("#" + el.dataset.menu + "-menu").hidden = !show;
  });
  if (k) preview(k, 0);
}
function setMobile(show = false) {
  trigger.setAttribute("aria-expanded", show);
  mobile.hidden = !show;
  $("i", trigger).innerHTML = svg(show ? "x" : "menu");
  if (!show) $$("details", mobile).forEach((el) => (el.open = false));
}
function closeNav() {
  setMenu();
  setMobile();
}
trigger.onclick = () => setMobile(mobile.hidden);
$$("[data-menu]").forEach((btn) => {
  const key = btn.dataset.menu;
  btn.onpointerenter = (e) => {
    if (e.pointerType === "mouse") {
      justHovered = key;
      setMenu(key);
    }
  };
  btn.onclick = (e) => {
    const wasHover = justHovered === key && e.detail > 0;
    justHovered = "";
    setMenu(openMenu === key && !wasHover ? "" : key);
  };
  btn.onkeydown = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setMenu(key);
      $("#" + key + "-menu .panel-link").focus();
    }
  };
});
nav.onpointerleave = () => {
  justHovered = "";
  closeTimer = setTimeout(() => setMenu(), 150);
};
nav.onpointerenter = () => clearTimeout(closeTimer);
$$(".nav-options>a").forEach((a) => (a.onpointerenter = () => setMenu()));
document.addEventListener("pointerdown", (e) => {
  if (!head.contains(e.target)) closeNav();
});
head.addEventListener("focusout", (e) => {
  if (!head.contains(e.relatedTarget) && e.relatedTarget) closeNav();
});
head.addEventListener("click", (e) => {
  if (e.target.closest("a,[data-open]")) closeNav();
});
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  if (!mobile.hidden) trigger.focus();
  if (openMenu) $('[data-menu="' + openMenu + '"]').focus();
  closeNav();
});
// Keep the centre film running as the two columns appear beside it.
const strips = [
  [
    ["theo", "photo"],
    ["camera", "lime"],
    ["serve", "photo"],
    ["vinyl", "mist"],
    ["friends", "photo"],
  ],
  [
    ["shop", "mist"],
    ["nico", "photo"],
    ["chain", "lime"],
    ["maya", "photo"],
    ["pass", "mist"],
  ],
];
for (const [i, strip] of strips.entries()) {
  const group = strip
    .map(
      ([name, mode]) =>
        '<div class="shot ' +
        mode +
        '"><img alt="" loading="lazy" src="/cinematic/assets/' +
        name +
        '.webp"></div>',
    )
    .join("");
  $$(".strip>div")[i].innerHTML = group + group;
}
const mq = matchMedia("(prefers-reduced-motion:reduce)"),
  pin = $(".pinned"),
  opening = $(".opening"),
  controls = $(".hero-base"),
  pauseButton = $(".pause");
const models = [
  "camera",
  "vinyl",
  "scene",
  "mic",
  "key",
  "chain",
  "pass",
  "shop",
  "qr",
  "stats",
];
let paused = mq.matches,
  scheduled = false,
  travel = 0,
  previous = 0;
const visible = new Set(),
  allClips = [];
function useFallback(v) {
  if (v.dataset.failed) return;
  v.pause();
  v.dataset.failed = "yes";
  v.parentElement.classList.remove("playing");
  sync(v);
}
function sync(v) {
  const stopped =
    !visible.has(v) ||
    paused ||
    document.hidden ||
    document.querySelector("dialog[open]");
  if (v.dataset.failed) {
    const img = v.parentElement.querySelector("img"),
      src =
        "/cinematic/assets/" +
        v.parentElement.dataset.model +
        (stopped ? "" : "-loop") +
        ".webp";
    if (img.getAttribute("src") !== src) img.src = src;
    return;
  }
  if (stopped) {
    v.pause();
    return;
  }
  if (!v.canPlayType('video/webm; codecs="vp9"')) {
    useFallback(v);
    return;
  }
  if (!v.hasAttribute("src"))
    v.src = "/cinematic/assets/" + v.parentElement.dataset.model + ".webm";
  v.muted = true;
  if (v.paused)
    v.play().catch((error) => {
      if (error.name !== "AbortError") useFallback(v);
    });
}
const observer = new IntersectionObserver(
  (entries) =>
    entries.forEach(({ target, isIntersecting }) => {
      if (isIntersecting) visible.add(target);
      else visible.delete(target);
      sync(target);
    }),
  { rootMargin: "100px" },
);
$$("[data-model]").forEach((el) => {
  el.setAttribute("aria-hidden", "true");
  el.innerHTML =
    '<img alt="" src="/cinematic/assets/' +
    el.dataset.model +
    '.webp"><video playsinline loop muted preload="none"></video>';
  const v = $("video", el);
  v.addEventListener(
    "playing",
    () => {
      try {
        const c = document.createElement("canvas").getContext("2d");
        c.drawImage(v, 0, 0, 1, 1, 0, 0, 1, 1);
        if (c.getImageData(0, 0, 1, 1).data[3] > 32)
          throw Error("Video alpha unsupported");
        el.classList.add("playing");
      } catch {
        useFallback(v);
      }
    },
    { once: true },
  );
  v.addEventListener("error", () => useFallback(v));
  allClips.push(v);
  observer.observe(v);
});
const clamp = (n) => Math.max(0, Math.min(1, n));
let lastFrameKey = "";
function render(force = false) {
  scheduled = false;
  const y = Math.max(0, scrollY);
  const h = pin.clientHeight,
    w = pin.clientWidth,
    span = Math.max(1, opening.offsetHeight - h);
  const t = paused ? 0 : clamp(y / span);
  const key = [w, h, span, y, paused].join(":");
  if (!force && key === lastFrameKey) return;
  lastFrameKey = key;
  const paper =
    $("#overview").getBoundingClientRect().top < 52 &&
    $(".outro").getBoundingClientRect().top > 52;
  if (y < span + h + 100 || previous < span + h + 100) {
    const mobileLayout = w < 768 || w / h <= 0.84;
    const r = mobileLayout ? w * 0.86 : Math.min(w * 0.44, h * 0.84);
    const s = Math.min(
      h * 0.68,
      mobileLayout ? Math.min(h * 0.52, w * 1.02) : r / 1.32,
    );
    const progress = clamp((t - 0.025) / 0.91),
      p = progress * progress * (3 - 2 * progress);
    const horizontal = ((w - r) * p) / 2,
      vertical = ((h - s) * p) / 2;
    const scale = Math.max(1 - (2 * horizontal) / w, 1 - (2 * vertical) / h);
    const values = {
      "--frame-width": r + "px",
      "--frame-height": s + "px",
      "--pad-x": horizontal.toFixed(2) + "px",
      "--pad-y": vertical.toFixed(2) + "px",
      "--curve": ((mobileLayout ? 24 : 47) * p).toFixed(1) + "px",
      "--film-size": scale.toFixed(5),
      "--words": 1 - clamp((t - 0.22) / 0.335),
      "--base": 1 - clamp((t - 0.03) / 0.31),
      "--shade": 0.3 + 0.25 * p,
      "--headline": 1 - p * 0.37,
      "--statement": clamp((t - 0.52) / 0.26),
      "--statement-size": 1.18 - 0.18 * p,
    };
    for (const [key, value] of Object.entries(values))
      pin.style.setProperty(key, value);
    pin.classList.toggle("between-scenes", t > 0.01 && y < span + h);
    if (controls.inert !== t > 0.32)
      controls.inert = pauseButton.inert = t > 0.32;
  }
  const dy = y - previous;
  previous = y;
  if (travel * dy < 0) travel = 0;
  travel += dy;
  head.classList.toggle("paper", paper);
  head.classList.toggle("past", y > 120);
  if (!openMenu && mobile.hidden) {
    if (y < 125 || travel < -16) head.classList.remove("away");
    if ((y > 145 && travel > 30) || (t > 0.25 && y < span))
      head.classList.add("away");
  }
}
function schedule() {
  if (!scheduled) {
    scheduled = true;
    requestAnimationFrame(() => render());
  }
}
function motion() {
  document.documentElement.classList.toggle("paused", paused);
  const txt = paused ? "Play motion" : "Pause motion";
  $("#motion").textContent = txt;
  $(".pause").setAttribute("aria-label", txt);
  $(".pause").title = txt;
  $(".pause").innerHTML = svg(paused ? "play" : "pause");
  allClips.forEach(sync);
  schedule();
}
$(".pause").onclick = $("#motion").onclick = () => {
  paused = !paused;
  motion();
};
mq.addEventListener("change", () => {
  paused = mq.matches;
  motion();
});
document.addEventListener("visibilitychange", () => allClips.forEach(sync));
let lastW = innerWidth;
addEventListener("resize", () => {
  if (lastW !== innerWidth) {
    lastW = innerWidth;
    closeNav();
  }
  schedule();
});
addEventListener("scroll", schedule, { passive: true });
addEventListener("pageshow", schedule);
motion();

// Card editor uses only local state. Links to the real examples stay intact.
const input = $("#name"),
  handle = $("[name=handle]"),
  product = $("#product"),
  palette = [
    ["Cobalt", "#0752c1", "#fff"],
    ["Sky", "#86c3ff", "#12132d"],
    ["Red", "#f23729", "#fff"],
    ["Midnight", "#1d1643", "#fff"],
    ["White", "#fff", "#0d101c"],
  ];
const styleMenu = $("#theme-choice");
let person = 0,
  theme = 0;
function selected(container, selector, index) {
  $$(selector, container).forEach((b, j) =>
    b.setAttribute("aria-pressed", j === index),
  );
}
$("#faces").innerHTML = creators
  .map(
    ([id, n]) =>
      '<button title="' +
      n +
      '" aria-label="' +
      n +
      '"><img src="/cinematic/assets/' +
      id +
      '.webp" alt=""></button>',
  )
  .join("");
$("#colours").innerHTML = palette
  .map(
    ([n, b]) =>
      '<button title="' +
      n +
      '" aria-label="' +
      n +
      '" style="background:' +
      b +
      '"></button>',
  )
  .join("");
function card() {
  const [id, name, job, bio, link, title, price, img, art] = creators[person];
  const [, bg, fg] = palette[theme],
    url = app + "/demo/cards/" + id;
  const ex = $("#example");
  ex.dataset.theme = styleMenu.value;
  ex.style.setProperty("--card", bg);
  ex.style.setProperty("--type", fg);
  ex.innerHTML =
    '<div class="card-top"><b>K.</b><span class="card-address"></span></div><img class="avatar" alt="" src="/cinematic/assets/' +
    id +
    '.webp"><h3></h3><p>' +
    bio +
    '</p><a class="row" href="' +
    url +
    '#work"><img src="/cinematic/assets/' +
    img +
    '.webp" alt="">' +
    link +
    icon("external") +
    '</a><a class="row item-buy" href="' +
    url +
    '"><img src="/cinematic/assets/' +
    art +
    '.webp" alt="">' +
    title +
    "<b>" +
    price +
    '</b></a><a class="visit" href="' +
    url +
    '">Open example Card ' +
    icon("right") +
    "</a>";
  updateName();
  $(".item-buy").hidden = product.getAttribute("aria-pressed") === "false";
  selected($("#faces"), "button", person);
  selected($("#colours"), "button", styleMenu.value === "classic" ? theme : -1);
}
function updateName() {
  const h = handle.value.trim().replace(/^@/, "");
  $("#example h3").textContent = input.value.trim() || creators[person][1];
  $(".card-address").textContent = "kompi.app/" + (h || creators[person][0]);
  $("#make").href = signup + (h ? "?handle=" + encodeURIComponent(h) : "");
}
$$("#faces button").forEach(
  (b, j) =>
    (b.onclick = () => {
      person = j;
      input.value = creators[person][1];
      theme = [0, 4, 3, 1][j];
      styleMenu.value = "classic";
      card();
    }),
);
$$("#colours button").forEach(
  (b, j) =>
    (b.onclick = () => {
      theme = j;
      styleMenu.value = "classic";
      card();
    }),
);
product.onclick = () => {
  product.setAttribute(
    "aria-pressed",
    product.getAttribute("aria-pressed") !== "true",
  );
  card();
};
input.oninput = updateName;
handle.oninput = () => {
  input.value = handle.value.trim().replace(/^@/, "") || creators[person][1];
  updateName();
};
$$(".claim").forEach(
  (form) =>
    (form.onsubmit = () => {
      form.elements.handle.value = form.elements.handle.value
        .trim()
        .replace(/^@/, "");
    }),
);
styleMenu.onchange = card;
const stickerToggle = $("#stickers"),
  slider = $("#resize-sticker"),
  stickerButtons = $$(".sticker");
let stickers,
  choice = 0;
function drawStickers() {
  stickerButtons.forEach((b, i) => {
    const { x, y, w } = stickers[i];
    b.style.left = x + "%";
    b.style.top = y + "%";
    b.style.width = w + "%";
    b.setAttribute("aria-pressed", choice === i);
  });
  slider.value = stickers[choice].w;
}
function showStickers(enabled) {
  stickerToggle.setAttribute("aria-pressed", enabled);
  $("#stick-set").hidden = $("#size-bar").hidden = !enabled;
}
function resetStickers() {
  choice = 0;
  stickers = [
    { x: 9, y: 21, w: 26 },
    { x: 92, y: 55, w: 25 },
  ];
  showStickers(true);
  drawStickers();
}
stickerToggle.onclick = () =>
  showStickers(stickerToggle.getAttribute("aria-pressed") !== "true");
slider.oninput = () => {
  stickers[choice].w = Number(slider.value);
  drawStickers();
};
stickerButtons.forEach((b, i) => {
  let drag = null;
  const move = (x, y) => {
    stickers[i].x = Math.min(96, Math.max(4, x));
    stickers[i].y = Math.min(94, Math.max(6, y));
    drawStickers();
  };
  b.onfocus = () => {
    choice = i;
    drawStickers();
  };
  b.onpointerdown = (e) => {
    if (e.button !== 0) return;
    choice = i;
    drawStickers();
    b.setPointerCapture(e.pointerId);
    const bounds = $("#stick-set").getBoundingClientRect();
    drag = {
      baseX: stickers[i].x,
      baseY: stickers[i].y,
      x: e.clientX,
      y: e.clientY,
      w: bounds.width,
      h: bounds.height,
    };
  };
  b.onpointermove = (e) => {
    if (!drag) return;
    move(
      drag.baseX + (100 * (e.clientX - drag.x)) / drag.w,
      drag.baseY + (100 * (e.clientY - drag.y)) / drag.h,
    );
  };
  b.onpointerup =
    b.onlostpointercapture =
    b.onpointercancel =
      () => {
        drag = null;
      };
  b.onkeydown = (e) => {
    if (
      ![
        "ArrowLeft",
        "ArrowRight",
        "ArrowUp",
        "ArrowDown",
        "+",
        "-",
        "=",
      ].includes(e.key)
    )
      return;
    e.preventDefault();
    const { x, y, w } = stickers[i];
    if (e.key.length === 1)
      stickers[i].w = Math.min(42, Math.max(14, w + (e.key === "-" ? -2 : 2)));
    move(
      x + (e.key === "ArrowLeft" ? -3 : e.key === "ArrowRight" ? 3 : 0),
      y + (e.key === "ArrowUp" ? -3 : e.key === "ArrowDown" ? 3 : 0),
    );
  };
});
resetStickers();
$("#reset").onclick = () => {
  person = theme = 0;
  styleMenu.value = "classic";

  resetStickers();
  input.value = creators[0][1];
  handle.value = "";
  product.setAttribute("aria-pressed", "true");
  card();
};
card();
$("#deck").innerHTML = creators
  .map(
    ([id, n, role, bio, link, title, price]) =>
      '<a class="creator" href="' +
      app +
      "/demo/cards/" +
      id +
      '"><div class="portrait"><img loading="lazy" src="/cinematic/assets/' +
      id +
      '.webp" alt=""><span>' +
      title +
      "<b>" +
      price +
      '</b></span></div><div class="between"><div><h3>' +
      n +
      "</h3><p>" +
      role +
      "</p></div>" +
      icon("external") +
      "</div></a>",
  )
  .join("");
const offers = [
  ["Download", "The styling guide", "£12", "red", "PDF guide", "nico"],
  ["Booking", "Private lesson", "£35", "jules", "30 minutes", "jules"],
  ["Paid link", "My warm-up set", "£7", "cover", "Exclusive mix", "maya"],
  ["Free download", "Shoot checklist", "Free", "theo", "Email signup", "theo"],
  ["Tip jar", "Support my music", "From £3", "maya", "Tip jar", "maya"],
];
$("#offers").innerHTML = offers
  .map((o) => "<button>" + o[0] + "</button>")
  .join("");
const details = [
  "Sell a digital guide. Your buyer gets the file as soon as payment goes through.",
  "Let clients book and pay for a one-to-one session directly from your Card.",
  "Charge once for access to a private link, such as an exclusive mix or video.",
  "Give away a useful file in exchange for an email address and grow your subscriber list.",
  "Let supporters choose how much to send, even when you have no product for sale.",
];
function showOffer(n) {
  $("#offer-detail").textContent = details[n];
  const [, title, price, pic, sub, person] = offers[n];
  selected($("#offers"), "button", n);
  $("#offer").innerHTML =
    '<a href="' +
    app +
    "/demo/cards/" +
    person +
    '"><img alt="" src="/cinematic/assets/' +
    pic +
    '.webp"><div><b>' +
    title +
    "</b><small>" +
    sub +
    "</small></div><strong>" +
    price +
    "</strong>" +
    icon("external") +
    "</a>";
}
$$("#offers button").forEach((btn, j) => (btn.onclick = () => showOffer(j)));
showOffer(0);
const sample = { 7: [672, 79, 32], 30: [2481, 323, 144], 90: [7991, 886, 446] };
let breakdown = 0;
const segments = [
  [["Instagram", "Direct", "YouTube"], 0.54, 0.29],
  [["Mobile", "Desktop", "Tablet"], 0.69, 0.24],
  [["Summer launch", "Shop newsletter", "Poster QR"], 0.48, 0.32],
  [["United Kingdom", "United States", "Other countries"], 0.44, 0.35],
];
$$("#slices button").forEach(
  (b, i) =>
    (b.onclick = () => {
      breakdown = i;
      chart();
    }),
);
let range = 30,
  metric = 0;
const metrics = ["clicks", "subscribers", "messages"],
  format = (v) => v.toLocaleString("en-GB");
function chart() {
  const totals = sample[range],
    total = totals[metric];
  selected($(".totals"), "button", metric);
  $$("#times button").forEach((b) =>
    b.setAttribute("aria-pressed", Number(b.dataset.time) === range),
  );
  $$(".totals b").forEach((b, j) => (b.textContent = format(totals[j])));
  const nn = range === 90 ? 15 : range;
  const seed = metric * 19 + range;
  const raw = Array.from(
    { length: nn },
    (_, j) =>
      0.15 +
      (Math.sin((j + seed) * 3.12 + Math.cos(4.7 * j)) * 0.35 + 0.48) *
        (j / nn + 0.45),
  );
  let acc = 0,
    prev = 0;
  const sum = raw.reduce((x, y) => x + y, 0);
  const bars = raw.map((a) => {
    acc += a;
    const f = Math.round((acc * total) / sum),
      val = f - prev;
    prev = f;
    return val;
  });
  const max = Math.max(...bars);
  const label = (j) =>
    (range === 90
      ? "Days " + (j * 6 + 1) + "–" + (j + 1) * 6
      : "Day " + (j + 1)) +
    " · " +
    bars[j] +
    " " +
    metrics[metric];
  $("#graph").innerHTML = bars
    .map(
      (n, j) =>
        '<button aria-label="' +
        label(j) +
        '" style="--h:' +
        Math.max(3, (n * 100) / max) +
        '%"></button>',
    )
    .join("");
  $("#dates").innerHTML =
    "<span>Last " + range + " days</span><span>" + label(nn - 1) + "</span>";
  $$("#graph button").forEach(
    (b, j) =>
      (b.onclick =
        b.onfocus =
        b.onpointerenter =
          () => {
            $("#dates span:last-child").textContent = label(j);
            selected($("#graph"), "button", j);
          }),
  );
  const [labels, first, second] = segments[breakdown];
  selected($("#slices"), "button", breakdown);
  const ratios = [
    first - metric * 0.07 + (range - 30) / 1100,
    second + metric * 0.022,
  ];
  const v = ratios.map((k) => Math.round(total * k));
  v.push(total - v[0] - v[1]);
  $("#sources").innerHTML = labels
    .map(
      (n, i) =>
        '<div class="between"><span>' +
        n +
        "</span><span>" +
        format(v[i]) +
        " " +
        metrics[metric] +
        "</span></div>",
    )
    .join("");
}
$$("#times button").forEach(
  (b) =>
    (b.onclick = () => {
      range = Number(b.dataset.time);
      chart();
    }),
);
$$(".totals button").forEach(
  (b, j) =>
    (b.onclick = () => {
      metric = j;
      chart();
    }),
);
chart();
const planData = [
  ["Free", "0", 1, 5, 20],
  ["Starter", "9.99", 3, 25, 250],
  ["Pro", "19.99", 10, 100, 1000],
  ["Business", "39.99", 50, 1000, 10000],
];
$(".plans").innerHTML = planData
  .map(
    ([name, cost, cards, qr, links], idx) =>
      '<article class="plan"><h3>' +
      name +
      '</h3><div class="price">£' +
      cost +
      "<span> / mo</span></div><ul>" +
      [
        cards + " Kompi Card" + (cards > 1 ? "s" : ""),
        format(qr) + " saved QR codes",
        format(links) + " short links",
        (idx ? 0 : 5) + "% Kompi sales fee",
      ]
        .map((label) => "<li>" + icon("check") + label + "</li>")
        .join("") +
      '</ul><a class="btn" href="' +
      signup +
      (idx ? "?callbackUrl=%2Fdashboard%2Fsettings%2Fbilling" : "") +
      '">' +
      (idx ? "Choose " + name : "Start free") +
      icon("right") +
      "</a></article>",
  )
  .join("");
const faq = [
  [
    "What can I make with Kompi?",
    "Build a Card, run a digital shop, create QR codes and shorten links. Manage all of them and compare their performance in one dashboard.",
  ],
  [
    "What is a Kompi Card?",
    "It’s a page for your bio where visitors can see your work, buy a product or send you a message. Share your Card on social profiles, in messages or through a QR code.",
  ],
  [
    "Can I use Kompi for free?",
    "Yes. You get one Card, five saved QR codes and 20 short links. You can also make a static QR code here without signing up.",
  ],
  [
    "What can I sell on my Card?",
    "Offer digital downloads, sell access to a private link, take bookings or accept tips. You can also give away a file to people who sign up with their email.",
  ],
  [
    "How do I get paid?",
    "Connect Stripe to your account. Kompi charges 5% on sales on the Free plan and 0% on paid plans. Stripe charges its own payment processing fees.",
  ],
  [
    "Can I change a QR code after printing?",
    "A saved dynamic QR code lets you update its destination. The free static code you can download here always opens the original URL.",
  ],
  [
    "What can I track?",
    "Compare Card views, link clicks, messages and subscribers over time. Review traffic by campaign, device, country and source. Visits to a dynamic QR destination can include repeat visits and clicks on its shared link, as well as scans.",
  ],
  [
    "How do I shorten a link?",
    "Paste a URL into the short-link builder and choose an available code. Create a separate link for each channel to see which one sends the most visitors.",
  ],
  [
    "How do I cancel a plan?",
    "Manage renewal from the billing portal in Settings. Your plan stays active until the end of the paid period, then your workspace returns to Free.",
  ],
];
$("#answers").innerHTML = faq
  .map(
    ([q, a]) =>
      '<details name="faq"><summary>' +
      q +
      icon("plus") +
      "</summary><p>" +
      a +
      "</p></details>",
  )
  .join("");

const dialog = $("#detail"),
  body = $("#modal-inner");
let clean = () => {},
  lastTrigger;
$(".dismiss").onclick = () => dialog.close();
dialog.addEventListener("click", (e) => {
  const r = dialog.getBoundingClientRect();
  if (
    e.target === dialog &&
    (e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom)
  )
    dialog.close();
});
dialog.addEventListener("close", () => {
  if (dialog.open) return;
  clean();
  clean = () => {};
  body.replaceChildren();
  allClips.forEach(sync);
  if (lastTrigger?.getClientRects().length)
    lastTrigger.focus({ preventScroll: true });
});
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-open]");
  if (!b) return;
  const key = b.dataset.open;
  lastTrigger = b.closest(".panel")
    ? $('[data-menu="' + b.closest(".panel").id.split("-")[0] + '"]')
    : b.closest(".mobile-nav")
      ? trigger
      : b;
  closeNav();
  dialog.className = key;
  if (key === "studio") gallery();
  else if (key === "qr") generator();
  else builder();
  if (key === "qr" || key === "links") {
    const field = $(key === "qr" ? "#destination" : "#long");
    const value = $("#" + key + "-url").value.trim();
    if (value) {
      field.value = value;
      field.dispatchEvent(new Event("input"));
    }
  }
  dialog.showModal();
  allClips.forEach(sync);
  dialog.scrollTop = 0;
});
function urlFor(s) {
  const url = new URL(s.trim());
  if (!["http:", "https:"].includes(url.protocol) || !url.hostname)
    throw Error("Invalid web address");
  return url;
}
function generator() {
  body.innerHTML =
    '<h2 id="modal-title">Make a QR code</h2><p>Paste a web address to download a static QR code.</p><div class="field"><label for="destination">Destination URL</label><input type="url" id="destination" maxlength="900" value="https://kompi.app" spellcheck="false"></div><div id="code" aria-live="polite"></div><div class="actions"><button id="download" class="btn">Download SVG ' +
    icon("download") +
    '</button><a class="minor" href="' +
    app +
    '/qr-code-generator">Full generator</a></div><small>Static codes have a fixed destination and no tracking.</small>';
  const dest = $("#destination"),
    display = $("#code"),
    down = $("#download");
  let xml = "";
  function generate() {
    try {
      const url = urlFor(dest.value);
      let mod = QRCode.create(url.href, { errorCorrectionLevel: "M" }).modules;
      let size = mod.size,
        path = "";
      for (let r = 0; r < size; r++)
        for (let c = 0; c < size; c++)
          if (mod.get(r, c)) path += "M" + (c + 4) + " " + (r + 4) + "h1v1h-1Z";
      xml =
        '<svg xmlns="http://www.w3.org/2000/svg" width="' +
        (size + 8) * 24 +
        '" height="' +
        (size + 8) * 24 +
        '" role="img" aria-label="QR code" viewBox="0 0 ' +
        (size + 8) +
        " " +
        (size + 8) +
        '" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="white"/><path d="' +
        path +
        '"/></svg>';
      display.innerHTML = xml;
      down.disabled = false;
    } catch {
      down.disabled = true;
      display.textContent =
        "Enter a full web address starting with https:// or http://.";
    }
  }
  dest.oninput = generate;
  generate();
  down.onclick = () => {
    const href = URL.createObjectURL(
        new Blob([xml], { type: "image/svg+xml" }),
      ),
      a = document.createElement("a");
    a.href = href;
    a.download = "Kompi-QR.svg";
    a.click();
    setTimeout(() => URL.revokeObjectURL(href), 5000);
  };
}
function builder() {
  body.innerHTML =
    '<h2 id="modal-title">Try a short link</h2><p>Preview your short link and copy a campaign URL for each channel.</p><div class="field"><label for="long">Destination URL</label><input type="url" id="long" value="https://example.com/store" maxlength="1500"><label for="custom">Custom code</label><input type="text" id="custom" maxlength="36" value="store" autocomplete="off"><div class="choices" id="channel"><button>Instagram</button><button>YouTube</button><button>Newsletter</button><button>Flyer</button></div><div class="output"><strong></strong><span></span></div></div><div class="actions"><button class="btn" id="copy">Copy tagged URL</button><a class="minor" href="' +
    signup +
    '?callbackUrl=%2Flinks%2Fnew">Create short link</a></div><small id="status" aria-live="polite">Sign up to check availability and publish this link.</small>';
  const dest = $("#long"),
    alias = $("#custom"),
    copy = $("#copy"),
    status = $("#status");
  let channel = 0,
    data = "";
  function update() {
    selected($("#channel"), "button", channel);
    const source = $$("#channel button")[channel].textContent.toLowerCase();
    copy.textContent = "Copy tagged URL";
    status.textContent =
      "Preview only. Sign up to check availability and publish.";
    try {
      const u = urlFor(dest.value);
      u.searchParams.set("utm_source", source);
      if (!/^[a-z0-9_-]+$/i.test(alias.value.trim())) throw Error("code");
      data = u.toString();
      $(".output strong").textContent = "kompi.app/r/" + alias.value.trim();
      $(".output span").textContent = data;
      copy.disabled = false;
    } catch (e) {
      copy.disabled = true;
      $(".output strong").textContent = "";
      $(".output span").textContent =
        e.message === "code"
          ? "Use letters, numbers, hyphens or underscores."
          : "Enter a full web address starting with https:// or http://.";
    }
  }
  $$("#channel button").forEach(
    (b, i) =>
      (b.onclick = () => {
        channel = i;
        update();
      }),
  );
  alias.oninput = dest.oninput = update;
  update();
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(data);
      copy.textContent = "Copied";
    } catch {
      const range = document.createRange();
      range.selectNodeContents($(".output span"));
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
      status.textContent =
        "Your tagged URL is selected. Copy it from the preview.";
    }
  };
}
// Load a single Three.js scene only on an explicit visit to the collection.
let viewer;
async function gallery() {
  body.innerHTML =
    '<div class="kicker">Kompi in 3D</div><h2 id="modal-title">Creator collection</h2><div class="turntable"><img src="/cinematic/assets/camera.webp" alt=""><canvas aria-label="Rotate the selected model by dragging"></canvas><button class="prev" aria-label="Previous model">' +
    icon("prev") +
    '</button><button class="next" aria-label="Next model">' +
    icon("right") +
    '</button></div><div class="between"><div id="label" aria-live="polite">K-35 Camera</div><div class="swatches"><button style="background:#1848fa" aria-label="Cobalt"></button><button style="background:#f23729" aria-label="Red"></button><button style="background:#ff93d6" aria-label="Candy"></button></div></div><small id="hint">Loading the models…</small>';
  const zone = $(".turntable"),
    still = $("img", zone),
    hint = $("#hint"),
    label = $("#label");
  let canvas = $("canvas", zone),
    idx = 0,
    finish = 0,
    active = true,
    drag = null,
    frame,
    scene,
    names = [
      "K-35 Camera",
      "Record drop",
      "On set",
      "Live mic",
      "Kompi K",
      "Short links",
      "Creator card",
      "Shop drop",
      "QR tag",
      "Analytics",
    ],
    phase = 0,
    last = 0;
  function rotate(delta) {
    idx = (idx + delta + models.length) % models.length;
    label.textContent = names[idx];
    still.src = "/cinematic/assets/" + models[idx] + ".webp";
    selected($(".swatches"), "button", finish);
    if (scene) {
      scene.change(idx, finish);
      scene.s.rotation.set(0, 0, 0);
      scene.cam.position.z = 10.8;
      phase = [0.01, 0.46, 0.43, 0.056, 0.39, 0.003, 0.016, 0.37, 0.51, 0.5][
        idx
      ];
      scene.draw(phase);
    }
  }
  function draw(now) {
    if (!active) return;
    if (!paused && !drag && !document.hidden) {
      phase = (phase + Math.min(60, now - last) / 4000) % 1;
      scene.draw(phase);
    }
    last = now;
    frame = requestAnimationFrame(draw);
  }
  function keys(e) {
    if (e.key === "ArrowRight") rotate(1);
    if (e.key === "ArrowLeft") rotate(-1);
  }
  $(".next").onclick = () => rotate(1);
  $(".prev").onclick = () => rotate(-1);
  $$(".swatches button").forEach(
    (b, i) =>
      (b.onclick = () => {
        finish = i;
        rotate(0);
      }),
  );
  addEventListener("keydown", keys);
  clean = () => {
    active = false;
    cancelAnimationFrame(frame);
    removeEventListener("keydown", keys);
    canvas.onpointerdown =
      canvas.onpointermove =
      canvas.onlostpointercapture =
        null;
  };
  rotate(0);
  try {
    const mod = await import("/cinematic/assets/collection.js");
    if (!active) return;
    if (!viewer)
      viewer = {
        canvas,
        scene: mod.start(
          canvas,
          Math.min(850, Math.max(440, Math.floor(innerWidth * 1.25))),
        ),
      };
    else {
      canvas.replaceWith(viewer.canvas);
      canvas = viewer.canvas;
    }
    scene = viewer.scene;
    names = mod.names;
    rotate(0);
    still.hidden = true;
    hint.textContent = "Drag to rotate. Use the arrows to switch objects.";
    canvas.onpointerdown = (e) => {
      drag = [e.clientX, e.clientY];
      canvas.setPointerCapture(e.pointerId);
    };
    canvas.onpointermove = (e) => {
      if (!drag) return;
      scene.s.rotation.y += (e.clientX - drag[0]) * 0.011;
      scene.s.rotation.x = Math.max(
        -1.3,
        Math.min(1.3, scene.s.rotation.x + (e.clientY - drag[1]) * 0.011),
      );
      drag = [e.clientX, e.clientY];
      scene.draw(phase);
    };
    canvas.onlostpointercapture = () => (drag = null);
    frame = requestAnimationFrame(draw);
  } catch {
    if (active) {
      scene = null;
      canvas.hidden = true;
      still.hidden = false;
      $(".swatches").hidden = true;
      hint.textContent =
        "Use the arrows to browse the stills. Live rotation needs WebGL 2.";
    }
  }
}

// The sharable 3D view can be opened without scrolling to the footer.
function openCollection() {
  if (location.hash !== "#collection" || dialog.open) return;
  $("#showroom").click();
  lastTrigger = $(".header .brand");
}
addEventListener("hashchange", openCollection);
dialog.addEventListener("close", () => {
  if (location.hash === "#collection")
    history.replaceState(null, "", location.pathname + location.search);
});
openCollection();

$$(".launch input").forEach(
  (field) =>
    (field.onkeydown = (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        field.closest(".launch").querySelector("button").click();
      }
    }),
);
