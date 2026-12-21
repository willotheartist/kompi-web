import { requireUser, getActiveWorkspace } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { BROADCAST_LIMITS } from "@/lib/broadcasts";
import { emailConfigured } from "@/lib/email";
import { BroadcastsClient } from "@/components/broadcasts/broadcasts-client";
import { CreateWorkspaceEmpty } from "@/components/dashboard/create-workspace-empty";

export const dynamic = "force-dynamic";
export const metadata = { title: "Broadcasts" };

export default async function BroadcastsPage() {
  const user = await requireUser();
  const workspace = await getActiveWorkspace(user.id);
  if (!workspace) return <CreateWorkspaceEmpty />;
  const [subs, history, card] = await Promise.all([
    prisma.subscriber.findMany({ where: { list: { workspaceId: workspace.id }, email: { not: null }, NOT: { tags: { has: "unsubscribed" } } }, select: { email: true } }),
    prisma.engagementEvent.findMany({ where: { workspaceId: workspace.id, type: "broadcast" }, orderBy: { createdAt: "desc" }, take: 20, select: { id: true, value: true, context: true, createdAt: true } }),
    prisma.kCard.findFirst({ where: { userId: user.id, workspaceId: workspace.id }, orderBy: { createdAt: "asc" }, select: { data: true } }),
  ]);
  const audience = new Set(subs.map((s) => s.email!.toLowerCase())).size;
  const defaultFrom = ((card?.data ?? {}) as { title?: string }).title || user.name || workspace.name;
  return (
    <BroadcastsClient
      audience={audience}
      defaultFrom={defaultFrom}
      ownerEmail={user.email ?? ""}
      configured={emailConfigured()}
      limits={BROADCAST_LIMITS}
      history={history.map((h) => ({ id: h.id, subject: h.value ?? "", sentAt: h.createdAt.toISOString(), sent: Number((h.context as { sent?: number } | null)?.sent ?? 0) }))}
    />
  );
}
