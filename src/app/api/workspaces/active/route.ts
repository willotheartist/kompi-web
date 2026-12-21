import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser, getActiveWorkspace, WORKSPACE_COOKIE } from "@/lib/auth";
import { apiError, ApiError } from "@/lib/api-errors";

/** Switches which workspace the dashboard shows. */
export async function POST(req: Request) {
  try {
    const user = await requireUser();
    const { workspaceId } = z.object({ workspaceId: z.string().min(1).max(64) }).parse(await req.json().catch(() => ({})));
    const workspace = await getActiveWorkspace(user.id, workspaceId);
    if (!workspace) throw new ApiError("Workspace not found.", 404);
    const res = NextResponse.json({ ok: true });
    res.cookies.set(WORKSPACE_COOKIE, workspace.id, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 400 });
    return res;
  } catch (e) {
    return apiError(e);
  }
}
