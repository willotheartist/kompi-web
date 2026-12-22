import { requireUser, getActiveWorkspace } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { courseOffers, mainOffer } from "@/lib/courses-server";
import { readCover } from "@/lib/course-covers";
import { formatMoney } from "@/lib/store";
import { CoursesClient } from "@/components/courses/courses-client";
import { CreateWorkspaceEmpty } from "@/components/dashboard/create-workspace-empty";

export const dynamic = "force-dynamic";
export const metadata = { title: "Courses" };

export default async function CoursesPage() {
  const user = await requireUser();
  const workspace = await getActiveWorkspace(user.id);
  if (!workspace) return <CreateWorkspaceEmpty />;
  const courses = await prisma.course.findMany({ where: { workspaceId: workspace.id }, orderBy: { updatedAt: "desc" }, select: { id: true, slug: true, title: true, cover: true, updatedAt: true, _count: { select: { lessons: true } } } });
  const offers = await courseOffers(workspace.id, courses.map((c) => c.slug));
  return (
    <CoursesClient
      courses={courses.map((c) => {
        const o = offers.get(c.slug) ?? [];
        const main = mainOffer(o);
        return {
          id: c.id,
          title: c.title,
          cover: readCover(c.cover),
          lessons: c._count.lessons,
          students: o.reduce((n, p) => n + p.buyers, 0),
          live: o.some((p) => p.status === "PUBLISHED"),
          price: main ? (main.free ? "Free" : formatMoney(main.priceCents, main.currency)) : null,
        };
      })}
    />
  );
}
