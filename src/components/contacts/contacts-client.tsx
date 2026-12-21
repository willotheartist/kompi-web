"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import { BellOff, BellRing, Download, FileText, IdCard, Mail, MessageCircle, Phone, Search, Sparkles, Users, type LucideIcon } from "lucide-react";
import type { Contact, ContactSource } from "@/lib/contacts";
import { CountUp, EmptyState, PageHeader, Rise, Stagger, buttonStyles } from "@/components/dashboard/ui";
import { cn } from "@/lib/utils";

type Filter = "all" | "subscribed" | "messaged";
const SOURCE_ICON: Record<ContactSource, LucideIcon> = { signup: IdCard, message: MessageCircle, form: FileText, list: Mail };
const TINTS = ["#E6ECFA", "#E7F0EA", "#FBEEDF", "#FBE4FA", "#F1F2F4"];

function csvEscape(v: unknown) {
  const s = String(v ?? "");
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}
function when(iso: string) {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 864e5);
  if (days < 1) return "Today";
  if (days < 2) return "Yesterday";
  if (days < 30) return `${days} days ago`;
  return new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}

export function ContactsClient({ contacts: initial }: { contacts: Contact[] }) {
  const [contacts, setContacts] = useState(initial);
  const [filter, setFilter] = useState<Filter>("all");
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState<string | null>(null);

  const [monthAgo] = useState(() => Date.now() - 30 * 864e5);
  const stats = {
    total: contacts.length,
    subscribed: contacts.filter((c) => c.subscribed).length,
    fresh: contacts.filter((c) => new Date(c.firstSeen).getTime() >= monthAgo).length,
  };

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return contacts.filter((c) => {
      if (filter === "subscribed" && !c.subscribed) return false;
      if (filter === "messaged" && c.messages === 0) return false;
      if (!needle) return true;
      return [c.name, c.email, c.phone, ...c.sources.map((s) => s.label)].some((v) => v?.toLowerCase().includes(needle));
    });
  }, [contacts, filter, q]);

  function exportCsv() {
    const rows = [["Name", "Email", "Phone", "Subscribed", "Sources", "Messages", "First seen", "Last seen"]];
    shown.forEach((c) => rows.push([c.name ?? "", c.email ?? "", c.phone ?? "", c.subscribed ? "Yes" : c.unsubscribed ? "Unsubscribed" : "No", c.sources.map((s) => s.label).join("; "), String(c.messages), c.firstSeen.slice(0, 10), c.lastSeen.slice(0, 10)]));
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([rows.map((r) => r.map(csvEscape).join(",")).join("\n")], { type: "text/csv;charset=utf-8" }));
    a.download = `kompi-contacts-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  async function setSubscribed(c: Contact, subscribed: boolean) {
    if (!c.subscriberId) return;
    setBusy(c.key);
    try {
      const res = await fetch("/api/contacts/subscriber", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: c.subscriberId, subscribed }) });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || "Couldn't update this contact.");
      setContacts((prev) => prev.map((x) => (x.key === c.key ? { ...x, subscribed, unsubscribed: !subscribed } : x)));
      toast.success(subscribed ? "Subscribed again" : "Unsubscribed");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Couldn't update this contact.");
    } finally {
      setBusy(null);
    }
  }

  const kpis = [
    { label: "Contacts", value: stats.total, icon: Users, tint: "#E6ECFA", color: "#3D5AFE", hint: "Everyone who reached you" },
    { label: "Subscribed", value: stats.subscribed, icon: BellRing, tint: "#E7F0EA", color: "#2F7D55", hint: "On your email list" },
    { label: "New this month", value: stats.fresh, icon: Sparkles, tint: "#FBE4FA", color: "#B24BB0", hint: "First seen in the last 30 days" },
  ];

  return (
    <div>
      <PageHeader
        eyebrow="Audience"
        icon={Users}
        title="Your people, in one place."
        description="Sign-ups from your Cards, people who messaged you and contact form replies. Export them any time."
        actions={<button onClick={exportCsv} disabled={!shown.length} className={buttonStyles.secondary}><Download size={16} /> Export CSV</button>}
      />

      <Stagger className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
        {kpis.map((k) => (
          <Rise key={k.label} className="rounded-[16px] border border-[#E3E5E7] bg-white p-4 sm:p-5">
            <div className="flex items-center gap-2 text-[14px] text-[#696C72]">
              <span className="grid size-7 place-items-center rounded-[8px]" style={{ background: k.tint, color: k.color }}><k.icon size={15} strokeWidth={2} /></span>
              {k.label}
            </div>
            <CountUp value={k.value} className="mt-4 block text-[34px] font-medium leading-none tracking-[-0.05em]" />
            <p className="mt-3 text-[12px] text-[#8A9099]">{k.hint}</p>
          </Rise>
        ))}
      </Stagger>

      {contacts.length === 0 ? (
        <Rise className="mt-4">
          <EmptyState icon={Users} title="No contacts yet">
            Add a Sign-up form to your Card from the Add menu in the Card editor. Sign-ups and messages appear here.
          </EmptyState>
        </Rise>
      ) : (
        <Rise className="mt-4 rounded-[16px] border border-[#E3E5E7] bg-white">
          <div className="flex flex-wrap items-center gap-3 border-b border-[#EDEEF0] px-5 py-4">
            <div className="relative inline-flex rounded-full bg-[#EDEEF0] p-1" role="tablist" aria-label="Filter contacts">
              {(["all", "subscribed", "messaged"] as const).map((f) => (
                <button key={f} role="tab" aria-selected={filter === f} onClick={() => setFilter(f)} className={cn("relative h-9 rounded-full px-3.5 text-[14px] font-medium capitalize transition-colors", filter === f ? "text-[#151619]" : "text-[#5A5E65] hover:text-[#151619]")}>
                  {filter === f && <motion.span layoutId="contacts-filter" className="absolute inset-0 rounded-full border border-[#DCDEE2] bg-white" transition={{ duration: 0.28, ease: [0.2, 0.75, 0.2, 1] }} />}
                  <span className="relative">{f === "all" ? "All" : f === "subscribed" ? "Subscribed" : "Messaged"}</span>
                </button>
              ))}
            </div>
            <label className="ml-auto flex h-10 w-full items-center gap-2 rounded-[10px] border border-[#E3E5E7] px-3 text-[14px] focus-within:border-[#80858C] sm:w-[280px]">
              <Search size={16} className="text-[#A2A6AC]" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, email or source" aria-label="Search contacts" className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-[#A2A6AC]" />
            </label>
          </div>

          {shown.length === 0 ? (
            <p className="px-6 py-10 text-center text-[14px] text-[#80858C]">No contacts match.</p>
          ) : (
            <ul className="divide-y divide-[#F0F1F3]">
              <AnimatePresence initial={false}>
                {shown.slice(0, 500).map((c, i) => (
                  <motion.li key={c.key} layout initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.22, delay: Math.min(i, 12) * 0.02 }} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3.5">
                    <span className="grid size-10 shrink-0 place-items-center rounded-full text-[15px] font-medium text-[#151619]" style={{ background: TINTS[c.key.length % TINTS.length] }}>
                      {(c.name || c.email || "?").slice(0, 1).toUpperCase()}
                    </span>
                    <div className="min-w-0 flex-1 basis-[220px]">
                      <p className="truncate text-[15px] font-medium text-[#151619]">{c.name || c.email || c.phone}</p>
                      <p className="flex flex-wrap items-center gap-x-3 text-[13px] text-[#80858C]">
                        {c.email && c.name && <span className="flex items-center gap-1"><Mail size={12} /> {c.email}</span>}
                        {c.phone && <span className="flex items-center gap-1"><Phone size={12} /> {c.phone}</span>}
                      </p>
                    </div>
                    <div className="flex min-w-0 flex-wrap gap-1.5 basis-[260px]">
                      {c.sources.slice(0, 3).map((s) => {
                        const Icon = SOURCE_ICON[s.kind];
                        return <span key={s.label} className="inline-flex max-w-full items-center gap-1.5 truncate rounded-full border border-[#E3E5E7] px-2.5 py-1 text-[12px] text-[#3C4045]"><Icon size={12} className="shrink-0 text-[#80858C]" /> <span className="truncate">{s.label}</span></span>;
                      })}
                      {c.sources.length > 3 && <span className="rounded-full px-2 py-1 text-[12px] text-[#80858C]">+{c.sources.length - 3}</span>}
                    </div>
                    <span className="w-28 text-[13px] text-[#80858C]" title={new Date(c.lastSeen).toLocaleString()}>{when(c.lastSeen)}</span>
                    {c.subscriberId ? (
                      <button
                        onClick={() => setSubscribed(c, !c.subscribed)}
                        disabled={busy === c.key}
                        className={cn("inline-flex h-9 items-center gap-1.5 rounded-full border px-3 text-[13px] font-medium transition-colors disabled:opacity-50", c.subscribed ? "border-[#CFE3D6] bg-[#EEF5F0] text-[#2F7D55] hover:border-[#9FC7AE]" : "border-[#E3E5E7] text-[#80858C] hover:border-[#CDD1D7] hover:text-[#151619]")}
                        title={c.subscribed ? "Unsubscribe" : "Subscribe again"}
                      >
                        {c.subscribed ? <BellRing size={14} /> : <BellOff size={14} />}
                        {c.subscribed ? "Subscribed" : "Unsubscribed"}
                      </button>
                    ) : (
                      <span className="inline-flex h-9 items-center px-3 text-[13px] text-[#A2A6AC]">Not on list</span>
                    )}
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          )}
          {shown.length > 500 && <p className="border-t border-[#EDEEF0] px-6 py-3 text-[13px] text-[#80858C]">Showing 500 of {shown.length.toLocaleString()}. Export CSV for the full list.</p>}
        </Rise>
      )}
    </div>
  );
}
