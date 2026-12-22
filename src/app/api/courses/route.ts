import { NextResponse } from "next/server";
import { z } from "zod";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireUser, getActiveWorkspace } from "@/lib/auth";
import { apiError, ApiError } from "@/lib/api-errors";
import { slugify } from "@/lib/store";
import { COURSE_LIMITS } from "@/lib/courses";
import { isCourseCover } from "@/lib/course-covers";
import { COURSE_TEMPLATES } from "@/lib/course-templates";

const createSchema = z.union([
  z.object({ template: z.string().max(60) }),
  z.object({ copyOf: z.string().max(40) }),
  z.object({
    title: z.string().trim().min(1, "Give your course a name.").max(100),
    cover: z.string().max(1_500_000).refine(isCourseCover, "Use a JPG, PNG or WebP image for the cover.").optional(),
  }),
]);

type NewCourse = { title: string; description: string | null; cover: string | null; lessons: Prisma.LessonCreateWithoutCourseInput[] };

async function newCourse(input: z.infer<typeof createSchema>, workspaceId: string): Promise<NewCourse> {
  if ("template" in input) {
    const t = COURSE_TEMPLATES.find((x) => x.id === input.template);
    if (!t) throw new ApiError("That template isn't available.", 404);
    return {
      title: t.title,
      description: t.description,
      cover: t.cover,
      lessons: t.lessons.map((l, order) => ({ title: l.title, order, isLocked: order > 0, content: { body: l.body, video: null } })),
    };
  }
  if ("copyOf" in input) {
    const c = await prisma.course.findFirst({ where: { id: input.copyOf, workspaceId }, include: { lessons: { orderBy: { order: "asc" } } } });
    if (!c) throw new ApiError("Course not found.", 404);
    return {
      title: `${c.title.slice(0, 93)} (copy)`,
      description: c.description,
      cover: c.cover,
      lessons: c.lessons.map((l, order) => ({ title: l.title, order, isLocked: l.isLocked, content: l.content as Prisma.InputJsonValue })),
    };
  }
  return {
    title: input.title,
    description: null,
    cover: input.cover ?? null,
    lessons: [{ title: "Welcome", order: 0, isLocked: false, content: { body: "", video: null } }],
  };
}

/** Creates a course: blank with one starter lesson, from a template, or as a copy of another. */
export async function POST(req: Request) {
  try {
    const user = await requireUser();
    const workspace = await getActiveWorkspace(user.id);
    if (!workspace) throw new ApiError("Create a workspace first.", 400);
    const parsed = createSchema.safeParse(await req.json().catch(() => ({})));
    if (!parsed.success) throw new ApiError("Check the course name and cover, then try again.", 400);
    const count = await prisma.course.count({ where: { workspaceId: workspace.id } });
    if (count >= COURSE_LIMITS.courses) throw new ApiError(`A workspace can have up to ${COURSE_LIMITS.courses} courses.`, 403);
    const { lessons, ...data } = await newCourse(parsed.data, workspace.id);
    // Course slugs are unique across Kompi, so a short random tail keeps them free.
    const base = slugify(data.title).slice(0, 70);
    let slug = base;
    while (await prisma.course.findUnique({ where: { slug }, select: { id: true } })) slug = `${base}-${Math.random().toString(36).slice(2, 7)}`;
    const course = await prisma.course.create({ data: { workspaceId: workspace.id, slug, ...data, lessons: { create: lessons } }, select: { id: true } });
    return NextResponse.json({ id: course.id }, { status: 201 });
  } catch (e) {
    return apiError(e);
  }
}
