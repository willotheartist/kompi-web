import { createHmac } from "node:crypto";

/** What a Card view or click records about the visit. No IP address is stored. */
export type CardVisitContext = {
  /** Source label, e.g. "Instagram", "google.com", "Direct". */
  ref: string;
  /** ISO country code from the edge, or "". */
  country: string;
  device: "Mobile" | "Tablet" | "Desktop";
  /** utm_source when the visit came from a tagged link. */
  utm?: string;
  /** Daily visitor key: a keyed hash that changes every day, for counting unique visitors. */
  v: string;
};

const IN_APP: [RegExp, string][] = [
  [/Instagram/i, "Instagram"],
  [/FBAN|FBAV|FB_IAB/i, "Facebook"],
  [/musical_ly|TikTok|BytedanceWebview/i, "TikTok"],
  [/LinkedInApp/i, "LinkedIn"],
  [/Snapchat/i, "Snapchat"],
  [/Twitter/i, "X"],
  [/Pinterest/i, "Pinterest"],
];

const HOSTS: [RegExp, string][] = [
  [/(^|\.)instagram\.com$/, "Instagram"],
  [/(^|\.)(facebook\.com|fb\.me|m\.facebook\.com)$/, "Facebook"],
  [/(^|\.)tiktok\.com$/, "TikTok"],
  [/(^|\.)(t\.co|twitter\.com|x\.com)$/, "X"],
  [/(^|\.)(linkedin\.com|lnkd\.in)$/, "LinkedIn"],
  [/(^|\.)(youtube\.com|youtu\.be)$/, "YouTube"],
  [/(^|\.)threads\.(net|com)$/, "Threads"],
  [/(^|\.)snapchat\.com$/, "Snapchat"],
  [/(^|\.)pinterest\./, "Pinterest"],
  [/(^|\.)reddit\.com$/, "Reddit"],
  [/(^|\.)google\./, "Google"],
  [/(^|\.)bing\.com$/, "Bing"],
  [/(^|\.)duckduckgo\.com$/, "DuckDuckGo"],
];

export function sourceLabel(referrer: string | undefined, utm: string | undefined, userAgent: string, ownHost?: string): string {
  const app = IN_APP.find(([re]) => re.test(userAgent));
  if (utm) return utm.slice(0, 40);
  let host = "";
  try {
    host = referrer ? new URL(referrer).hostname.replace(/^www\./, "").toLowerCase() : "";
  } catch {}
  if (host && ownHost && host === ownHost) host = "";
  if (host) return HOSTS.find(([re]) => re.test(host))?.[1] ?? host.slice(0, 60);
  if (app) return app[1];
  return "Direct";
}

export function deviceOf(ua: string): CardVisitContext["device"] {
  if (/iPad|Tablet|Nexus 7|Nexus 10|SM-T|Kindle|Silk/i.test(ua) || (/Android/i.test(ua) && !/Mobile/i.test(ua))) return "Tablet";
  if (/Mobi|iPhone|iPod|Android.*Mobile|Windows Phone/i.test(ua)) return "Mobile";
  return "Desktop";
}

export function visitContext(req: Request, body: { ref?: unknown; utm?: unknown }, cardId: string): CardVisitContext {
  const ua = req.headers.get("user-agent") ?? "";
  const ref = typeof body.ref === "string" ? body.ref.slice(0, 500) : "";
  const utm = typeof body.utm === "string" && /^[\w .-]{1,40}$/.test(body.utm) ? body.utm : undefined;
  let ownHost: string | undefined;
  try {
    ownHost = new URL(req.url).hostname.replace(/^www\./, "");
  } catch {}
  const country = (req.headers.get("x-vercel-ip-country") ?? "").toUpperCase();
  const day = new Date().toISOString().slice(0, 10);
  const v = createHmac("sha256", process.env.NEXTAUTH_SECRET ?? "kompi").update(`${day}:${cardId}:${req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown"}:${ua}`).digest("hex").slice(0, 16);
  return { ref: sourceLabel(ref, utm, ua, ownHost), country: /^[A-Z]{2}$/.test(country) ? country : "", device: deviceOf(ua), ...(utm ? { utm } : {}), v };
}
