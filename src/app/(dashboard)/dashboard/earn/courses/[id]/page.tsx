import { notFound } from "next/navigation";
import { requireUser, getActiveWorkspace } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { readLessonContent } from "@/lib/courses";
import { courseOffers } from "@/lib/courses-server";
import { readCover } from "@/lib/course-covers";
import { storeHandle } from "@/lib/store-server";
import { PUBLIC_PROFILE_URL } from "@/lib/urls";
import { CourseEditor } from "@/components/courses/course-editor";

export const dynamic = "force-dynamic";
export const metadata = { title: "Course" };

export default async function CoursePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser();
  const workspace = await getActiveWorkspace(user.id);
  if (!workspace) notFound();
  const course = await prisma.course.findFirst({ where: { id, workspaceId: workspace.id }, include: { lessons: { orderBy: { order: "asc" } } } });
  if (!course) notFound();
  const [offers, handle] = await Promise.all([courseOffers(workspace.id, [course.slug]), storeHandle(workspace.id)]);
  const card = handle ? await prisma.kCard.findUnique({ where: { slug: handle }, select: { data: true } }) : null;
  const data = (card?.data ?? {}) as { title?: string; avatarDataUrl?: string | null };
  const path = handle ? `/${handle}/learn/${course.slug}` : null;
  return (
    <CourseEditor
      key={course.id}
      course={{
        id: course.id,
        title: course.title,
        description: course.description ?? "",
        cover: readCover(course.cover),
        lessons: course.lessons.map((l) => {
          const c = readLessonContent(l.content);
          return { id: l.id, title: l.title, body: c.body, video: c.video ?? "", textOnly: c.textOnly, free: !l.isLocked };
        }),
      }}
      offers={offers.get(course.slug) ?? []}
      previewPath={path}
      publicUrl={path ? `${PUBLIC_PROFILE_URL}${path}` : null}
      seller={{ name: data.title || user.name || "You", avatar: data.avatarDataUrl ?? user.image ?? null }}
      connectReady={workspace.connectChargesEnabled}
      currency={workspace.storeCurrency}
    />
  );
}
