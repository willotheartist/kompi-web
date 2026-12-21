import { requireUser, getActiveWorkspace, workspaceRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { TEAM_LIMITS } from "@/lib/team";
import { emailConfigured } from "@/lib/email";
import { TeamClient } from "@/components/team/team-client";

export const dynamic = "force-dynamic";
export const metadata = { title: "Team" };

export default async function TeamPage() {
  const user = await requireUser();
  const workspace = await getActiveWorkspace(user.id);
  if (!workspace) return null;
  const [role, owner, members, invites] = await Promise.all([
    workspaceRole(user.id, workspace),
    prisma.user.findUnique({ where: { id: workspace.ownerId }, select: { name: true, email: true, image: true } }),
    prisma.workspaceMember.findMany({ where: { workspaceId: workspace.id }, orderBy: { createdAt: "asc" }, include: { user: { select: { id: true, name: true, email: true, image: true } } } }),
    prisma.workspaceInvite.findMany({ where: { workspaceId: workspace.id, acceptedAt: null, expiresAt: { gt: new Date() } }, orderBy: { createdAt: "desc" }, select: { id: true, email: true, role: true, expiresAt: true } }),
  ]);
  return (
    <TeamClient
      workspaceName={workspace.name}
      me={user.id}
      myRole={role ?? "editor"}
      limit={TEAM_LIMITS.members}
      emailOn={emailConfigured()}
      owner={{ name: owner?.name ?? null, email: owner?.email ?? "", image: owner?.image ?? null, userId: workspace.ownerId }}
      members={members.map((m) => ({ id: m.id, userId: m.userId, role: m.role === "admin" ? "admin" : "editor", name: m.user.name, email: m.user.email, image: m.user.image }))}
      invites={invites.map((i) => ({ id: i.id, email: i.email, role: i.role === "admin" ? "admin" : "editor", expiresAt: i.expiresAt.toISOString() }))}
    />
  );
}
