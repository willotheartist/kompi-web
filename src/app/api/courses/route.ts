import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUser, getActiveWorkspace } from "@/lib/auth";
import { apiError, ApiError } from "@/lib/api-errors";
import { slugify } from "@/lib/store";
import { COURSE_LIMITS } from "@/lib/courses";

const createSchema = z.object({ title: z.string().trim().min(1, "Give your course a name.").max(100) });

/** Creates an empty course with one starter lesson. */
export async function POST(req: Request) {
  try {
    const user = await requireUser();
    const workspace = await getActiveWorkspace(user.id);
    if (!workspace) throw new ApiError("Create a workspace first.", 400);
    const parsed = createSchema.safeParse(await req.json().catch(() => ({})));
    if (!parsed.success) throw new ApiError(parsed.error.issues[0]?.message ?? "Check the name.", 400);
    const count = await prisma.course.count({ where: { workspaceId: workspace.id } });
    if (count >= COURSE_LIMITS.courses) throw new ApiError(`A workspace can have up to ${COURSE_LIMITS.courses} courses.`, 403);
    // Course slugs are unique across Kompi, so a short random tail keeps them free.
    const base = slugify(parsed.data.title).slice(0, 70);
    let slug = base;
    while (await prisma.course.findUnique({ where: { slug }, select: { id: true } })) slug = `${base}-${Math.random().toString(36).slice(2, 7)}`;
    const course = await prisma.course.create({
      data: {
        workspaceId: workspace.id,
        slug,
        title: parsed.data.title,
        lessons: { create: [{ title: "Welcome", order: 0, isLocked: false, content: { body: "", video: null } }] },
      },
      select: { id: true },
    });
    return NextResponse.json({ id: course.id }, { status: 201 });
  } catch (e) {
    return apiError(e);
  }
}
