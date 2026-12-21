import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { courseCookie, courseSlugFromAccessUrl } from "@/lib/courses";

export const dynamic = "force-dynamic";

/** A course's private link. With an order's token it lets the buyer in, then opens the course. */
export async function GET(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const course = await prisma.course.findUnique({ where: { slug }, select: { id: true, workspaceId: true } });
  if (!course) return new NextResponse("This course isn't available.", { status: 404 });
  const card = await prisma.kCard.findFirst({ where: { workspaceId: course.workspaceId, isPublic: true, slug: { not: null } }, orderBy: { createdAt: "asc" }, select: { slug: true } });
  if (!card?.slug) return new NextResponse("This course isn't available.", { status: 404 });
  const res = NextResponse.redirect(new URL(`/${card.slug}/learn/${slug}`, req.url), { status: 302, headers: { "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" } });
  const token = req.nextUrl.searchParams.get("token");
  if (token && token.length <= 200) {
    const order = await prisma.order.findUnique({ where: { accessToken: token }, select: { status: true, workspaceId: true, product: { select: { accessUrl: true } } } });
    if (order && ["PAID", "FREE"].includes(order.status) && order.workspaceId === course.workspaceId && courseSlugFromAccessUrl(order.product.accessUrl) === slug) {
      res.cookies.set(courseCookie(course.id), token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 400 });
    }
  }
  return res;
}
