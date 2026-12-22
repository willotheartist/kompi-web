import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser, getActiveWorkspace } from "@/lib/auth";
import { apiError, ApiError } from "@/lib/api-errors";
import { PRODUCT_TYPES, productSetupIssues, slugify } from "@/lib/store";
import { courseAccessUrl, courseContentIssues, courseOfferSchema, readLessonContent } from "@/lib/courses";
import { courseOffers, mainOffer } from "@/lib/courses-server";
import { coverImageUrl } from "@/lib/course-covers";
import { storeHandle } from "@/lib/store-server";

const FREE_BUTTON = "Start free";
const PAID_BUTTON = PRODUCT_TYPES.PAID_LINK.defaultButton;

/** Sets the course's price and puts it on or off sale, creating its store product the first time. */
export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser();
    const workspace = await getActiveWorkspace(user.id);
    if (!workspace) throw new ApiError("Create a workspace first.", 400);
    const { id } = await params;
    const course = await prisma.course.findFirst({ where: { id, workspaceId: workspace.id }, include: { lessons: { orderBy: { order: "asc" } } } });
    if (!course) throw new ApiError("Course not found.", 404);
    const parsed = courseOfferSchema.safeParse(await req.json().catch(() => ({})));
    if (!parsed.success) throw new ApiError(parsed.error.issues[0]?.message ?? "Check the price.", 400);
    const { free, status } = parsed.data;
    const priceCents = free ? 0 : parsed.data.priceCents;
    const type = free ? ("LEAD_MAGNET" as const) : ("PAID_LINK" as const);
    const accessUrl = courseAccessUrl(course.slug);

    const offers = (await courseOffers(workspace.id, [course.slug])).get(course.slug) ?? [];
    const mainId = mainOffer(offers)?.id;
    const product = mainId ? await prisma.product.findUnique({ where: { id: mainId } }) : null;
    const payWhatYouWant = !free && Boolean(product?.payWhatYouWant);

    // A price change on a course that's already on sale has to pass the same checks.
    if (status === "PUBLISHED" || (status === undefined && product?.status === "PUBLISHED")) {
      const issues = [
        ...courseContentIssues({ title: course.title, lessons: course.lessons.map((l) => ({ title: l.title, ...readLessonContent(l.content) })) }),
        ...(await storeHandle(workspace.id) ? [] : ["Publish a Card first"]),
        ...productSetupIssues({ type, title: course.title, priceCents, payWhatYouWant, minPriceCents: product?.minPriceCents, accessUrl }, workspace.connectChargesEnabled),
      ];
      if (issues.length) throw new ApiError(`Before publishing: ${issues.join(", ")}.`, 400);
    }

    if (product) {
      const button = product.buttonLabel;
      await prisma.product.update({
        where: { id: product.id },
        data: {
          type,
          priceCents,
          payWhatYouWant,
          // Keep a button label someone wrote themselves.
          buttonLabel: !button || button === FREE_BUTTON || button === PAID_BUTTON ? (free ? FREE_BUTTON : PAID_BUTTON) : button,
          ...(status ? { status } : {}),
        },
      });
      // Taking a course off sale takes every product that sells it off sale.
      if (status === "DRAFT") await prisma.product.updateMany({ where: { workspaceId: workspace.id, accessUrl, status: "PUBLISHED" }, data: { status: "DRAFT" } });
    } else {
      const count = await prisma.product.count({ where: { workspaceId: workspace.id } });
      if (count >= 200) throw new ApiError("You've reached the product limit for a workspace.", 403);
      const base = slugify(course.title);
      let slug = base;
      for (let i = 2; await prisma.product.findUnique({ where: { workspaceId_slug: { workspaceId: workspace.id, slug } } }); i++) slug = `${base}-${i}`;
      await prisma.product.create({
        data: {
          workspaceId: workspace.id,
          type,
          slug,
          status: status ?? "DRAFT",
          title: course.title,
          subtitle: course.description?.slice(0, 160) || null,
          coverImage: coverImageUrl(course.cover),
          currency: workspace.storeCurrency,
          priceCents,
          accessUrl,
          buttonLabel: free ? FREE_BUTTON : PAID_BUTTON,
        },
      });
    }
    const next = (await courseOffers(workspace.id, [course.slug])).get(course.slug) ?? [];
    return NextResponse.json({ offers: next });
  } catch (e) {
    return apiError(e);
  }
}
