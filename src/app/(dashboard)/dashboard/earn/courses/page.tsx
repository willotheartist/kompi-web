import { requireUser, getActiveWorkspace } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { courseOffers } from "@/lib/courses-server";
import { CoursesClient } from "@/components/courses/courses-client";
import { CreateWorkspaceEmpty } from "@/components/dashboard/create-workspace-empty";

export const dynamic = "force-dynamic";
export const metadata = { title: "Courses" };

export default async function CoursesPage() {
  const user = await requireUser();
  const workspace = await getActiveWorkspace(user.id);
  if (!workspace) return <CreateWorkspaceEmpty />;
  const courses = await prisma.course.findMany({ where: { workspaceId: workspace.id }, orderBy: { updatedAt: "desc" }, select: { id: true, slug: true, title: true, description: true, updatedAt: true, _count: { select: { lessons: true } } } });
  const offers = await courseOffers(workspace.id, courses.map((c) => c.slug));
  return (
    <CoursesClient
      courses={courses.map((c) => {
        const o = offers.get(c.slug) ?? [];
        return { id: c.id, title: c.title, description: c.description, lessons: c._count.lessons, updatedAt: c.updatedAt.toISOString(), students: o.reduce((n, p) => n + p.buyers, 0), live: o.some((p) => p.status === "PUBLISHED") };
      })}
    />
  );
}
