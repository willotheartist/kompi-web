import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requestIp, rateLimit } from "@/lib/rate-limit";
import { apiError } from "@/lib/api-errors";
import { visitContext } from "@/lib/card-tracking";

/** Logs one view of a public Card with its source, country and device. */
export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const slug = body?.slug;
    if (typeof slug !== "string" || slug.length > 100) return new NextResponse(null, { status: 400 });
    if (/bot|crawl|spider|preview|facebookexternalhit|slackbot|discordbot|whatsapp/i.test(req.headers.get("user-agent") || "")) return NextResponse.json({ ok: true });
    await rateLimit(`card-view:${slug}`, requestIp(req), 30, 86400);
    const card = await prisma.kCard.findFirst({ where: { slug, isPublic: true, user: { bannedAt: null } }, select: { id: true, workspaceId: true } });
    if (card?.workspaceId) {
      await prisma.engagementEvent.create({ data: { workspaceId: card.workspaceId, type: "card_view", value: card.id, context: visitContext(req, body, card.id) } });
    }
    return NextResponse.json({ ok: true });
  } catch (e) {
    return apiError(e);
  }
}
