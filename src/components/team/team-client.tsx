"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import { Check, ChevronDown, Copy, Crown, Loader2, LogOut, Mail, Send, ShieldCheck, Trash2, UserPlus, Users } from "lucide-react";
import { EASE, buttonStyles } from "@/components/dashboard/ui";
import { cn } from "@/lib/utils";

type Role = "admin" | "editor";
type Person = { name: string | null; email: string; image: string | null };
type Member = Person & { id: string; userId: string; role: Role };
type Invite = { id: string; email: string; role: Role; expiresAt: string };
type Props = { workspaceName: string; me: string; myRole: "owner" | "admin" | "editor"; limit: number; emailOn: boolean; owner: Person & { userId: string }; members: Member[]; invites: Invite[] };

const ROLE_HELP: Record<Role, string> = { admin: "Everything, plus inviting and removing people", editor: "Cards, QR codes, links, store, courses and contacts" };

function Avatar({ p }: { p: Person }) {
  return p.image ? <img src={p.image} alt="" className="size-10 shrink-0 rounded-full object-cover" /> : <span className="grid size-10 shrink-0 place-items-center rounded-full border border-[#E3E5E7] bg-[#F8F9FA] text-[14px] font-semibold text-[#3C4045]">{(p.name || p.email).slice(0, 1).toUpperCase()}</span>;
}

