// src/app/api/k-cards/clicks/route.ts
import { NextRequest, NextResponse } from "next/server";
import { requireUser, sharedWith } from "@/lib/auth";
import { rateLimit, requestIp } from "@/lib/rate-limit";
import { apiError } from "@/lib/api-errors";
import { prisma } from "@/lib/prisma";
import { visitContext } from "@/lib/card-tracking";
import { blockUrls, type CardBlock } from "@/lib/card-blocks";

// POST  /api/k-cards/clicks
// Body: { slug: string; linkId: string; url: string }
export async function POST(req: NextRequest) {
  try {
    await rateLimit("card-click", requestIp(req), 120, 3600);
    const body = (await req.json()) as {
      slug?: string;
      linkId?: string;
      url?: string;
      ref?: string;
      utm?: string;
    };
    const { slug, linkId, url } = body;

    if (!slug || !linkId || !url) {
      return NextResponse.json(
        { error: "Missing required fields (slug, linkId, url)" },
        { status: 400 }
      );
    }

    const kcard = await prisma.kCard.findFirst({
      where: { slug, isPublic: true, user: { bannedAt: null } },
      select: { id: true, data: true, workspaceId: true },
    });

    if (!kcard) {
      return NextResponse.json(
        { error: "Kompi Card not found" },
        { status: 404 }
      );
    }

    const content = kcard.data as { links?: CardBlock[] };
    if (!Array.isArray(content.links) || !content.links.some(l => l.id === linkId && l.enabled && blockUrls(l).some(u => u === url || new URL(/^[a-z][a-z0-9+.-]*:/i.test(u) ? u : `https://${u}`).href === url))) return NextResponse.json({ error: "Link not found" }, { status: 404 });
    const referer = null;
    const userAgent = null;

    await prisma.kCardLinkClick.create({
      data: {
        kcardId: kcard.id,
        linkId,
        url,
        referer,
        userAgent,
      },
    });

    // Source, country and device for Card insights.
    if (kcard.workspaceId) {
      await prisma.engagementEvent.create({ data: { workspaceId: kcard.workspaceId, type: "card_click", value: kcard.id, context: { linkId, ...visitContext(req, body, kcard.id) } } });
    }

    // best-effort – nothing for client to do
    return NextResponse.json({ ok: true });
  } catch (err) {
    return apiError(err);
  }
}

// GET  /api/k-cards/clicks?slug=your-slug
// Response: { data: { linkId: string; totalClicks: number }[] }
export async function GET(req: NextRequest) {
  try {
    const user = await requireUser();
    const { searchParams } = new URL(req.url);
    const slug = searchParams.get("slug");

    if (!slug) {
      return NextResponse.json(
        { error: "Missing slug query parameter" },
        { status: 400 }
      );
    }

    const kcard = await prisma.kCard.findFirst({
      where: { slug, OR: [{ userId: user.id }, { workspace: sharedWith(user.id) }] },
      select: { id: true },
    });

    if (!kcard) {
      return NextResponse.json(
        { error: "Kompi Card not found" },
        { status: 404 }
      );
    }

    const grouped = await prisma.kCardLinkClick.groupBy({
      by: ["linkId"],
      where: {
        kcardId: kcard.id,
      },
      _count: { linkId: true },
    });

    const data = grouped.map((g) => ({
      linkId: g.linkId,
      totalClicks: g._count.linkId,
    }));

    return NextResponse.json({ data });
  } catch (err) {
    return apiError(err);
  }
}
