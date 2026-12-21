import { getServerSession, type NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import { redirect } from "next/navigation";
import { cache } from "react";
import { cookies } from "next/headers";
import type { Prisma } from "@prisma/client";
import { ApiError } from "./api-errors";
import bcrypt from "bcryptjs";
import { prisma } from "./prisma";
import { rateLimit } from "./rate-limit";
import { safeReturnPath } from "./urls";

if (process.env.VERCEL_ENV === "preview" && process.env.VERCEL_URL) process.env.NEXTAUTH_URL = `https://${process.env.VERCEL_URL}`;

export const authOptions: NextAuthOptions = {
  providers: [
    ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET ? [GoogleProvider({ clientId: process.env.GOOGLE_CLIENT_ID, clientSecret: process.env.GOOGLE_CLIENT_SECRET })] : []),
    CredentialsProvider({ name: "Email and password", credentials: { email: { label: "Email", type: "email" }, password: { label: "Password", type: "password" } },
      async authorize(credentials, req) {
        const email = credentials?.email?.trim().toLowerCase();
        const password = credentials?.password || "";
        if (!email || !password || password.length > 128) return null;
        const ip = String(req.headers?.["x-forwarded-for"] || "unknown").split(",")[0];
        await rateLimit("login-ip", ip, 50);
        await rateLimit("login-email", email, 10);
        const user = await prisma.user.findUnique({ where: { email } });
        if (!user?.passwordHash || user.bannedAt || !await bcrypt.compare(password, user.passwordHash)) return null;
        if (!user.emailVerifiedAt) throw new Error("EmailNotVerified");
        return { id: user.id, email: user.email, name: user.name, image: user.image };
      }
    }),
  ],
  pages: { signIn: "/signin" },
  session: { strategy: "jwt" },
  callbacks: {
    async signIn({ user, account, profile }) {
      const email = user.email?.trim().toLowerCase();
      if (!email) return false;
      const existing = await prisma.user.findUnique({ where: { email } });
      if (existing?.bannedAt) return false;
      if (account?.provider === "google") {
        if (!(profile && "email_verified" in profile && profile.email_verified === true)) return false;
        await prisma.user.upsert({ where: { email }, update: { emailVerifiedAt: new Date() }, create: { email, name: user.name, image: user.image, emailVerifiedAt: new Date() } });
      }
      return true;
    },
    async jwt({ token, user }) {
      if (user?.email) {
        const record = await prisma.user.findUnique({ where: { email: user.email.trim().toLowerCase() } });
        if (record) { token.sub = record.id; token.email = record.email; token.name = record.name; token.picture = record.image; token.sessionVersion = record.sessionVersion; }
      }
      return token;
    },
    async session({ session, token }) {
      const user = token.email ? await prisma.user.findUnique({ where: { email: token.email } }) : null;
      if (!user || user.bannedAt || Number(token.sessionVersion || 0) !== user.sessionVersion) return { ...session, user: undefined };
      session.user = { name: user.name, email: user.email, image: user.image };
      Object.assign(session.user, { id: user.id });
      return session;
    },
    async redirect({ url, baseUrl }) {
      if (url.startsWith("/")) return `${baseUrl}${safeReturnPath(url)}`;
      try { if (new URL(url).origin === new URL(baseUrl).origin) return url; } catch {}
      return `${baseUrl}/dashboard`;
    },
  },
};
export function auth() { return getServerSession(authOptions); }
export const getSession = auth;
// Deduplicated per request: layouts and pages both call these during one render.
export const requireUser = cache(async function requireUser() {
  const session = await auth();
  if (!session?.user?.email) redirect("/signin");
  const user = await prisma.user.findUnique({ where: { email: session.user.email } });
  if (!user || user.bannedAt) redirect("/signin?error=AccessDenied");
  return user;
});
/** Workspaces this person owns or is a team member of. */
export function sharedWith(userId: string): Prisma.WorkspaceWhereInput {
  return { OR: [{ ownerId: userId }, { members: { some: { userId } } }] };
}
export const WORKSPACE_COOKIE = "kompi_ws";
async function chosenWorkspaceId() {
  try {
    return (await cookies()).get(WORKSPACE_COOKIE)?.value ?? null;
  } catch {
    return null;
  }
}
export function getUserWorkspaces(userId: string) { return prisma.workspace.findMany({ where: sharedWith(userId), orderBy: { createdAt: "asc" } }); }
/** The workspace the person is working in: one they named, the one they last switched to, their own, or a team they joined. */
export const getActiveWorkspace = cache(async function getActiveWorkspace(userId: string, workspaceId?: string | null) {
  if (workspaceId) return prisma.workspace.findFirst({ where: { AND: [sharedWith(userId), { OR: [{ id: workspaceId }, { slug: workspaceId }] }] } });
  const chosen = await chosenWorkspaceId();
  if (chosen) {
    const picked = await prisma.workspace.findFirst({ where: { AND: [sharedWith(userId), { id: chosen }] } });
    if (picked) return picked;
  }
  const existing = await prisma.workspace.findFirst({ where: { ownerId: userId }, orderBy: { createdAt: "asc" } });
  if (existing) return existing;
  const joined = await prisma.workspace.findFirst({ where: { members: { some: { userId } } }, orderBy: { createdAt: "asc" } });
  if (joined) return joined;
  return prisma.workspace.upsert({ where: { slug: `ws-${userId}` }, update: {}, create: { name: "My workspace", slug: `ws-${userId}`, ownerId: userId } });
});
export type WorkspaceRole = "owner" | "admin" | "editor";
/** This person's role in a workspace, or null if they have none. */
export async function workspaceRole(userId: string, workspace: { id: string; ownerId: string }): Promise<WorkspaceRole | null> {
  if (workspace.ownerId === userId) return "owner";
  const m = await prisma.workspaceMember.findUnique({ where: { workspaceId_userId: { workspaceId: workspace.id, userId } }, select: { role: true } });
  return m ? (m.role === "admin" ? "admin" : "editor") : null;
}
/** Billing, payouts and deleting stay with the person who owns the workspace. */
export function requireOwner(userId: string, workspace: { ownerId: string }) {
  if (workspace.ownerId !== userId) throw new ApiError("Only the workspace owner can do this.", 403);
}
