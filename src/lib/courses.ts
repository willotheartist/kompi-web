// Kompi courses: lessons live in the Course and Lesson tables, and a course is
// sold through the store as a product whose private link points at
// /api/learn/<course slug>. Buyers get in with their order's access token.
import { z } from "zod";
import { isCourseCover } from "./course-covers";
import { MIN_CHARGE_CENTS } from "./store";
import { PUBLIC_SITE_URL } from "./urls";

export const COURSE_LIMITS = { courses: 50, lessons: 200, body: 20000 } as const;

/** `textOnly` is set when the creator has said this lesson doesn't need a video. */
export type LessonContent = { body: string; video: string | null; textOnly: boolean };

export function readLessonContent(raw: unknown): LessonContent {
  const r = (raw && typeof raw === "object" ? raw : {}) as Partial<LessonContent>;
  return { body: typeof r.body === "string" ? r.body : "", video: typeof r.video === "string" && r.video ? r.video : null, textOnly: r.textOnly === true };
}

/** The private link a course product hands to buyers. */
export function courseAccessUrl(slug: string) {
  return `${PUBLIC_SITE_URL}/api/learn/${slug}`;
}

const KOMPI_HOSTS = new Set([new URL(PUBLIC_SITE_URL).host, "kompi.app", "www.kompi.app", "app.kompi.app"]);

/** The course slug inside a product's private link, if it is a Kompi course link. */
export function courseSlugFromAccessUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    const u = new URL(url);
    if (!KOMPI_HOSTS.has(u.host)) return null;
    const m = u.pathname.match(/^\/api\/learn\/([a-z0-9-]{1,90})\/?$/);
    return m ? m[1] : null;
  } catch {
    return null;
  }
}

export const courseCookie = (courseId: string) => `kl_${courseId}`;

const videoUrl = z
  .string()
  .trim()
  .max(500)
  .refine((v) => v === "" || /^https:\/\/[^\s]+$/i.test(v), "Use a full https:// video address.");

export const courseSaveSchema = z.object({
  title: z.string().trim().min(1, "Give your course a name.").max(100),
  description: z.string().trim().max(2000).default(""),
  // Only sent when it changes: an uploaded cover is large.
  cover: z.string().max(1_500_000).refine(isCourseCover, "Use a JPG, PNG or WebP image for the cover.").optional(),
  lessons: z
    .array(
      z.object({
        id: z.string().max(40).optional(),
        title: z.string().trim().min(1, "Every lesson needs a title.").max(120),
        body: z.string().max(COURSE_LIMITS.body, "A lesson can hold up to 20,000 characters."),
        video: videoUrl.default(""),
        textOnly: z.boolean().default(false),
        free: z.boolean().default(false),
      }),
    )
    .max(COURSE_LIMITS.lessons, `A course can have up to ${COURSE_LIMITS.lessons} lessons.`),
});
export type CourseSave = z.infer<typeof courseSaveSchema>;

/** How students get in: a one-off price, or free for an email address. */
export const courseOfferSchema = z
  .object({
    free: z.boolean(),
    priceCents: z.number().int().min(0).max(10_000_000).default(0),
    status: z.enum(["DRAFT", "PUBLISHED"]).optional(),
  })
  .refine((o) => o.free || o.priceCents >= MIN_CHARGE_CENTS, "Set a price of at least 50p.");

/** What still needs doing before a course can go on sale. Empty means ready. */
export function courseContentIssues(course: { title: string; lessons: { title: string; body: string; video: string | null }[] }): string[] {
  const issues: string[] = [];
  if (!course.title.trim()) issues.push("Give your course a name");
  if (!course.lessons.length) issues.push("Add a lesson");
  const empty = course.lessons.filter((l) => !l.body.trim() && !l.video);
  if (empty.length === 1) issues.push(`Add notes or a video to “${empty[0].title}”`);
  else if (empty.length) issues.push(`Add notes or a video to ${empty.length} empty lessons`);
  return issues;
}
