import { createHash, randomBytes } from "node:crypto";
import { prisma } from "./prisma";
import { ApiError } from "./api-errors";
import { workspaceRole } from "./auth";
import { appUrl } from "./urls";
import { escapeHtml, sendEmail, emailConfigured } from "./email";

export const TEAM_LIMITS = { members: 10, inviteDays: 7 } as const;
export const ROLE_LABELS = { owner: "Owner", admin: "Admin", editor: "Editor" } as const;

export const hashInviteToken = (token: string) => createHash("sha256").update(token).digest("hex");
export const inviteUrl = (token: string) => appUrl(`/invite/${token}`);

/** Owners and admins manage the team; editors don't. */
export async function requireTeamManager(userId: string, workspace: { id: string; ownerId: string }) {
  const role = await workspaceRole(userId, workspace);
  if (role !== "owner" && role !== "admin") throw new ApiError("Only the owner or an admin can manage the team.", 403);
  return role;
}

/** Creates an invite and emails it. Returns the link too, so it can be shared another way. */
export async function createInvite(workspace: { id: string; name: string; ownerId: string }, inviter: { id: string; name: string | null; email: string }, email: string, role: "admin" | "editor") {
  const lower = email.trim().toLowerCase();
  const [members, pending, existingUser] = await Promise.all([
    prisma.workspaceMember.count({ where: { workspaceId: workspace.id } }),
    prisma.workspaceInvite.count({ where: { workspaceId: workspace.id, acceptedAt: null, expiresAt: { gt: new Date() } } }),
    prisma.user.findUnique({ where: { email: lower }, select: { id: true } }),
  ]);
  if (members + pending >= TEAM_LIMITS.members) throw new ApiError(`A workspace can have up to ${TEAM_LIMITS.members} teammates.`, 403);
  if (existingUser?.id === workspace.ownerId) throw new ApiError("That's the workspace owner.", 400);
  if (existingUser && (await prisma.workspaceMember.findUnique({ where: { workspaceId_userId: { workspaceId: workspace.id, userId: existingUser.id } } }))) throw new ApiError("They're already on the team.", 409);
  // A new invite to the same address replaces any open one.
  await prisma.workspaceInvite.deleteMany({ where: { workspaceId: workspace.id, email: lower, acceptedAt: null } });
  const token = randomBytes(24).toString("base64url");
  const invite = await prisma.workspaceInvite.create({
    data: { workspaceId: workspace.id, email: lower, role, tokenHash: hashInviteToken(token), invitedById: inviter.id, expiresAt: new Date(Date.now() + TEAM_LIMITS.inviteDays * 864e5) },
    select: { id: true, email: true, role: true, expiresAt: true },
  });
  const url = inviteUrl(token);
  let emailed = false;
  if (emailConfigured()) {
    const who = escapeHtml(inviter.name || inviter.email);
    const ws = escapeHtml(workspace.name);
    try {
      await sendEmail({
        to: lower,
        subject: `${inviter.name || inviter.email} invited you to ${workspace.name} on Kompi`,
        html: `<div style="font-family:system-ui,-apple-system,sans-serif;max-width:520px;margin:0 auto;padding:24px;color:#151619">
<h1 style="margin:0 0 10px;font-size:22px;letter-spacing:-0.02em">Join ${ws} on Kompi</h1>
<p style="margin:0 0 20px;font-size:15px;line-height:1.55;color:#3C4045">${who} invited you to work on their Cards, QR codes, links and store as ${role === "admin" ? "an admin" : "an editor"}.</p>
<p style="margin:0 0 20px"><a href="${escapeHtml(url)}" style="display:inline-block;padding:12px 20px;border-radius:10px;background:#151619;color:#fff;text-decoration:none;font-size:15px">Accept invite</a></p>
<p style="margin:0;font-size:12.5px;color:#80858C">The link works for ${TEAM_LIMITS.inviteDays} days, for ${escapeHtml(lower)} only. If you weren't expecting it, ignore this email.</p></div>`,
        text: `${inviter.name || inviter.email} invited you to ${workspace.name} on Kompi.\n\nAccept: ${url}\n\nThe link works for ${TEAM_LIMITS.inviteDays} days.`,
      });
      emailed = true;
    } catch {
      emailed = false;
    }
  }
  return { invite: { ...invite, expiresAt: invite.expiresAt.toISOString() }, url, emailed };
}

/** Looks up an open invite from the token in its link. */
export async function findInvite(token: string) {
  if (!token || token.length > 100) return null;
  const invite = await prisma.workspaceInvite.findUnique({ where: { tokenHash: hashInviteToken(token) }, include: { workspace: { select: { id: true, name: true, ownerId: true, owner: { select: { name: true, email: true } } } } } });
  if (!invite || invite.acceptedAt || invite.expiresAt < new Date()) return null;
  return invite;
}
