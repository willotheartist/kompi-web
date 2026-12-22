import { prisma } from "./prisma";
import { courseAccessUrl } from "./courses";

export type CourseOffer = { id: string; title: string; status: string; priceCents: number; currency: string; free: boolean; payWhatYouWant: boolean; buyers: number };

/** Store products that sell each course, with how many people got access. */
export async function courseOffers(workspaceId: string, slugs: string[]) {
  const urls = slugs.map(courseAccessUrl);
  const products = urls.length
    ? await prisma.product.findMany({ where: { workspaceId, accessUrl: { in: urls }, status: { not: "ARCHIVED" } }, select: { id: true, title: true, status: true, priceCents: true, currency: true, type: true, payWhatYouWant: true, accessUrl: true }, orderBy: { createdAt: "asc" } })
    : [];
  const counts = products.length
    ? await prisma.order.groupBy({ by: ["productId"], where: { productId: { in: products.map((p) => p.id) }, status: { in: ["PAID", "FREE"] } }, _count: { _all: true } })
    : [];
  const byProduct = new Map(counts.map((c) => [c.productId, c._count._all]));
  const out = new Map<string, CourseOffer[]>();
  for (const slug of slugs) out.set(slug, []);
  for (const p of products) {
    const slug = slugs[urls.indexOf(p.accessUrl ?? "")];
    if (!slug) continue;
    out.get(slug)!.push({ id: p.id, title: p.title, status: p.status, priceCents: p.priceCents, currency: p.currency, free: p.type === "LEAD_MAGNET", payWhatYouWant: p.payWhatYouWant, buyers: byProduct.get(p.id) ?? 0 });
  }
  return out;
}

/** The product the course editor manages: the one on sale, or else the oldest draft. */
export function mainOffer<T extends { status: string }>(offers: T[]): T | undefined {
  return offers.find((o) => o.status === "PUBLISHED") ?? offers[0];
}
