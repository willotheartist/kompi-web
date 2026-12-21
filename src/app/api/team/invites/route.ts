import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser, getActiveWorkspace } from "@/lib/auth";
import { apiError, ApiError } from "@/lib/api-errors";
import { rateLimit } from "@/lib/rate-limit";
import { createInvite, requireTeamManager } from "@/lib/team";

const body = z.object({ email: z.string().trim().email("Enter an email address.").max(254), role: z.enum(["admin", "editor"]).default("editor") });

/** Invites someone to the active workspace. */
export async function POST(req: Request) {
  try {
    const user = await requireUser();
    const workspace = await getActiveWorkspace(user.id);
    if (!workspace) throw new ApiError("Create a workspace first.", 400);
    await requireTeamManager(user.id, workspace);
    const parsed = body.safeParse(await req.json().catch(() => ({})));
    if (!parsed.success) throw new ApiError(parsed.error.issues[0]?.message ?? "Check the email.", 400);
    await rateLimit("team-invite", user.id, 30, 86400);
    if (parsed.data.email.toLowerCase() === user.email.toLowerCase()) throw new ApiError("You're already in this workspace.", 400);
    const result = await createInvite(workspace, { id: user.id, name: user.name, email: user.email }, parsed.data.email, parsed.data.role);
    return NextResponse.json(result, { status: 201 });
  } catch (e) {
    return apiError(e);
  }
}
