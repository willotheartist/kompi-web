/**
 * Card blocks: what a Kompi Card shows under the profile. A block is a link by
 * default; older Cards (title, url, enabled only) are plain links unchanged.
 * Shared by the editor, the preview, the public Card and the save schema.
 */

export type CardBlockKind = "link" | "header" | "embed" | "map" | "faq" | "signup" | "event" | "drop" | "proof";
export type CardSpotlight = "none" | "pulse" | "shake" | "highlight";
export type CardLock = { kind: "age" } | { kind: "code"; hash?: string; code?: string };
export type CardFaq = { q: string; a: string };

export type CardBlock = {
  id: string;
  title: string;
  url: string;
  enabled: boolean;
  kind?: CardBlockKind;
  /** Small square image on the button: an https URL or a compressed data URL. */
  thumb?: string | null;
  /** ISO times; the block is shown only between them. */
  startAt?: string | null;
  endAt?: string | null;
  spotlight?: CardSpotlight;
  archived?: boolean;
  lock?: CardLock | null;
  /** Map block: the place to show. */
  address?: string;
  /** FAQs block. */
  faqs?: CardFaq[];
  /** Sign-up form block. */
  signup?: { button?: string; phone?: boolean };
  /** Smart link: a different address for iPhone or Android visitors (e.g. App Store and Google Play). */
  targets?: { ios?: string; android?: string };
  /** Personalised: show this block only to some visitors. Empty means everyone. */
  audience?: { device?: "mobile" | "desktop"; countries?: string[] };
  /** Events block: upcoming dates. */
  events?: CardEvent[];
  /** Drop block: an RSVP, giveaway, pre-save or early access with a countdown. */
  drop?: { type: CardDropType; at?: string | null; button?: string };
  /** Social proof block. */
  stats?: { value: string; label: string }[];
  reviews?: { quote: string; name: string }[];
};

export type CardEvent = { date: string; title: string; venue?: string; url?: string };
export type CardDropType = "rsvp" | "giveaway" | "presave" | "early";
export const DROP_LABELS: Record<CardDropType, { name: string; button: string }> = {
  rsvp: { name: "RSVP", button: "Count me in" },
  giveaway: { name: "Giveaway", button: "Enter" },
  presave: { name: "Pre-save", button: "Notify me on release" },
  early: { name: "Early access", button: "Get early access" },
};

/** A visitor's device and country, read from the request on the server. */
export type Visitor = { os: "ios" | "android" | "other"; mobile: boolean; country: string };
export function visitorFrom(userAgent: string, country: string | null): Visitor {
  const ua = userAgent || "";
  const os = /iPhone|iPad|iPod/i.test(ua) ? "ios" : /Android/i.test(ua) ? "android" : "other";
  return { os, mobile: /Mobi|iPhone|iPod|Android/i.test(ua), country: (country || "").toUpperCase() };
}

/** Whether a personalised block is for this visitor. */
export function forVisitor(b: Pick<CardBlock, "audience">, v: Visitor): boolean {
  const a = b.audience;
  if (!a) return true;
  if (a.device === "mobile" && !v.mobile) return false;
  if (a.device === "desktop" && v.mobile) return false;
  if (a.countries?.length && !a.countries.includes(v.country)) return false;
  return true;
}

/** The address this visitor should get for a smart link. */
export function urlFor(b: Pick<CardBlock, "url" | "targets">, v: Visitor): string {
  if (v.os === "ios" && b.targets?.ios) return b.targets.ios;
  if (v.os === "android" && b.targets?.android) return b.targets.android;
  return b.url;
}

/** Every address a link may send people to (for checking click reports). */
export function blockUrls(b: Pick<CardBlock, "url" | "targets">): string[] {
  return [b.url, b.targets?.ios, b.targets?.android].filter((u): u is string => Boolean(u));
}

export const BLOCK_LABELS: Record<CardBlockKind, string> = {
  link: "Link",
  header: "Header",
  embed: "Video or music",
  map: "Map",
  faq: "FAQs",
  signup: "Sign-up form",
  event: "Events",
  drop: "Drop",
  proof: "Social proof",
};

export function blockKind(b: Pick<CardBlock, "kind">): CardBlockKind {
  return b.kind ?? "link";
}

/** Whether a block's schedule lets it show at `now`. */
export function isScheduledLive(b: Pick<CardBlock, "startAt" | "endAt">, now = Date.now()): boolean {
  const start = b.startAt ? Date.parse(b.startAt) : NaN;
  const end = b.endAt ? Date.parse(b.endAt) : NaN;
  if (!Number.isNaN(start) && now < start) return false;
  if (!Number.isNaN(end) && now >= end) return false;
  return true;
}

