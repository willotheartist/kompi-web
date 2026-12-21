import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUser, getActiveWorkspace } from "@/lib/auth";
import { apiError, ApiError } from "@/lib/api-errors";

const body = z.object({ id: z.string().min(1).max(64), subscribed: z.boolean() });

/** Owner unsubscribes or resubscribes someone on their list. */
export async function PATCH(req: Request) {
  try {
    const user = await requireUser();
    const workspace = await getActiveWorkspace(user.id);
    const parsed = body.safeParse(await req.json().catch(() => ({})));
    if (!workspace || !parsed.success) throw new ApiError("Choose a contact.", 400);
    const sub = await prisma.subscriber.findFirst({ where: { id: parsed.data.id, list: { workspaceId: workspace.id } } });
    if (!sub) throw new ApiError("Contact not found.", 404);
    const tags = sub.tags.filter((t) => t !== "unsubscribed");
    await prisma.subscriber.update({ where: { id: sub.id }, data: { tags: parsed.data.subscribed ? tags : [...tags, "unsubscribed"] } });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return apiError(e);
  }
}
