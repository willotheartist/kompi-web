import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUser, getActiveWorkspace, WORKSPACE_COOKIE } from "@/lib/auth";
import { apiError, ApiError } from "@/lib/api-errors";
import { requireTeamManager } from "@/lib/team";

type Ctx = { params: Promise<{ id: string }> };

async function load(id: string) {
  const user = await requireUser();
  const workspace = await getActiveWorkspace(user.id);
  if (!workspace) throw new ApiError("Create a workspace first.", 400);
  const member = await prisma.workspaceMember.findFirst({ where: { id, workspaceId: workspace.id } });
  if (!member) throw new ApiError("Teammate not found.", 404);
  return { user, workspace, member };
}

/** Changes a teammate's role. */
export async function PATCH(req: Request, { params }: Ctx) {
  try {
    const { user, workspace, member } = await load((await params).id);
    await requireTeamManager(user.id, workspace);
    if (member.userId === user.id) throw new ApiError("Ask another admin or the owner to change your role.", 400);
    const { role } = z.object({ role: z.enum(["admin", "editor"]) }).parse(await req.json().catch(() => ({})));
    await prisma.workspaceMember.update({ where: { id: member.id }, data: { role } });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return apiError(e);
  }
}

/** Removes a teammate, or lets someone leave. */
export async function DELETE(_req: Request, { params }: Ctx) {
  try {
    const { user, workspace, member } = await load((await params).id);
    const leaving = member.userId === user.id;
    if (!leaving) await requireTeamManager(user.id, workspace);
    await prisma.workspaceMember.delete({ where: { id: member.id } });
    const res = NextResponse.json({ ok: true, left: leaving });
    if (leaving) res.cookies.delete(WORKSPACE_COOKIE);
    return res;
  } catch (e) {
    return apiError(e);
  }
}
