import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiError, ApiError } from "@/lib/api-errors";
import { rateLimit, requestIp } from "@/lib/rate-limit";
import { lockMatches } from "@/lib/card-locks";
import { isScheduledLive, type CardBlock } from "@/lib/card-blocks";
import { safePublicHref } from "@/lib/card-content";

/** Checks a visitor's code for a locked link and, if right, returns where it goes. */
export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const slug = typeof body.slug === "string" ? body.slug.slice(0, 100) : "";
    const blockId = typeof body.blockId === "string" ? body.blockId.slice(0, 128) : "";
    const code = typeof body.code === "string" ? body.code.slice(0, 64) : "";
    if (!slug || !blockId || !code) throw new ApiError("Enter the code.", 400);
    await rateLimit(`card-unlock:${slug}:${blockId}`, requestIp(req), 10, 900);
    const card = await prisma.kCard.findFirst({ where: { slug, isPublic: true, user: { bannedAt: null } }, select: { data: true } });
    const block = ((card?.data ?? {}) as { links?: CardBlock[] }).links?.find((b) => b.id === blockId);
    if (!block || block.enabled === false || block.archived || !isScheduledLive(block) || block.lock?.kind !== "code") throw new ApiError("This link isn't available.", 404);
    if (!lockMatches(block.id, block.lock.hash, code)) throw new ApiError("That code isn't right.", 403);
    const url = safePublicHref(block.url);
    if (!url) throw new ApiError("This link isn't available.", 404);
    return NextResponse.json({ url }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    return apiError(e);
  }
}
