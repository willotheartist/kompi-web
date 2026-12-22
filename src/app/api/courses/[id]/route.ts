import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser, getActiveWorkspace } from "@/lib/auth";
import { apiError, ApiError } from "@/lib/api-errors";
import { courseAccessUrl, courseSaveSchema } from "@/lib/courses";
import { embedFor } from "@/lib/card-blocks";
import { coverImageUrl } from "@/lib/course-covers";

type Ctx = { params: Promise<{ id: string }> };

async function ownCourse(id: string) {
  const user = await requireUser();
  const workspace = await getActiveWorkspace(user.id);
  if (!workspace) throw new ApiError("Create a workspace first.", 400);
  const course = await prisma.course.findFirst({ where: { id, workspaceId: workspace.id }, select: { id: true, slug: true, workspaceId: true, title: true, description: true, cover: true } });
  if (!course) throw new ApiError("Course not found.", 404);
  return course;
}

/** Saves the course and its whole lesson list, in order. */
export async function PUT(req: Request, { params }: Ctx) {
  try {
    const course = await ownCourse((await params).id);
    const parsed = courseSaveSchema.safeParse(await req.json().catch(() => ({})));
    if (!parsed.success) throw new ApiError(parsed.error.issues[0]?.message ?? "Check the course.", 400);
    const input = parsed.data;
    for (const l of input.lessons) {
      if (l.video && !embedFor(l.video)) throw new ApiError(`“${l.title}”: use a YouTube, Vimeo, Spotify, SoundCloud, Apple Music or TikTok link for the video.`, 400);
    }
    const existing = await prisma.lesson.findMany({ where: { courseId: course.id }, select: { id: true } });
    const known = new Set(existing.map((l) => l.id));
    const keep = input.lessons.filter((l) => l.id && known.has(l.id)).map((l) => l.id!);
    const now = new Date();
    const cover = input.cover ?? course.cover;
    const lessons = await prisma.$transaction(async (tx) => {
      await tx.course.update({ where: { id: course.id }, data: { title: input.title, description: input.description || null, cover } });
      // The product that sells the course follows its name, summary and cover,
      // unless someone gave the product its own.
      const products = { workspaceId: course.workspaceId, accessUrl: courseAccessUrl(course.slug) };
      const summary = (d: string | null) => d?.slice(0, 160) || null;
      if (input.title !== course.title) await tx.product.updateMany({ where: { ...products, title: course.title }, data: { title: input.title } });
      if (summary(input.description) !== summary(course.description)) await tx.product.updateMany({ where: { ...products, subtitle: summary(course.description) }, data: { subtitle: summary(input.description) } });
      if (cover !== course.cover) await tx.product.updateMany({ where: { ...products, OR: [{ coverImage: coverImageUrl(course.cover) }, { coverImage: null }] }, data: { coverImage: coverImageUrl(cover) } });
      await tx.lesson.deleteMany({ where: { courseId: course.id, id: { notIn: keep } } });
      const out: { id: string }[] = [];
      for (const [order, l] of input.lessons.entries()) {
        const data = { title: l.title, order, isLocked: !l.free, content: { body: l.body, video: l.video || null, textOnly: l.textOnly }, updatedAt: now };
        out.push(l.id && known.has(l.id)
          ? await tx.lesson.update({ where: { id: l.id }, data, select: { id: true } })
          : await tx.lesson.create({ data: { ...data, courseId: course.id }, select: { id: true } }));
      }
      return out;
    });
    return NextResponse.json({ ok: true, lessonIds: lessons.map((l) => l.id) });
  } catch (e) {
    return apiError(e);
  }
}

/** Deletes the course and takes its store products off sale. */
export async function DELETE(_req: Request, { params }: Ctx) {
  try {
    const course = await ownCourse((await params).id);
    await prisma.$transaction([
      prisma.product.updateMany({ where: { workspaceId: course.workspaceId, accessUrl: courseAccessUrl(course.slug) }, data: { status: "ARCHIVED" } }),
      prisma.course.delete({ where: { id: course.id } }),
    ]);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return apiError(e);
  }
}
