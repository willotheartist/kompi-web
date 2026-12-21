import { notFound } from "next/navigation";
import { requireUser, getActiveWorkspace } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { readLessonContent } from "@/lib/courses";
import { courseOffers } from "@/lib/courses-server";
import { storeHandle } from "@/lib/store-server";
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
  return (
    <CourseEditor
      course={{
        id: course.id,
        title: course.title,
        description: course.description ?? "",
        lessons: course.lessons.map((l) => {
          const c = readLessonContent(l.content);
          return { id: l.id, title: l.title, body: c.body, video: c.video ?? "", free: !l.isLocked };
        }),
      }}
      offers={offers.get(course.slug) ?? []}
      previewHref={handle ? `/${handle}/learn/${course.slug}` : null}
    />
  );
}
