import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createCard, findOwnedCard } from "@/lib/card-service";
import { cardContentSchema } from "@/lib/card-content";
import { apiError, ApiError } from "@/lib/api-errors";
import { sealLocks } from "@/lib/card-locks";
import type { CardBlock } from "@/lib/card-blocks";
const headers = { "Cache-Control": "private, no-store" };
export async function GET(req: Request) { try { const user = await requireUser(); const cardId = new URL(req.url).searchParams.get("cardId"); return NextResponse.json({ kcard: await findOwnedCard(user.id, cardId) }, { headers }); } catch(e) { return apiError(e); } }
export async function POST(req: Request) { try { const user = await requireUser(); const body = await req.json().catch(() => ({})); const card = await createCard(user.id, typeof body.workspaceId === "string" ? body.workspaceId : null, { title: "My Kompi Card", links: [], socials: [], contact: { enabled: true, buttonLabel: "Get in touch" } }); return NextResponse.json({ kcard: card }, { status: 201, headers }); } catch(e) { return apiError(e); } }
export async function PUT(req: Request) {
 try { const user = await requireUser(); const raw = await req.json(); if (JSON.stringify(raw).length > 3000000) throw new ApiError("That image is too large. Choose a smaller image.", 413);
 const parsed = cardContentSchema.parse(raw);
 const cardId = new URL(req.url).searchParams.get("cardId"); const existing = await findOwnedCard(user.id, cardId);
 // Link codes are stored only as keyed hashes.
 const previous = ((existing?.data ?? {}) as { links?: CardBlock[] }).links;
 const payload = { ...parsed, links: sealLocks(parsed.links as CardBlock[] | undefined, previous) } as Prisma.InputJsonObject;
 const kcard = existing ? await prisma.kCard.update({ where: { id: existing.id }, data: { data: payload } }) : await createCard(user.id, null, payload);
 return NextResponse.json({ ok: true, kcard }, { headers }); } catch(e) { return apiError(e); }
}

export async function DELETE(req: Request) {
  try {
    const user = await requireUser();
    const cardId = new URL(req.url).searchParams.get("cardId");
    if (!cardId) throw new ApiError("Choose a Card to delete.", 400);
    const card = await findOwnedCard(user.id, cardId);
    if (!card) throw new ApiError("Card not found.", 404);
    await prisma.$transaction(async tx => {
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${card.workspaceId || user.id}))`;
      const result = await tx.kCard.deleteMany({ where: { id: card.id, userId: user.id } });
      if (!result.count) throw new ApiError("Card not found.", 404);
    });
    return NextResponse.json({ ok: true }, { headers });
  } catch (error) { return apiError(error); }
}
