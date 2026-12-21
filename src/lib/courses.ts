// Kompi courses: lessons live in the Course and Lesson tables, and a course is
// sold through the store as a product whose private link points at
// /api/learn/<course slug>. Buyers get in with their order's access token.
import { z } from "zod";
import { PUBLIC_SITE_URL } from "./urls";

export const COURSE_LIMITS = { courses: 50, lessons: 200, body: 20000 } as const;

export type LessonContent = { body: string; video: string | null };

export function readLessonContent(raw: unknown): LessonContent {
  const r = (raw && typeof raw === "object" ? raw : {}) as Partial<LessonContent>;
  return { body: typeof r.body === "string" ? r.body : "", video: typeof r.video === "string" && r.video ? r.video : null };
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
  lessons: z
    .array(
      z.object({
        id: z.string().max(40).optional(),
        title: z.string().trim().min(1, "Every lesson needs a title.").max(120),
        body: z.string().max(COURSE_LIMITS.body, "A lesson can hold up to 20,000 characters."),
        video: videoUrl.default(""),
        free: z.boolean().default(false),
      }),
    )
    .max(COURSE_LIMITS.lessons, `A course can have up to ${COURSE_LIMITS.lessons} lessons.`),
});
export type CourseSave = z.infer<typeof courseSaveSchema>;
