// Line icons from the cinematic Kompi design (24px grid, round caps).
const paths = {
  spark: "M12 2c.6 6.8 3.3 9.4 10 10-6.7.6-9.4 3.3-10 10-.6-6.7-3.3-9.4-10-10 6.7-.6 9.4-3.2 10-10Z",
  music: "M9 18V5l12-2v13M9 18a3 3 0 1 1-6 0 3 3 0 1 1 6 0M21 16a3 3 0 1 1-6 0 3 3 0 1 1 6 0M9 9l12-2",
  calendar: "M4 5h16v16H4zM8 3v4m8-4v4M4 11h16",
  picture: "M3 3h18v18H3zM3 18l7-7 6 6 2-2 3 3M17 8a1 1 0 1 1-2 0 1 1 0 1 1 2 0",
  case: "M3 7h18v14H3zM8 7V3h8v4M3 12q9 4 18 0M12 12v4",
  sliders: "M4 7h7m4 0h5M4 17h3m4 0h9M11 5h4v4h-4zM7 15h4v4H7z",
  play: "M7 4L20 12L7 20Z",
  external: "M5 19L19 5M5 5H19V19",
  copy: "M8 8H21V21H8ZM15 5V3H3V15H5",
  download: "M12 2V16M6 10L12 16L18 10M3 17V21H21V17",
  right: "M4 12h16m-7-7 7 7-7 7",
  down: "m6 9 6 6 6-6",
  x: "M6 6l12 12M6 18 18 6",
  menu: "M6 9h12M6 15h12",
  plus: "M5 12h14M12 5v14",
  user: "M15.5 7a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0ZM4 20v-2c0-5 16-5 16 0v2Z",
  link: "m9 15 6-6m-4-2 2-2a4.2 4.2 0 0 1 6 6l-2 2m-4 4-2 2a4.2 4.2 0 0 1-6-6l2-2",
  palette: "M20 13c3-1 1-10-8-10A9 9 0 1 0 12 21c4 0-2-7 4-7ZM7 12h.2m2-4h.2m5 0h.2",
  bell: "M18 10a6 6 0 1 0-12 0c0 5-3 7-3 7h18s-3-2-3-7M10 20q2 3 4 0",
  bank: "M2 9 12 3l10 6H2Zm4 3v5m6-5v5m6-5v5M3 20h18",
  card: "M4 5h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V7q0-2 2-2ZM2 10h20M6 15h3",
  shield: "M12 2 3 6v5q0 7 9 11 9-4 9-11V6ZM8 12l3 3 5-6",
  check: "M5 12l5 5L20 6",
  signal: "M4 20v-4m5 4v-8m5 8V8m5 12V4",
  phone: "M7 2h10q1 0 1 1v18q0 1-1 1H7q-1 0-1-1V3q0-1 1-1ZM11 19h2",
  screen: "M2 4h20v13H2ZM8 20h8m-4 0v-3",
  bag: "M4 7h16l1 14H3ZM8 9V6a4 4 0 0 1 8 0v3",
  chat: "M13 4a8 8 0 0 0-8 12l-2 5 5-2a8 8 0 0 0 12-7M21 5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Z",
  help: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM9 9a3 3 0 1 1 5 2q-2 1-2 3m0 3h.1",
  mail: "M2 5h20v14H2ZM2 6l10 8 10-8",
  qr: "M3 3h7v7H3Zm11 0h7v7h-7ZM3 14h7v7H3Zm11 0h3v3h4m-7 4h3m4 0v-1",
  send: "M21 3 2 11l8 3 3 8ZM10 14 21 3",
  whatsapp: "M21 12a9 9 0 0 1-13 8l-5 1 1-5a9 9 0 1 1 17-4ZM8 8q1 7 8 8l1-2-2-1-1 1-4-4 1-1-1-2Z",
  text: "M4 6h16M4 12h16M4 18h10",
  hash: "M4 9h16M4 15h16M10 3 8 21M16 3l-2 18",
  lock: "M5 11h14v10H5ZM8 11V7a4 4 0 0 1 8 0v4",
  file: "M6 2h9l5 5v15H6ZM14 2v6h6",
  calc: "M5 2h14v20H5ZM8 6h8M8 11h2m3 0h3M8 15h2m3 0h3M8 19h2m3 0h3",
  barcode: "M3 5v14M7 5v14M10 5v14M14 5v14M17 5v14M21 5v14",
  search: "M17 17l5 5M19 11a8 8 0 1 1-16 0 8 8 0 1 1 16 0Z",
  clock: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 6v6l4 2",
  globe: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 12h20M12 2q4 4 4 10t-4 10q-4-4-4-10t4-10",
  sparkle: "M12 3v4m0 10v4M3 12h4m10 0h4M6 6l2.5 2.5m7 7L18 18M6 18l2.5-2.5m7-7L18 6",
} as const;

export type IconName = keyof typeof paths;

export function Icon({ name, className }: { name: IconName; className?: string }) {
  return (
    <i className={className} aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={name === "signal" ? 3 : 1.8} strokeLinecap="round" strokeLinejoin="round">
        <path d={paths[name]} />
      </svg>
    </i>
  );
}
