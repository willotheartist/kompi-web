import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser, getActiveWorkspace } from "@/lib/auth";
import { apiError, ApiError } from "@/lib/api-errors";
import { POST_LIMITS, postSchema } from "@/lib/posts";

/** Plans a new post. */
export async function POST(req: Request) {
  try {
    const user = await requireUser();
    const workspace = await getActiveWorkspace(user.id);
    if (!workspace) throw new ApiError("Create a workspace first.", 400);
    const parsed = postSchema.safeParse(await req.json().catch(() => ({})));
    if (!parsed.success) throw new ApiError(parsed.error.issues[0]?.message ?? "Check the post.", 400);
    const count = await prisma.scheduledPost.count({ where: { workspaceId: workspace.id } });
    if (count >= POST_LIMITS.perWorkspace) throw new ApiError("You've planned the most posts a workspace can hold. Delete some old ones first.", 403);
    const p = parsed.data;
    const post = await prisma.scheduledPost.create({
      data: { workspaceId: workspace.id, caption: p.caption, platforms: p.platforms, scheduledAt: new Date(p.scheduledAt), link: p.link || null, mediaUrl: p.mediaUrl || null, status: p.status ?? "planned" },
      select: { id: true },
    });
    return NextResponse.json({ id: post.id }, { status: 201 });
  } catch (e) {
    return apiError(e);
  }
}
