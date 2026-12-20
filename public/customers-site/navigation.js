"use strict";
const $ = (s, parent = document) => parent.querySelector(s);
const $$ = (s, parent = document) => Array.from(parent.querySelectorAll(s));
const app = "https://kompi.app";
const iconPaths = {
  spark:"M12 2c.6 6.8 3.3 9.4 10 10-6.7.6-9.4 3.3-10 10-.6-6.7-3.3-9.4-10-10 6.7-.6 9.4-3.2 10-10Z",
  music:"M9 18V5l12-2v13M9 18a3 3 0 1 1-6 0 3 3 0 1 1 6 0M21 16a3 3 0 1 1-6 0 3 3 0 1 1 6 0M9 9l12-2",
  calendar:"M4 5h16v16H4zM8 3v4m8-4v4M4 11h16",
  picture:"M3 3h18v18H3zM3 18l7-7 6 6 2-2 3 3M17 8a1 1 0 1 1-2 0 1 1 0 1 1 2 0",
  case:"M3 7h18v14H3zM8 7V3h8v4M3 12q9 4 18 0M12 12v4",
  sliders:"M4 7h7m4 0h5M4 17h3m4 0h9M11 5h4v4h-4zM7 15h4v4H7z",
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
const menus = {
  products: [
    [
      "Create",
      ["Kompi Cards", "Build your link in bio", "/#cards", "pass"],
      ["Sell products", "Downloads and bookings", "/#shop", "shop"],
      ["Analytics", "See what people click", "#analytics", "stats"],
    ],
    [
      "Share",
      ["QR codes", "Connect a poster to your page", "/#qr", "qr"],
      ["Short links", "Name and track your links", "/#links", "chain"],
      ["Free tools", "Explore the full toolkit", "/tools", "key"],
    ],
  ],
  explore: [
    [
      "Inspiration",
      ["All use cases", "See who Kompi is for", "/customers", "nico"],
      [
        "Creator Studio",
        "Tools for your next post",
        "/creator-studio",
        "scene",
      ],
      ["Campaign example", "Compare clicks and scans", "#analytics", "camera"],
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
      ["Journal", "Read the latest guides", "/blog"],
      ["QR generator", "Download a static code", "/qr-code-generator"],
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
    '" src="/customers-site/assets/' +
    pic +
    '.webp" alt=""><h3>' +
    title +
    "</h3><p>" +
    subtitle +
    ".</p>" +
    linkTo(link, "Explore", "btn");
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
      linkTo("/#pricing", "Pricing"),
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
      "<span>Sign up free</span>" + icon("spark"),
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
