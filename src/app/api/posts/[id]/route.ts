import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser, getActiveWorkspace } from "@/lib/auth";
import { apiError, ApiError } from "@/lib/api-errors";
import { postSchema } from "@/lib/posts";

type Ctx = { params: Promise<{ id: string }> };

async function ownPost(id: string) {
  const user = await requireUser();
  const workspace = await getActiveWorkspace(user.id);
  if (!workspace) throw new ApiError("Create a workspace first.", 400);
  const post = await prisma.scheduledPost.findFirst({ where: { id, workspaceId: workspace.id }, select: { id: true, scheduledAt: true } });
  if (!post) throw new ApiError("Post not found.", 404);
  return post;
}

/** Edits a post, or just marks it posted. */
export async function PATCH(req: Request, { params }: Ctx) {
  try {
    const post = await ownPost((await params).id);
    const parsed = postSchema.partial().safeParse(await req.json().catch(() => ({})));
    if (!parsed.success) throw new ApiError(parsed.error.issues[0]?.message ?? "Check the post.", 400);
    const p = parsed.data;
    const when = p.scheduledAt ? new Date(p.scheduledAt) : undefined;
    await prisma.scheduledPost.update({
      where: { id: post.id },
      data: {
        ...(p.caption !== undefined && { caption: p.caption }),
        ...(p.platforms !== undefined && { platforms: p.platforms }),
        ...(when && { scheduledAt: when, ...(when.getTime() !== post.scheduledAt.getTime() && { remindedAt: null }) }),
        ...(p.link !== undefined && { link: p.link || null }),
        ...(p.mediaUrl !== undefined && { mediaUrl: p.mediaUrl || null }),
        ...(p.status !== undefined && { status: p.status }),
      },
    });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return apiError(e);
  }
}

export async function DELETE(_req: Request, { params }: Ctx) {
  try {
    const post = await ownPost((await params).id);
    await prisma.scheduledPost.delete({ where: { id: post.id } });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return apiError(e);
  }
}
