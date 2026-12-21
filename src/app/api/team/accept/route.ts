import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUser, WORKSPACE_COOKIE } from "@/lib/auth";
import { apiError, ApiError } from "@/lib/api-errors";
import { rateLimit } from "@/lib/rate-limit";
import { findInvite, TEAM_LIMITS } from "@/lib/team";

/** Joins the workspace named in an invite, if the invite was sent to this person's email. */
export async function POST(req: Request) {
  try {
    const user = await requireUser();
    await rateLimit("team-accept", user.id, 20, 3600);
    const { token } = z.object({ token: z.string().min(10).max(100) }).parse(await req.json().catch(() => ({})));
    const invite = await findInvite(token);
    if (!invite) throw new ApiError("This invite has expired or was already used. Ask for a new one.", 404);
    if (invite.email !== user.email.toLowerCase()) throw new ApiError(`This invite is for ${invite.email}. Sign in with that email to accept it.`, 403);
    if (invite.workspace.ownerId !== user.id) {
      const count = await prisma.workspaceMember.count({ where: { workspaceId: invite.workspaceId } });
      if (count >= TEAM_LIMITS.members) throw new ApiError("This team is full. Ask the owner to make room.", 403);
      await prisma.$transaction([
        prisma.workspaceMember.upsert({ where: { workspaceId_userId: { workspaceId: invite.workspaceId, userId: user.id } }, update: {}, create: { workspaceId: invite.workspaceId, userId: user.id, role: invite.role === "admin" ? "admin" : "editor" } }),
        prisma.workspaceInvite.update({ where: { id: invite.id }, data: { acceptedAt: new Date() } }),
      ]);
    }
    const res = NextResponse.json({ ok: true, workspace: invite.workspace.name });
    res.cookies.set(WORKSPACE_COOKIE, invite.workspaceId, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 400 });
    return res;
  } catch (e) {
    return apiError(e);
  }
}
