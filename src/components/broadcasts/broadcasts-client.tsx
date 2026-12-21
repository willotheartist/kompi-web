"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import { CheckCircle2, FlaskConical, Loader2, Mail, Megaphone, Send, Users, X } from "lucide-react";
import { EmptyState, PageHeader, Panel, Rise, buttonStyles } from "@/components/dashboard/ui";
import { cn } from "@/lib/utils";

type Props = {
  audience: number;
  defaultFrom: string;
  ownerEmail: string;
  configured: boolean;
  limits: { perDay: number; recipients: number };
  history: { id: string; subject: string; sentAt: string; sent: number }[];
};

const field = "mt-1.5 block w-full rounded-[10px] border border-[#E3E5E7] bg-white px-3 text-[15px] text-[#151619] outline-none transition-colors placeholder:text-[#A2A6AC] focus:border-[#80858C]";

export function BroadcastsClient({ audience, defaultFrom, ownerEmail, configured, limits, history: initialHistory }: Props) {
  const [fromName, setFromName] = useState(defaultFrom);
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [buttonLabel, setButtonLabel] = useState("");
  const [buttonUrl, setButtonUrl] = useState("");
  const [busy, setBusy] = useState<"test" | "send" | null>(null);
  const [confirm, setConfirm] = useState(false);
  const [history, setHistory] = useState(initialHistory);
  const ready = subject.trim() && body.trim() && configured;

  async function send(test: boolean) {
    setBusy(test ? "test" : "send");
    try {
      const res = await fetch("/api/broadcasts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fromName, subject, body, buttonLabel: buttonLabel || undefined, buttonUrl: buttonUrl || undefined, test }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Couldn't send.");
      if (test) {
        toast.success(`Test sent to ${ownerEmail}`);
      } else {
        toast.success(`Sent to ${data.sent.toLocaleString()} ${data.sent === 1 ? "person" : "people"}`);
        setHistory((h) => [{ id: String(Date.now()), subject, sentAt: new Date().toISOString(), sent: data.sent }, ...h]);
        setSubject("");
        setBody("");
        setButtonLabel("");
        setButtonUrl("");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Couldn't send.");
    } finally {
      setBusy(null);
      setConfirm(false);
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Audience"
        icon={Megaphone}
        title="Tell your people."
        description="Email everyone who signed up on your Cards. Each email has its own unsubscribe link, and replies come to you."
        actions={
          <Link href="/contacts" className={buttonStyles.secondary}>
            <Users size={16} /> {audience.toLocaleString()} subscribed
          </Link>
        }
      />

      {!configured && (
        <Rise className="mb-4 rounded-[14px] border border-[#F1D9B5] bg-[#FDF6EC] px-5 py-4 text-[14px] text-[#7A4B12]">Email sending isn&apos;t set up on this server yet, so broadcasts can&apos;t be sent.</Rise>
      )}

      {audience === 0 ? (
        <Rise>
          <EmptyState icon={Mail} title="No subscribers yet" action={<Link href="/dashboard/cards" className={buttonStyles.primary}>Open your Cards</Link>}>
            Add a Sign-up form to a Card from the Add menu in the Card editor. Once people join, you can email them here.
          </EmptyState>
        </Rise>
      ) : (
        <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_420px]">
          <Rise>
            <Panel title="New broadcast" icon={Send}>
              <div className="grid gap-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="text-[13px] font-medium text-[#3C4045]">From<input className={cn(field, "h-11")} value={fromName} maxLength={60} onChange={(e) => setFromName(e.target.value)} /></label>
                  <label className="text-[13px] font-medium text-[#3C4045]">Subject<input className={cn(field, "h-11")} value={subject} maxLength={120} placeholder="New prints are live" onChange={(e) => setSubject(e.target.value)} /></label>
                </div>
                <label className="text-[13px] font-medium text-[#3C4045]">
                  <span className="flex justify-between">Message <span className="font-normal tabular-nums text-[#A2A6AC]">{body.length}/5000</span></span>
                  <textarea className={cn(field, "min-h-[220px] resize-y py-3 leading-relaxed")} value={body} maxLength={5000} placeholder={"Hi everyone,\n\nThe new collection is out today…"} onChange={(e) => setBody(e.target.value)} />
                </label>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="text-[13px] font-medium text-[#3C4045]">Button text (optional)<input className={cn(field, "h-11")} value={buttonLabel} maxLength={40} placeholder="Shop the collection" onChange={(e) => setButtonLabel(e.target.value)} /></label>
                  <label className="text-[13px] font-medium text-[#3C4045]">Button link<input className={cn(field, "h-11")} value={buttonUrl} placeholder="https://" onChange={(e) => setButtonUrl(e.target.value)} /></label>
                </div>
                <div className="flex flex-wrap items-center gap-2 border-t border-[#EDEEF0] pt-4">
                  <button onClick={() => send(true)} disabled={!ready || busy !== null} className={buttonStyles.secondary}>
                    {busy === "test" ? <Loader2 size={16} className="animate-spin" /> : <FlaskConical size={16} />} Send a test to me
                  </button>
                  <button onClick={() => setConfirm(true)} disabled={!ready || busy !== null} className={buttonStyles.primary}>
                    <Send size={16} /> Send to {audience.toLocaleString()} {audience === 1 ? "person" : "people"}
                  </button>
                  <span className="ml-auto text-[12px] text-[#A2A6AC]">Up to {limits.perDay} a day, {limits.recipients.toLocaleString()} people each</span>
                </div>
              </div>
            </Panel>
          </Rise>

          <div className="space-y-4">
            <Rise>
              <Panel title="Preview" icon={Mail} bodyClassName="bg-[#F6F6F3] p-4">
                <div className="rounded-[12px] border border-[#E3E5E7] bg-white">
                  <div className="border-b border-[#EDEEF0] px-4 py-3 text-[13px]">
                    <p className="truncate font-medium text-[#151619]">{fromName || "Your name"} <span className="font-normal text-[#80858C]">via Kompi</span></p>
                    <p className="truncate text-[#3C4045]">{subject || "Subject"}</p>
                  </div>
                  <div className="space-y-3 px-4 py-4 text-[14px] leading-relaxed text-[#151619]">
                    {(body.trim() ? body.trim().split(/\n{2,}/) : ["Your message appears here."]).map((p, i) => <p key={i} className={cn("whitespace-pre-line", !body.trim() && "text-[#A2A6AC]")}>{p}</p>)}
                    {buttonLabel && <span className="inline-block rounded-[9px] bg-[#151619] px-4 py-2.5 text-[13px] font-medium text-white">{buttonLabel}</span>}
                  </div>
                </div>
                <p className="mt-3 px-1 text-[11px] leading-relaxed text-[#80858C]">Every email ends with: You&apos;re getting this because you signed up to hear from {fromName || "you"}. Unsubscribe.</p>
              </Panel>
            </Rise>
            <Rise>
              <Panel title="Sent" icon={CheckCircle2} bodyClassName="p-0">
                {history.length === 0 ? (
                  <p className="px-6 py-5 text-[14px] text-[#80858C]">Your broadcasts will be listed here.</p>
                ) : (
                  <ul className="divide-y divide-[#F0F1F3]">
                    {history.map((h) => (
                      <li key={h.id} className="flex items-center gap-3 px-5 py-3">
                        <span className="grid size-8 place-items-center rounded-full bg-[#EEF5F0] text-[#2F7D55]"><Send size={14} /></span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[14px] font-medium">{h.subject}</p>
                          <p className="text-[12px] text-[#80858C]">{new Date(h.sentAt).toLocaleString(undefined, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</p>
                        </div>
                        <span className="text-[13px] tabular-nums text-[#5A5E65]">{h.sent.toLocaleString()} sent</span>
                      </li>
                    ))}
                  </ul>
                )}
              </Panel>
            </Rise>
          </div>
        </div>
      )}

      <AnimatePresence>
        {confirm && (
          <motion.div className="fixed inset-0 z-[90] flex items-end justify-center p-4 sm:items-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <button aria-label="Close" className="absolute inset-0 bg-black/40" onClick={() => setConfirm(false)} />
            <motion.div role="dialog" aria-modal="true" aria-label="Send broadcast" initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 8, opacity: 0 }} transition={{ duration: 0.2 }} className="relative w-full max-w-[420px] rounded-[20px] border border-[#E3E5E7] bg-white p-6">
              <button onClick={() => setConfirm(false)} aria-label="Close" className="absolute right-4 top-4 grid size-8 place-items-center rounded-full text-[#80858C] hover:bg-[#F3F4F5]"><X size={16} /></button>
              <span className="grid size-11 place-items-center rounded-full bg-[#F3F4F5]"><Send size={18} /></span>
              <h2 className="mt-4 text-[20px] font-semibold tracking-[-0.02em]">Send to {audience.toLocaleString()} {audience === 1 ? "person" : "people"}?</h2>
              <p className="mt-1.5 text-[14px] leading-relaxed text-[#5A5E65]">&ldquo;{subject}&rdquo; goes out now from {fromName} via Kompi. Emails can&apos;t be unsent.</p>
              <button onClick={() => send(false)} disabled={busy !== null} className={cn(buttonStyles.primary, "mt-5 w-full")}>
                {busy === "send" ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />} Send now
              </button>
              <button onClick={() => setConfirm(false)} className="mt-2 h-11 w-full rounded-[10px] text-[14px] font-medium text-[#5A5E65] hover:bg-[#F3F4F5]">Cancel</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