function RoleSelect({ value, onChange, disabled }: { value: Role; onChange: (r: Role) => void; disabled?: boolean }) {
  return (
    <span className="relative inline-flex">
      <select aria-label="Role" disabled={disabled} value={value} onChange={(e) => onChange(e.target.value as Role)} className="h-9 appearance-none rounded-[9px] border border-[#E3E5E7] bg-white pl-3 pr-8 text-[13.5px] font-medium text-[#151619] outline-none transition-colors hover:border-[#CDD1D7] focus:border-[#80858C] disabled:opacity-60">
        <option value="editor">Editor</option>
        <option value="admin">Admin</option>
      </select>
      <ChevronDown size={14} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[#80858C]" />
    </span>
  );
}

export function TeamClient({ workspaceName, me, myRole, limit, emailOn, owner, members: initialMembers, invites: initialInvites }: Props) {
  const [members, setMembers] = useState(initialMembers);
  const [invites, setInvites] = useState(initialInvites);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role>("editor");
  const [busy, setBusy] = useState<string | null>(null);
  const [lastLink, setLastLink] = useState<{ email: string; url: string; emailed: boolean } | null>(null);
  const manager = myRole === "owner" || myRole === "admin";
  const used = members.length + invites.length;

  async function invite(e: React.FormEvent) {
    e.preventDefault();
    setBusy("invite");
    try {
      const res = await fetch("/api/team/invites", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, role }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Couldn't send the invite.");
      setInvites((xs) => [data.invite, ...xs.filter((x) => x.email !== data.invite.email)]);
      setLastLink({ email: data.invite.email, url: data.url, emailed: data.emailed });
      setEmail("");
      toast.success(data.emailed ? `Invite sent to ${data.invite.email}` : "Invite created. Copy the link to share it.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Couldn't send the invite.");
    } finally {
      setBusy(null);
    }
  }

  async function call(key: string, url: string, init: RequestInit, done: () => void) {
    setBusy(key);
    const res = await fetch(url, init);
    const data = await res.json().catch(() => ({}));
    setBusy(null);
    if (!res.ok) return toast.error(data.error || "Something went wrong.");
    done();
  }

  return (
    <div className="space-y-5">
      <section className="rounded-[16px] border border-[#E3E5E7] bg-white">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EDEEF0] px-5 py-4 sm:px-6">
          <div>
            <h2 className="flex items-center gap-2 text-[16px] font-medium tracking-[-0.02em]">
              <Users size={17} className="text-[#80858C]" /> {workspaceName}
            </h2>
            <p className="mt-0.5 text-[13px] text-[#80858C]">
              Teammates work on this workspace with you. Billing and payouts stay with the owner. {used}/{limit} seats used.
            </p>
          </div>
        </header>

        {manager && (
          <form onSubmit={invite} className="border-b border-[#EDEEF0] px-5 py-5 sm:px-6">
            <div className="flex flex-col gap-2 sm:flex-row">
              <label className="relative min-w-0 flex-1">
                <span className="sr-only">Email</span>
                <Mail size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#A2A6AC]" />
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="teammate@email.com" className="h-11 w-full rounded-[10px] border border-[#E3E5E7] bg-white pl-9 pr-3 text-[15px] outline-none transition-colors placeholder:text-[#A2A6AC] focus:border-[#80858C]" />
              </label>
              <div className="flex gap-2">
                <span className="relative inline-flex">
                  <select aria-label="Role for the invite" value={role} onChange={(e) => setRole(e.target.value as Role)} className="h-11 appearance-none rounded-[10px] border border-[#E3E5E7] bg-white pl-3 pr-9 text-[14px] font-medium outline-none focus:border-[#80858C]">
                    <option value="editor">Editor</option>
                    <option value="admin">Admin</option>
                  </select>
                  <ChevronDown size={15} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#80858C]" />
                </span>
                <button type="submit" disabled={busy === "invite" || used >= limit} className={buttonStyles.primary}>
                  {busy === "invite" ? <Loader2 size={16} className="animate-spin" /> : <UserPlus size={16} />} Invite
                </button>
              </div>
            </div>
            <p className="mt-2 text-[12.5px] text-[#80858C]">{ROLE_HELP[role]}.{!emailOn && " Email isn't set up on this server, so share the invite link yourself."}</p>
            <AnimatePresence>
              {lastLink && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.25, ease: EASE }} className="overflow-hidden">
                  <div className="mt-3 flex items-center gap-2 rounded-[12px] border border-[#E3E5E7] bg-[#FAFAFB] p-2 pl-3">
                    <Send size={15} className="shrink-0 text-[#80858C]" />
                    <span className="min-w-0 flex-1 truncate text-[13px] text-[#3C4045]">
                      {lastLink.emailed ? `Emailed to ${lastLink.email}. ` : ""}Link for {lastLink.email}, valid 7 days
                    </span>
                    <button type="button" onClick={() => navigator.clipboard.writeText(lastLink.url).then(() => toast.success("Link copied"), () => toast.error("Couldn't copy"))} className="inline-flex h-8 items-center gap-1.5 rounded-[8px] border border-[#E3E5E7] bg-white px-2.5 text-[13px] font-medium">
                      <Copy size={13} /> Copy link
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </form>
        )}

        <ul className="divide-y divide-[#EDEEF0]">
          <li className="flex items-center gap-3 px-5 py-4 sm:px-6">
            <Avatar p={owner} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[14.5px] font-medium text-[#151619]">
                {owner.name || owner.email} {owner.userId === me && <span className="font-normal text-[#80858C]">(you)</span>}
              </p>
              <p className="truncate text-[13px] text-[#80858C]">{owner.email}</p>
            </div>
            <span className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[#E3E5E7] px-3 text-[12.5px] font-medium text-[#3C4045]">
              <Crown size={13} /> Owner
            </span>
          </li>
          <AnimatePresence initial={false}>
            {members.map((m) => (
              <motion.li key={m.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.2, ease: EASE }} className="flex flex-wrap items-center gap-3 px-5 py-4 sm:px-6">
                <Avatar p={m} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14.5px] font-medium text-[#151619]">
                    {m.name || m.email} {m.userId === me && <span className="font-normal text-[#80858C]">(you)</span>}
                  </p>
                  <p className="truncate text-[13px] text-[#80858C]">{m.email}</p>
                </div>
                {manager && m.userId !== me ? (
                  <>
                    <RoleSelect
                      value={m.role}
                      disabled={busy === m.id}
                      onChange={(r) => call(m.id, `/api/team/members/${m.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ role: r }) }, () => setMembers((xs) => xs.map((x) => (x.id === m.id ? { ...x, role: r } : x))))}
                    />
                    <button type="button" aria-label={`Remove ${m.email}`} disabled={busy === m.id} onClick={() => call(m.id, `/api/team/members/${m.id}`, { method: "DELETE" }, () => setMembers((xs) => xs.filter((x) => x.id !== m.id)))} className={cn(buttonStyles.icon, "hover:text-[#9B3E35]")}>
                      {busy === m.id ? <Loader2 size={15} className="animate-spin" /> : <Trash2 size={15} />}
                    </button>
                  </>
                ) : (
                  <span className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[#E3E5E7] px-3 text-[12.5px] font-medium text-[#3C4045]">
                    {m.role === "admin" ? <ShieldCheck size={13} /> : <Check size={13} />} {m.role === "admin" ? "Admin" : "Editor"}
                  </span>
                )}
                {m.userId === me && (
                  <button type="button" disabled={busy === m.id} onClick={() => call(m.id, `/api/team/members/${m.id}`, { method: "DELETE" }, () => window.location.assign("/dashboard"))} className={cn(buttonStyles.ghost, "hover:text-[#9B3E35]")}>
                    <LogOut size={15} /> Leave
                  </button>
                )}
              </motion.li>
            ))}
            {invites.map((i) => (
              <motion.li key={i.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.2, ease: EASE }} className="flex items-center gap-3 px-5 py-4 sm:px-6">
                <span className="grid size-10 shrink-0 place-items-center rounded-full border border-dashed border-[#CDD1D7] text-[#A2A6AC]">
                  <Mail size={16} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14.5px] text-[#3C4045]">{i.email}</p>
                  <p className="text-[13px] text-[#80858C]">
                    Invited as {i.role === "admin" ? "admin" : "editor"} · expires {new Date(i.expiresAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
                  </p>
                </div>
                {manager && (
                  <button type="button" disabled={busy === i.id} onClick={() => call(i.id, `/api/team/invites/${i.id}`, { method: "DELETE" }, () => setInvites((xs) => xs.filter((x) => x.id !== i.id)))} className={buttonStyles.ghost}>
                    {busy === i.id ? <Loader2 size={15} className="animate-spin" /> : null} Cancel invite
                  </button>
                )}
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </section>

      {!manager && <p className="px-1 text-[13px] text-[#80858C]">Only the owner or an admin can invite or remove people.</p>}
    </div>
  );
}
