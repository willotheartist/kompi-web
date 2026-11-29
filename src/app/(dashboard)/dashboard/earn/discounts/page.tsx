import { requireUser, getActiveWorkspace } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { DiscountsClient } from "@/components/store/discounts-client";

export const dynamic = "force-dynamic";
export const metadata = { title: "Discounts" };

export default async function DiscountsPage() {
  const user = await requireUser();
  const workspace = await getActiveWorkspace(user.id);
  if (!workspace) return null;
  const [discounts, products, usage] = await Promise.all([
    prisma.storeDiscount.findMany({ where: { workspaceId: workspace.id }, orderBy: { createdAt: "desc" } }),
    prisma.product.findMany({ where: { workspaceId: workspace.id, status: { not: "ARCHIVED" }, type: { not: "LEAD_MAGNET" } }, select: { id: true, title: true }, orderBy: { createdAt: "desc" } }),
    // What each code has done: orders, money brought in and money saved for buyers.
    prisma.order.groupBy({ by: ["discountCode"], where: { workspaceId: workspace.id, status: "PAID", discountCode: { not: null } }, _sum: { amountCents: true, discountCents: true }, _count: { _all: true } }),
  ]);
  const stats = Object.fromEntries(usage.map((u) => [u.discountCode!, { orders: u._count._all, revenueCents: u._sum.amountCents ?? 0, savedCents: u._sum.discountCents ?? 0 }]));
  return (
    <DiscountsClient
      currency={workspace.storeCurrency}
      products={products}
      stats={stats}
      initial={discounts.map((d) => ({ ...d, expiresAt: d.expiresAt?.toISOString() ?? null, createdAt: d.createdAt.toISOString(), updatedAt: d.updatedAt.toISOString() }))}
    />
  );
}