export type ScheduleState = "none" | "upcoming" | "live" | "ended";
export function scheduleState(b: Pick<CardBlock, "startAt" | "endAt">, now = Date.now()): ScheduleState {
  if (!b.startAt && !b.endAt) return "none";
  const start = b.startAt ? Date.parse(b.startAt) : NaN;
  const end = b.endAt ? Date.parse(b.endAt) : NaN;
  if (!Number.isNaN(start) && now < start) return "upcoming";
  if (!Number.isNaN(end) && now >= end) return "ended";
  return "live";
}

/** Blocks a visitor sees: switched on, not archived, inside their schedule. */
export function visibleBlocks<T extends CardBlock>(blocks: T[] | undefined | null, now = Date.now()): T[] {
  return (Array.isArray(blocks) ? blocks : []).filter((b) => b && b.enabled !== false && !b.archived && isScheduledLive(b, now));
}

export type EmbedInfo = {
  provider: "youtube" | "vimeo" | "spotify" | "soundcloud" | "applemusic" | "tiktok";
  src: string;
  /** CSS aspect ratio, or a fixed pixel height. */
  aspect?: string;
  height?: number;
  label: string;
};

/** Turns a pasted YouTube, Vimeo, Spotify, SoundCloud, Apple Music or TikTok link into a player. */
export function embedFor(raw: string): EmbedInfo | null {
  let u: URL;
  try {
    u = new URL(/^[a-z][a-z0-9+.-]*:/i.test(raw.trim()) ? raw.trim() : `https://${raw.trim()}`);
  } catch {
    return null;
  }
  const host = u.hostname.replace(/^www\.|^m\./, "");
  const parts = u.pathname.split("/").filter(Boolean);

  if (host === "youtu.be" && parts[0]) return yt(parts[0]);
  if (host === "youtube.com" || host === "music.youtube.com") {
    const v = u.searchParams.get("v");
    if (v) return yt(v);
    if ((parts[0] === "shorts" || parts[0] === "embed" || parts[0] === "live") && parts[1]) return yt(parts[1]);
  }
  if (host === "vimeo.com" && /^\d+$/.test(parts[0] ?? "")) {
    return { provider: "vimeo", src: `https://player.vimeo.com/video/${parts[0]}`, aspect: "16 / 9", label: "Vimeo video" };
  }
  if (host === "open.spotify.com") {
    const i = parts[0]?.startsWith("intl-") ? 1 : 0;
    const type = parts[i], id = parts[i + 1];
    if (type && id && ["track", "album", "playlist", "episode", "show", "artist"].includes(type)) {
      return { provider: "spotify", src: `https://open.spotify.com/embed/${type}/${id}`, height: type === "track" || type === "episode" ? 152 : 352, label: "Spotify player" };
    }
  }
  if (host === "soundcloud.com" && parts.length >= 1) {
    return { provider: "soundcloud", src: `https://w.soundcloud.com/player/?url=${encodeURIComponent(`https://soundcloud.com/${parts.join("/")}`)}&visual=false&show_comments=false`, height: parts.length >= 2 ? 166 : 400, label: "SoundCloud player" };
  }
  if (host === "music.apple.com" && parts.length >= 2) {
    const song = u.searchParams.get("i") || parts.includes("song");
    return { provider: "applemusic", src: `https://embed.music.apple.com${u.pathname}${u.search}`, height: song ? 175 : 450, label: "Apple Music player" };
  }
  if (host === "tiktok.com") {
    const vi = parts.indexOf("video");
    const id = vi >= 0 ? parts[vi + 1] : null;
    if (id && /^\d+$/.test(id)) return { provider: "tiktok", src: `https://www.tiktok.com/embed/v2/${id}`, aspect: "9 / 16", label: "TikTok video" };
  }
  return null;

  function yt(id: string): EmbedInfo | null {
    if (!/^[\w-]{6,20}$/.test(id)) return null;
    return { provider: "youtube", src: `https://www.youtube-nocookie.com/embed/${id}`, aspect: "16 / 9", label: "YouTube video" };
  }
}

export function mapEmbedSrc(address: string): string {
  return `https://www.google.com/maps?q=${encodeURIComponent(address.trim())}&output=embed`;
}
export function mapDirectionsHref(address: string): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address.trim())}`;
}

/** What the public page may send to visitors: smart links resolved for this visitor, locked links lose their address and the code's hash. */
export function publicBlock(b: CardBlock, v?: Visitor): CardBlock {
  const out: CardBlock = { ...b, url: v ? urlFor(b, v) : b.url };
  delete out.targets;
  delete out.audience;
  if (b.lock?.kind === "code") {
    out.url = "";
    out.lock = { kind: "code" };
  }
  return out;
}

export type CardRedirect = { url?: string; until?: string | null; on?: boolean };
/** The redirect rule's address while it's switched on and hasn't ended, else null. */
export function activeRedirect(rule: CardRedirect | undefined, now = Date.now()): string | null {
  if (!rule?.on || !rule.url) return null;
  if (rule.until && Date.parse(rule.until) <= now) return null;
  return rule.url;
}
