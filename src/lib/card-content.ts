import { z } from "zod";
export function safePublicHref(raw: string | null | undefined) {
  const value = typeof raw === "string" ? raw.trim() : ""; if (!value) return null;
  try { const url = new URL(/^[a-z][a-z0-9+.-]*:/i.test(value) ? value : `https://${value}`); return ["https:", "http:", "mailto:", "tel:"].includes(url.protocol) ? url.href : null; } catch { return null; }
}
/** Turns what people type for a social network into a link: emails become mailto:, phone numbers tel:. */
export function socialHref(name: string, raw: string | null | undefined): string {
  const v = (raw ?? "").trim();
  if (!v) return "";
  if (name === "Email" && !/^mailto:/i.test(v) && v.includes("@")) return `mailto:${v}`;
  if (name === "Phone" && !/^tel:/i.test(v)) return `tel:${v.replace(/[^\d+]/g, "")}`;
  return v;
}
const href = z.string().max(4096).refine(v => !v || !!safePublicHref(v), "Use a website, email or phone link.");
export const cardContentSchema = z.object({
 title: z.string().max(120).optional(), subtitle: z.string().max(500).optional(),
 profileLayout: z.enum(["classic", "hero"]).optional(), titleSize: z.enum(["small", "large"]).optional(),
 theme: z.record(z.string(), z.unknown()).optional(), links: z.array(z.object({
  id: z.string().max(128), title: z.string().max(200), url: href, enabled: z.boolean(),
  kind: z.enum(["link", "header", "embed", "map", "faq", "signup", "event", "drop", "proof"]).optional(),
  thumb: z.string().max(300000).refine(v => /^data:image\/(png|jpeg|jpg|webp|gif);base64,/.test(v) || /^https:\/\//.test(v), "Use a supported image.").nullable().optional(),
  startAt: z.string().datetime().nullable().optional(), endAt: z.string().datetime().nullable().optional(),
  spotlight: z.enum(["none", "pulse", "shake", "highlight"]).optional(),
  archived: z.boolean().optional(),
  lock: z.union([z.object({ kind: z.literal("age") }), z.object({ kind: z.literal("code"), hash: z.string().regex(/^[a-f0-9]{64}$/).optional(), code: z.string().max(64).optional() })]).nullable().optional(),
  address: z.string().max(300).optional(),
  faqs: z.array(z.object({ q: z.string().max(200), a: z.string().max(1500) })).max(20).optional(),
  signup: z.object({ button: z.string().max(40).optional(), phone: z.boolean().optional() }).optional(),
  targets: z.object({ ios: href.optional(), android: href.optional() }).optional(),
  audience: z.object({ device: z.enum(["mobile", "desktop"]).optional(), countries: z.array(z.string().regex(/^[A-Z]{2}$/)).max(50).optional() }).optional(),
  events: z.array(z.object({ date: z.string().max(40), title: z.string().max(120), venue: z.string().max(120).optional(), url: href.optional() })).max(30).optional(),
  drop: z.object({ type: z.enum(["rsvp", "giveaway", "presave", "early"]), at: z.string().datetime().nullable().optional(), button: z.string().max(40).optional() }).optional(),
  stats: z.array(z.object({ value: z.string().max(20), label: z.string().max(40) })).max(6).optional(),
  reviews: z.array(z.object({ quote: z.string().max(400), name: z.string().max(60) })).max(10).optional(),
 })).max(150).optional(),
 socials: z.array(z.string().max(40)).max(40).optional(), socialUrls: z.record(z.string().max(40), z.string().max(4096)).refine(o => Object.entries(o).every(([k, v]) => !v || !!safePublicHref(socialHref(k, v))), "Use a website, email or phone link.").optional(),
 avatarDataUrl: z.string().max(2500000).refine(v => /^data:image\/(png|jpeg|jpg|webp|gif);base64,/.test(v) || /^https:\/\//.test(v), "Use a supported profile image.").nullable().optional(),
 avatarSize: z.enum(["small", "medium", "large"]).optional(), headerTextSize: z.enum(["small", "medium", "large"]).optional(), avatarShadow: z.enum(["shadow", "flat"]).optional(),
 contact: z.object({ enabled: z.boolean(), buttonLabel: z.string().max(80), emailOnly: z.boolean().optional(), intents: z.array(z.object({ key: z.string().max(80), label: z.string().max(120), enabled: z.boolean().optional() })).max(20).optional() }).optional(),
 products: z.array(z.string().max(64)).max(30).optional(),
 redirect: z.object({ url: href, until: z.string().datetime().nullable().optional(), on: z.boolean().optional() }).optional(),
 seo: z.object({ title: z.string().max(70).optional(), description: z.string().max(200).optional() }).optional(),
 tracking: z.object({ metaPixel: z.union([z.string().regex(/^\d{6,20}$/, "A Meta Pixel ID is 6 to 20 digits."), z.literal("")]).optional(), ga4: z.union([z.string().regex(/^G-[A-Z0-9]{4,15}$/, "A Google Analytics ID looks like G-ABC123XYZ."), z.literal("")]).optional() }).optional(),
 mediaKit: z.object({
  enabled: z.boolean().optional(),
  headline: z.string().max(100).optional(),
  about: z.string().max(800).optional(),
  niches: z.array(z.string().max(30)).max(8).optional(),
  audience: z.string().max(300).optional(),
  rates: z.array(z.object({ label: z.string().max(60), price: z.string().max(30) })).max(10).optional(),
  brands: z.array(z.string().max(40)).max(24).optional(),
  email: z.union([z.string().email("Use a valid email for brand enquiries.").max(254), z.literal("")]).optional(),
  showStats: z.boolean().optional(),
 }).optional(),
 contactDetails: z.object({ email: z.union([z.string().email().max(254), z.literal("")]), phone: z.string().max(40), company: z.string().max(120).optional() }).optional(),
});
export function vcardEscape(value: string) { return value.replace(/\\/g, "\\\\").replace(/\r?\n/g, "\\n").replace(/;/g, "\\;").replace(/,/g, "\\,"); }
