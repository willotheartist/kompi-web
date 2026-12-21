import type { Prisma } from "@prisma/client";
import { prisma } from "./prisma";

/**
 * Card messages that belong to a workspace. Older messages were stored against
 * the Card's owner only, so they're matched through the workspace's Cards.
 */
export async function workspaceMessages(workspace: { id: string; ownerId: string }, userId: string): Promise<Prisma.KCardMessageWhereInput> {
  const cards = await prisma.kCard.findMany({ where: { workspaceId: workspace.id }, select: { id: true } });
  const or: Prisma.KCardMessageWhereInput[] = [{ workspaceId: workspace.id }, { workspaceId: null, kcardId: { in: cards.map((c) => c.id) } }];
  if (workspace.ownerId === userId) or.push({ workspaceId: null, ownerId: userId });
  return { OR: or };
}
