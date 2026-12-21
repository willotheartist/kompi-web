import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUser, getActiveWorkspace } from "@/lib/auth";
import { apiError, ApiError } from "@/lib/api-errors";
import { PRODUCT_TYPES, slugify } from "@/lib/store";
import { courseAccessUrl } from "@/lib/courses";

const body = z.object({ free: z.boolean().default(false) });

/** Creates a draft store product that gives buyers the course. */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser();
    const workspace = await getActiveWorkspace(user.id);
    if (!workspace) throw new ApiError("Create a workspace first.", 400);
    const { id } = await params;
    const course = await prisma.course.findFirst({ where: { id, workspaceId: workspace.id }, select: { slug: true, title: true, description: true } });
    if (!course) throw new ApiError("Course not found.", 404);
    const { free } = body.parse(await req.json().catch(() => ({})));
    const count = await prisma.product.count({ where: { workspaceId: workspace.id } });
    if (count >= 200) throw new ApiError("You've reached the product limit for a workspace.", 403);
    const type = free ? "LEAD_MAGNET" : "PAID_LINK";
    const base = slugify(course.title);
    let slug = base;
    for (let i = 2; await prisma.product.findUnique({ where: { workspaceId_slug: { workspaceId: workspace.id, slug } } }); i++) slug = `${base}-${i}`;
    const product = await prisma.product.create({
      data: {
        workspaceId: workspace.id,
        type,
        slug,
        title: course.title,
        subtitle: course.description?.slice(0, 160) || null,
        currency: workspace.storeCurrency,
        priceCents: free ? 0 : 2900,
        accessUrl: courseAccessUrl(course.slug),
        buttonLabel: free ? "Start free" : PRODUCT_TYPES.PAID_LINK.defaultButton,
      },
      select: { id: true },
    });
    return NextResponse.json({ id: product.id }, { status: 201 });
  } catch (e) {
    return apiError(e);
  }
}
