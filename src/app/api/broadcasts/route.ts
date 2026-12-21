import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUser, getActiveWorkspace } from "@/lib/auth";
import { apiError, ApiError } from "@/lib/api-errors";
import { safePublicHref } from "@/lib/card-content";
import { BROADCAST_LIMITS, sendBroadcast } from "@/lib/broadcasts";

const body = z.object({
  subject: z.string().trim().min(1, "Add a subject.").max(120),
  body: z.string().trim().min(1, "Write your message.").max(5000),
  buttonLabel: z.string().trim().max(40).optional(),
  buttonUrl: z.string().trim().max(2000).optional(),
  fromName: z.string().trim().max(60).optional(),
  test: z.boolean().optional(),
});

/** Sends a broadcast to every subscribed contact, or a test to the owner. */
export async function POST(req: Request) {
  try {
    const user = await requireUser();
    const workspace = await getActiveWorkspace(user.id);
    if (!workspace) throw new ApiError("Create a workspace first.", 400);
    const parsed = body.safeParse(await req.json().catch(() => ({})));
    if (!parsed.success) throw new ApiError(parsed.error.issues[0]?.message ?? "Check your message.", 400);
    const input = parsed.data;
    const buttonUrl = input.buttonUrl ? safePublicHref(input.buttonUrl) : null;
    if (input.buttonUrl && !buttonUrl) throw new ApiError("Use a web address for the button.", 400);
    const message = { subject: input.subject, body: input.body, buttonLabel: input.buttonLabel || undefined, buttonUrl: buttonUrl ?? undefined };
    const fromName = input.fromName || workspace.name || user.name || "Kompi";

    if (input.test) {
      if (!user.email) throw new ApiError("Your account has no email address.", 400);
      const result = await sendBroadcast(message, fromName, user.email, [{ id: "test", email: user.email }]);
      if (!result.sent) throw new ApiError("The test couldn't be sent. Try again.", 502);
      return NextResponse.json({ ok: true, sent: 1, test: true });
    }

    const since = new Date(Date.now() - 864e5);
    const today = await prisma.engagementEvent.count({ where: { workspaceId: workspace.id, type: "broadcast", createdAt: { gte: since } } });
    if (today >= BROADCAST_LIMITS.perDay) throw new ApiError(`You can send ${BROADCAST_LIMITS.perDay} broadcasts a day. Try again tomorrow.`, 429);

    const subs = await prisma.subscriber.findMany({ where: { list: { workspaceId: workspace.id }, email: { not: null }, NOT: { tags: { has: "unsubscribed" } } }, select: { id: true, email: true }, orderBy: { createdAt: "asc" } });
    const seen = new Set<string>();
    const recipients = subs.filter((s) => s.email && !seen.has(s.email.toLowerCase()) && seen.add(s.email.toLowerCase())).map((s) => ({ id: s.id, email: s.email! }));
    if (!recipients.length) throw new ApiError("No one is subscribed yet.", 400);
    if (recipients.length > BROADCAST_LIMITS.recipients) throw new ApiError(`Broadcasts go to up to ${BROADCAST_LIMITS.recipients.toLocaleString()} people at a time. Contact support to raise this.`, 400);

    const result = await sendBroadcast(message, fromName, user.email ?? null, recipients);
    await prisma.engagementEvent.create({ data: { workspaceId: workspace.id, type: "broadcast", value: input.subject.slice(0, 120), context: { sent: result.sent, failed: result.failed, button: Boolean(message.buttonLabel) } } });
    if (!result.sent) throw new ApiError("The broadcast couldn't be sent. Try again.", 502);
    return NextResponse.json({ ok: true, ...result });
  } catch (e) {
    return apiError(e);
  }
}
