import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser, getActiveWorkspace } from "@/lib/auth";
import { apiError, ApiError } from "@/lib/api-errors";
import { requireTeamManager } from "@/lib/team";

/** Cancels an invite that hasn't been accepted. */
export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser();
    const workspace = await getActiveWorkspace(user.id);
    if (!workspace) throw new ApiError("Create a workspace first.", 400);
    await requireTeamManager(user.id, workspace);
    const { id } = await params;
    const result = await prisma.workspaceInvite.deleteMany({ where: { id, workspaceId: workspace.id, acceptedAt: null } });
    if (!result.count) throw new ApiError("Invite not found.", 404);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return apiError(e);
  }
}
