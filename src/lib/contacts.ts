import { prisma } from "@/lib/prisma";
import { workspaceMessages } from "@/lib/team-scope";

export type ContactSource = "signup" | "message" | "form" | "list";

export type Contact = {
  key: string;
  name: string | null;
  email: string | null;
  phone: string | null;
  sources: { kind: ContactSource; label: string }[];
  firstSeen: string;
  lastSeen: string;
  /** On the email list and not unsubscribed. */
  subscribed: boolean;
  unsubscribed: boolean;
  subscriberId: string | null;
  messages: number;
};

const SOURCE_LABEL: Record<ContactSource, string> = { signup: "Card sign-up", message: "Card message", form: "Contact form", list: "Email list" };

/**
 * Everyone who has reached this workspace: list subscribers, Card messages and
 * contact form submissions, joined by email (or phone when there's no email).
 */
export async function getContacts(workspace: { id: string; ownerId: string }, userId: string): Promise<Contact[]> {
  const workspaceId = workspace.id;
  const messageScope = await workspaceMessages(workspace, userId);
  const [subs, messages, submissions, cards] = await Promise.all([
    prisma.subscriber.findMany({ where: { list: { workspaceId } }, orderBy: { createdAt: "asc" }, take: 20000 }),
    prisma.kCardMessage.findMany({ where: { AND: [messageScope, { isSpam: false }] }, orderBy: { createdAt: "asc" }, take: 20000, select: { name: true, email: true, phone: true, createdAt: true, kcardId: true } }),
    prisma.contactSubmission.findMany({ where: { form: { workspaceId }, isSpam: false }, orderBy: { createdAt: "asc" }, take: 20000, select: { name: true, email: true, phone: true, createdAt: true, form: { select: { title: true } } } }),
    prisma.kCard.findMany({ where: { workspaceId }, select: { id: true, slug: true, data: true } }),
  ]);
  const cardName = new Map(cards.map((c) => [c.id, ((c.data ?? {}) as { title?: string }).title || c.slug || "your Card"]));
  const cardBySlug = new Map(cards.map((c) => [c.slug ?? "", ((c.data ?? {}) as { title?: string }).title || c.slug || "your Card"]));

  const people = new Map<string, Contact>();
  const touch = (email: string | null, phone: string | null, name: string | null, at: Date, kind: ContactSource, label: string) => {
    const e = email?.trim().toLowerCase() || null;
    const p = phone?.replace(/[^\d+]/g, "") || null;
    const key = e ?? (p ? `tel:${p}` : null);
    if (!key) return null;
    const iso = at.toISOString();
    let c = people.get(key);
    if (!c) {
      c = { key, name: null, email: e, phone: null, sources: [], firstSeen: iso, lastSeen: iso, subscribed: false, unsubscribed: false, subscriberId: null, messages: 0 };
      people.set(key, c);
    }
    if (name?.trim() && !c.name) c.name = name.trim();
    if (phone?.trim() && !c.phone) c.phone = phone.trim();
    if (iso < c.firstSeen) c.firstSeen = iso;
    if (iso > c.lastSeen) c.lastSeen = iso;
    if (!c.sources.some((s) => s.kind === kind && s.label === label)) c.sources.push({ kind, label });
    return c;
  };

  for (const s of subs) {
    const kind: ContactSource = s.sourceType === "kcard" ? "signup" : "list";
    const label = kind === "signup" ? `${SOURCE_LABEL.signup} · ${cardBySlug.get(s.sourceSlug ?? "") ?? s.sourceSlug ?? "Card"}` : SOURCE_LABEL.list;
    const c = touch(s.email, s.phone, null, s.createdAt, kind, label);
    if (!c) continue;
    const off = s.tags.includes("unsubscribed");
    c.subscriberId = s.id;
    c.unsubscribed = off;
    c.subscribed = Boolean(s.email) && !off;
  }
  for (const m of messages) {
    const c = touch(m.email, m.phone, m.name, m.createdAt, "message", `${SOURCE_LABEL.message} · ${cardName.get(m.kcardId) ?? "Card"}`);
    if (c) c.messages += 1;
  }
  for (const f of submissions) {
    const c = touch(f.email, f.phone, f.name, f.createdAt, "form", `${SOURCE_LABEL.form} · ${f.form.title}`);
    if (c) c.messages += 1;
  }
  return [...people.values()].sort((a, b) => b.lastSeen.localeCompare(a.lastSeen));
}
