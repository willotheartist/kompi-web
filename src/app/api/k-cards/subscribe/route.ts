import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { apiError, ApiError } from "@/lib/api-errors";
import { rateLimit, requestIp } from "@/lib/rate-limit";
import { isScheduledLive, type CardBlock } from "@/lib/card-blocks";

const body = z.object({
  slug: z.string().min(1).max(100),
  blockId: z.string().min(1).max(128),
  email: z.string().trim().toLowerCase().email().max(254),
  phone: z.string().trim().max(40).regex(/^[+\d ()-]*$/).optional(),
});

/** A visitor joins a Card owner's list through a sign-up block. */
export async function POST(req: Request) {
  try {
    const parsed = body.safeParse(await req.json().catch(() => ({})));
    if (!parsed.success) throw new ApiError("Enter a valid email address.", 400);
    const { slug, blockId, email, phone } = parsed.data;
    await rateLimit("card-subscribe", requestIp(req), 10, 3600);

    const card = await prisma.kCard.findFirst({ where: { slug, isPublic: true, user: { bannedAt: null } }, select: { workspaceId: true, data: true } });
    const block = ((card?.data ?? {}) as { links?: CardBlock[] }).links?.find((b) => b.id === blockId);
    if (!card?.workspaceId || !block || (block.kind !== "signup" && block.kind !== "drop") || block.enabled === false || block.archived || !isScheduledLive(block)) throw new ApiError("This form isn't available.", 404);
    // Drop entries are tagged with the drop, so the owner can see who entered which one.
    const tag = block.kind === "drop" ? `drop:${block.id}` : null;

    const list = (await prisma.subscriberList.findFirst({ where: { workspaceId: card.workspaceId }, orderBy: { createdAt: "asc" } }))
      ?? (await prisma.subscriberList.create({ data: { workspaceId: card.workspaceId, name: "Default list" } }));
    const existing = await prisma.subscriber.findFirst({ where: { listId: list.id, email } });
    if (existing) {
      // Signing up again re-subscribes and fills in a missing phone number.
      const tags = existing.tags.filter((t) => t !== "unsubscribed");
      await prisma.subscriber.update({ where: { id: existing.id }, data: { tags: tag && !tags.includes(tag) ? [...tags, tag] : tags, ...(phone && !existing.phone ? { phone } : {}) } });
    } else {
      await prisma.subscriber.create({ data: { listId: list.id, email, phone: phone || null, sourceSlug: slug, sourceType: "kcard", tags: tag ? [tag] : [] } });
    }
    return NextResponse.json({ ok: true });
  } catch (e) {
    return apiError(e);
  }
}
