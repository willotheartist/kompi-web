import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { cache } from "react";
import { prisma } from "@/lib/prisma";
import { auth, sharedWith } from "@/lib/auth";
import { productLookFromCard } from "@/lib/store-look";
import { courseAccessUrl, courseCookie, courseSlugFromAccessUrl, readLessonContent } from "@/lib/courses";
import { readCover } from "@/lib/course-covers";
import { formatMoney } from "@/lib/store";
import { CoursePlayer, type PlayerLesson } from "@/components/courses/course-player";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ handle: string; course: string }>; searchParams: Promise<{ lesson?: string }> };

const load = cache(async (handle: string, slug: string) => {
  const card = await prisma.kCard.findUnique({ where: { slug: handle, user: { bannedAt: null } }, select: { isPublic: true, data: true, workspaceId: true } });
  if (!card?.isPublic || !card.workspaceId) return null;
  const course = await prisma.course.findFirst({
    where: { slug, workspaceId: card.workspaceId },
    include: { lessons: { orderBy: { order: "asc" } } },
  });
  if (!course) return null;
  return { card, course };
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { handle, course } = await params;
  const found = await load(handle, course);
  if (!found) return { title: "Not found", robots: { index: false } };
  return { title: found.course.title, description: found.course.description?.slice(0, 160) || undefined, robots: { index: false, follow: false } };
}

/** Has this visitor bought the course, or do they run it (owner or team member)? */
async function hasAccess(courseId: string, workspaceId: string, slug: string) {
  const token = (await cookies()).get(courseCookie(courseId))?.value;
  if (token) {
    const order = await prisma.order.findUnique({ where: { accessToken: token }, select: { status: true, workspaceId: true, product: { select: { accessUrl: true } } } });
    if (order && ["PAID", "FREE"].includes(order.status) && order.workspaceId === workspaceId && courseSlugFromAccessUrl(order.product.accessUrl) === slug) return "buyer" as const;
  }
  const session = await auth();
  const email = session?.user?.email;
  if (email) {
    const user = await prisma.user.findUnique({ where: { email }, select: { id: true } });
    if (user && (await prisma.workspace.count({ where: { id: workspaceId, ...sharedWith(user.id) } }))) return "owner" as const;
  }
  return null;
}

export default async function LearnPage({ params, searchParams }: Props) {
  const { handle, course: slug } = await params;
  const { lesson: lessonParam } = await searchParams;
  const found = await load(handle, slug);
  if (!found) notFound();
  const { card, course } = found;
  const access = await hasAccess(course.id, course.workspaceId, course.slug);
  const offer = await prisma.product.findFirst({
    where: { workspaceId: course.workspaceId, status: "PUBLISHED", accessUrl: courseAccessUrl(course.slug) },
    orderBy: { createdAt: "asc" },
    select: { slug: true, priceCents: true, currency: true, type: true },
  });
  // Nothing to show until the course is on sale, unless you own it.
  if (!access && !offer) notFound();

  const data = (card.data ?? {}) as { title?: string; avatarDataUrl?: string | null; theme?: unknown };
  const look = productLookFromCard(data.theme);
  // Locked lessons never reach the browser without access.
  const lessons: PlayerLesson[] = course.lessons.map((l) => {
    const open = Boolean(access) || !l.isLocked;
    const c = readLessonContent(l.content);
    return { id: l.id, title: l.title, free: !l.isLocked, open, body: open ? c.body : "", video: open ? c.video : null };
  });
  const current = lessons.find((l) => l.id === lessonParam) ?? lessons.find((l) => l.open) ?? lessons[0] ?? null;

  return (
    <main className={`min-h-dvh ${look.bodyFont}`} style={look.background}>
      <CoursePlayer
        courseId={course.id}
        title={course.title}
        description={course.description}
        cover={readCover(course.cover)}
        lessons={lessons}
        currentId={current?.id ?? null}
        access={access}
        seller={{ name: data.title || handle, avatar: data.avatarDataUrl ?? null, href: `/${handle}` }}
        offer={offer ? { href: `/${handle}/p/${offer.slug}`, label: offer.type === "LEAD_MAGNET" || offer.priceCents === 0 ? "Get free access" : `Get the course · ${formatMoney(offer.priceCents, offer.currency)}` } : null}
        button={look.button}
        textColor={look.textColor}
      />
    </main>
  );
}
