import type { Prisma } from "@prisma/client";
import { prisma } from "./prisma";
import { ApiError } from "./api-errors";
import { getActiveWorkspace, sharedWith } from "./auth";
import { getPlanLimits, limitMessage } from "./plan-limits";
/** A Card this person made, or one in a workspace they share. With no ID, the active workspace's first Card. */
export async function findOwnedCard(userId: string, cardId?: string | null) {
  if (cardId) {
    const card = await prisma.kCard.findFirst({ where: { id: cardId, OR: [{ userId }, { workspace: sharedWith(userId) }] } });
    if (!card) throw new ApiError("Card not found.", 404);
    return card;
  }
  const workspace = await getActiveWorkspace(userId);
  const inWorkspace = workspace ? await prisma.kCard.findFirst({ where: { workspaceId: workspace.id }, orderBy: { createdAt: "asc" } }) : null;
  return inWorkspace ?? (workspace?.ownerId === userId ? await prisma.kCard.findFirst({ where: { userId }, orderBy: { createdAt: "asc" } }) : null);
}
export async function createCard(userId: string, workspaceId?: string | null, data: Prisma.InputJsonObject = {}) {
  const workspace = await getActiveWorkspace(userId, workspaceId);
  if (!workspace) throw new ApiError("Workspace not found.", 404);
  return prisma.$transaction(async tx => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${workspace.id}))`;
    const count = await tx.kCard.count({ where: { workspaceId: workspace.id } });
    if (count >= getPlanLimits(workspace.plan).kCards) throw new ApiError(limitMessage("kCards", workspace.plan), 402);
    return tx.kCard.create({ data: { userId, workspaceId: workspace.id, isPublic: false, data } });
  });
}
