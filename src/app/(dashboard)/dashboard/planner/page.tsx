import { requireUser, getActiveWorkspace } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PLATFORM_IDS, type PlannedPost, type PlatformId } from "@/lib/posts";
import { emailConfigured } from "@/lib/email";
import { PlannerClient } from "@/components/planner/planner-client";
import { CreateWorkspaceEmpty } from "@/components/dashboard/create-workspace-empty";

export const dynamic = "force-dynamic";
export const metadata = { title: "Planner" };

export default async function PlannerPage() {
  const user = await requireUser();
  const workspace = await getActiveWorkspace(user.id);
  if (!workspace) return <CreateWorkspaceEmpty />;
  const rows = await prisma.scheduledPost.findMany({ where: { workspaceId: workspace.id }, orderBy: { scheduledAt: "asc" }, take: 1000 });
  const posts: PlannedPost[] = rows.map((p) => ({
    id: p.id,
    caption: p.caption,
    platforms: p.platforms.filter((x): x is PlatformId => (PLATFORM_IDS as string[]).includes(x)),
    scheduledAt: p.scheduledAt.toISOString(),
    link: p.link ?? "",
    mediaUrl: p.mediaUrl ?? "",
    status: p.status === "posted" ? "posted" : "planned",
  }));
  return <PlannerClient initial={posts} uploadsEnabled={Boolean(process.env.BLOB_READ_WRITE_TOKEN)} digestEmail={emailConfigured() ? user.email : null} />;
}
