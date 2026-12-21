// Post planner: shared rules for platforms, caption limits and one-tap posting links.
// Safe to import from client components.
import { z } from "zod";

export type PlatformId = "instagram" | "tiktok" | "youtube" | "x" | "threads" | "bluesky" | "linkedin" | "facebook" | "pinterest";

export const PLATFORMS: Record<PlatformId, { label: string; icon: string; limit: number; compose?: (text: string, link: string) => string }> = {
  instagram: { label: "Instagram", icon: "Instagram", limit: 2200 },
  tiktok: { label: "TikTok", icon: "TikTok", limit: 2200 },
  youtube: { label: "YouTube", icon: "YouTube", limit: 5000 },
  x: { label: "X", icon: "X", limit: 280, compose: (t) => `https://x.com/intent/post?text=${encodeURIComponent(t)}` },
  threads: { label: "Threads", icon: "Threads", limit: 500, compose: (t) => `https://www.threads.net/intent/post?text=${encodeURIComponent(t)}` },
  bluesky: { label: "Bluesky", icon: "Bluesky", limit: 300, compose: (t) => `https://bsky.app/intent/compose?text=${encodeURIComponent(t)}` },
  linkedin: { label: "LinkedIn", icon: "LinkedIn", limit: 3000, compose: (t) => `https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(t)}` },
  facebook: { label: "Facebook", icon: "Facebook", limit: 63206, compose: (_t, link) => (link ? `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(link)}` : "") },
  pinterest: { label: "Pinterest", icon: "Pinterest", limit: 500 },
};
export const PLATFORM_IDS = Object.keys(PLATFORMS) as PlatformId[];

/** The text that goes out: caption, then the link on its own line. */
export function postText(caption: string, link?: string | null) {
  return link ? `${caption.trim()}\n\n${link}` : caption.trim();
}

/** A link that opens the platform's composer with the post filled in, if it has one. */
export function composeUrl(platform: PlatformId, caption: string, link?: string | null) {
  const url = PLATFORMS[platform].compose?.(postText(caption, link), link ?? "");
  return url || null;
}

export const POST_LIMITS = { perWorkspace: 1000 } as const;

export const postSchema = z.object({
  caption: z.string().trim().min(1, "Write a caption.").max(5000),
  platforms: z.array(z.enum(PLATFORM_IDS as [PlatformId, ...PlatformId[]])).min(1, "Pick at least one platform.").max(9),
  scheduledAt: z.string().datetime({ offset: true }),
  link: z.string().trim().max(2000).refine((v) => !v || /^https?:\/\/[^\s]+\.[^\s]+/i.test(v), "Use a full web address for the link.").optional().default(""),
  mediaUrl: z.string().trim().max(2000).refine((v) => !v || /^https:\/\/[^\s]+$/i.test(v), "Use an https:// image address.").optional().default(""),
  status: z.enum(["planned", "posted"]).optional(),
});
export type PostInput = z.infer<typeof postSchema>;

export type PlannedPost = { id: string; caption: string; platforms: PlatformId[]; scheduledAt: string; link: string; mediaUrl: string; status: "planned" | "posted" };
