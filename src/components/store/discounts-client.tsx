"use client";

import { useState, type ReactNode } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { CalendarClock, Coins, Copy, Dices, Gift, Hourglass, Loader2, PartyPopper, Plus, Rocket, TicketPercent, Trash2, Users, Zap, type LucideIcon } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { CountUp, EASE, PageHeader, buttonStyles } from "@/components/dashboard/ui";
import { formatMoney, normalizeCode } from "@/lib/store";
import { StoreDialog } from "./store-ui";
import { useTick } from "./store-showcase";

type Discount = {
  id: string;
  code: string;
  percentOff: number | null;
  amountOffCents: number | null;
  productIds: string[];
  maxUses: number | null;
  uses: number;
  expiresAt: string | null;
  isActive: boolean;
  createdAt: string;
};

type CodeStats = Record<string, { orders: number; revenueCents: number; savedCents: number }>;

type Form = { code: string; kind: "percent" | "amount"; value: string; all: boolean; productIds: string[]; maxUses: string; expires: string };

const EMPTY: Form = { code: "", kind: "percent", value: "", all: true, productIds: [], maxUses: "", expires: "" };
const input = "h-11 w-full rounded-[10px] border border-[#E3E5E7] bg-white px-3.5 text-[15px] text-[#151619] outline-none transition-colors placeholder:text-[#A3A7AD] focus:border-[#151619]";
const label = "mb-1.5 block text-[13.5px] font-medium text-[#3C4045]";
const DAY = 86_400_000;

const dateIn = (days: number) => {
  const d = new Date(Date.now() + days * DAY);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const TEMPLATES: { icon: LucideIcon; title: string; text: string; tint: [string, string]; form: () => Form }[] = [
  { icon: Rocket, title: "Launch offer", text: "20% off for 30 days", tint: ["#F3EEFF", "#7C3AED"], form: () => ({ ...EMPTY, code: "LAUNCH20", value: "20", expires: dateIn(30) }) },
  { icon: Gift, title: "Thank-you code", text: "10% off for subscribers", tint: ["#E9F8EF", "#12924A"], form: () => ({ ...EMPTY, code: "THANKYOU10", value: "10" }) },
  { icon: Zap, title: "Flash sale", text: "30% off for 48 hours", tint: ["#FFF3E2", "#C46A07"], form: () => ({ ...EMPTY, code: "FLASH30", value: "30", expires: dateIn(2) }) },
  { icon: Users, title: "First 50 buyers", text: "Money off, 50 uses", tint: ["#EEF1FF", "#3D5AFE"], form: () => ({ ...EMPTY, code: "FIRST50", kind: "amount", value: "5", maxUses: "50" }) },
];

function statusOf(d: Discount, now: number) {
  if (!d.isActive) return { text: "Paused", dot: "#A3A7AD", color: "#5A5E65", live: false };
  if (d.expiresAt && new Date(d.expiresAt).getTime() < now) return { text: "Expired", dot: "#D6D9DE", color: "#80858C", live: false };
  if (d.maxUses !== null && d.uses >= d.maxUses) return { text: "Used up", dot: "#D6D9DE", color: "#80858C", live: false };
  return { text: "Active", dot: "#12A150", color: "#0D7A3C", live: true };
}

function endsLabel(expiresAt: string | null, now: number) {
  if (!expiresAt) return "No end date";
  const end = new Date(expiresAt).getTime();
  const date = new Date(expiresAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  if (end < now) return `Ended ${date}`;
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  // Whole calendar days from today, so a code ending on the last day of a week reads "7 days".
  const days = Math.floor((end - today.getTime()) / DAY);
  if (days < 1) return "Ends today";
  return days <= 14 ? `Ends in ${days} day${days === 1 ? "" : "s"}` : `Until ${date}`;
}

function randomCode() {
  const words = ["HELLO", "VIP", "FRIEND", "SPRING", "SUMMER", "THANKS", "LAUNCH", "SAVE", "WELCOME", "INSIDER"];
  return `${words[Math.floor(Math.random() * words.length)]}${Math.floor(10 + Math.random() * 40)}`;
}

/* ------------------------------------------------------------------ */
/* Ticket                                                              */
/* ------------------------------------------------------------------ */

const STUB = 104;

function Ticket({ code, big, small, sub, muted, className, children }: { code: string; big: string; small: string; sub?: ReactNode; muted?: boolean; className?: string; children?: ReactNode }) {
  const notch = `radial-gradient(circle 9px at ${STUB}px 0, #0000 97%, #000) top / 100% 51% no-repeat, radial-gradient(circle 9px at ${STUB}px 100%, #0000 97%, #000) bottom / 100% 51% no-repeat`;
  return (
    <div className={cn("relative flex overflow-hidden rounded-[16px] border border-[#E3E5E7] bg-white", className)} style={{ mask: notch, WebkitMask: notch }}>
      <div className={cn("flex shrink-0 flex-col items-center justify-center", muted ? "bg-[#F3F4F5] text-[#80858C]" : "bg-[#F3EEFF] text-[#6D28D9]")} style={{ width: STUB }}>
        <span className="text-[26px] font-medium leading-none tracking-[-0.04em]">{big}</span>
        <span className="mt-1 text-[11px] font-medium uppercase tracking-[0.14em]">{small}</span>
      </div>
      <div className="w-0 border-l-2 border-dashed border-[#E3E5E7]" />
      <div className="min-w-0 flex-1 p-4">
        <p className={cn("truncate font-mono text-[19px] font-medium tracking-[0.06em]", muted ? "text-[#80858C]" : "text-[#151619]")}>{code || "YOURCODE"}</p>
        {sub && <div className="mt-1 text-[12.5px] text-[#80858C]">{sub}</div>}
        {children}
      </div>
    </div>
  );
}

function ticketFace(d: { percentOff: number | null; amountOffCents: number | null }, currency: string) {
  if (d.percentOff) return { big: `${d.percentOff}%`, small: "off" };
  return { big: formatMoney(d.amountOffCents ?? 0, currency).replace(/\.00$/, ""), small: "off" };
}

function TicketStack() {
  const tick = useTick(2400);
  const deck = [
    { code: "LAUNCH20", big: "20%", sub: "Ends in 30 days" },
    { code: "THANKYOU10", big: "10%", sub: "For subscribers" },
    { code: "FLASH30", big: "30%", sub: "Ends in 2 days" },
    { code: "FIRST50", big: "£5", sub: "12 of 50 left" },
  ];
  return (
    <div className="relative mx-auto h-[250px] w-full max-w-[340px]">
      <AnimatePresence initial={false}>
        {[2, 1, 0].map((depth) => {
          const k = tick + depth;
          const t = deck[k % deck.length];
          return (
            <motion.div
              key={k}
              className="absolute inset-x-0 top-1/2"
              initial={{ opacity: 0, y: -10, rotate: 0, scale: 0.9 }}
              animate={{ opacity: 1, y: `calc(-50% + ${depth * 18}px)`, rotate: depth === 0 ? -2 : depth === 1 ? 2.5 : -4, scale: 1 - depth * 0.06, zIndex: 3 - depth }}
              exit={{ opacity: 0, y: "-120%", rotate: -12, scale: 1.02 }}
              transition={{ type: "spring", stiffness: 220, damping: 24 }}
            >
              <Ticket code={t.code} big={t.big} small="off" sub={t.sub} />
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Bits                                                                */
/* ------------------------------------------------------------------ */

function Switch({ on, onChange, label: l }: { on: boolean; onChange: () => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={l} onClick={onChange} className={cn("relative h-6 w-10 shrink-0 rounded-full transition-colors", on ? "bg-[#151619]" : "bg-[#D6D9DE]")}>
      <motion.span className="absolute top-0.5 size-5 rounded-full bg-white" animate={{ left: on ? 18 : 2 }} transition={{ type: "spring", stiffness: 500, damping: 32 }} />
    </button>
  );
}

function Chips<T extends string>({ value, onChange, options }: { value: T; onChange: (v: T) => void; options: { value: T; label: string }[] }) {
  return (
    <div className="mt-2 flex flex-wrap gap-1.5">
      {options.map((o) => (
        <button key={o.value} type="button" onClick={() => onChange(o.value)} className={cn("h-7 rounded-full border px-2.5 text-[12.5px] font-medium transition-colors", value === o.value ? "border-[#151619] bg-[#151619] text-white" : "border-[#E3E5E7] text-[#5A5E65] hover:border-[#CDD1D7]")}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export function DiscountsClient({ initial, products, currency, stats }: { initial: Discount[]; products: { id: string; title: string }[]; currency: string; stats: CodeStats }) {
  const [items, setItems] = useState(initial);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [now] = useState(() => Date.now());
  const [form, setForm] = useState<Form>(EMPTY);
  const symbol = formatMoney(0, currency).replace(/[\d.,\s]/g, "");

  function start(f: Form = EMPTY) {
    setForm(f);
    setOpen(true);
  }

  async function create() {
    const value = Number(form.value);
    if (!value || value <= 0) return toast.error(form.kind === "percent" ? "Enter a percentage" : "Enter an amount");
    setBusy(true);
    try {
      const res = await fetch("/api/store/discounts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: form.code,
          percentOff: form.kind === "percent" ? Math.round(value) : null,
          amountOffCents: form.kind === "amount" ? Math.round(value * 100) : null,
          productIds: form.all ? [] : form.productIds,
          maxUses: form.maxUses ? Number(form.maxUses) : null,
          expiresAt: form.expires ? new Date(`${form.expires}T23:59:59`).toISOString() : null,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Couldn't create the code");
      setItems((prev) => [{ ...json.discount }, ...prev]);
      setOpen(false);
      setForm(EMPTY);
      toast.success(`${json.discount.code} is ready to share`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Couldn't create the code");
    } finally {
      setBusy(false);
    }
  }

  async function toggle(d: Discount) {
    setItems((prev) => prev.map((x) => (x.id === d.id ? { ...x, isActive: !d.isActive } : x)));
    const res = await fetch(`/api/store/discounts/${d.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ isActive: !d.isActive }) });
    if (!res.ok) {
      setItems((prev) => prev.map((x) => (x.id === d.id ? { ...x, isActive: d.isActive } : x)));
      toast.error("Couldn't update the code");
    } else toast.success(d.isActive ? `${d.code} paused` : `${d.code} is live again`);
  }

  async function remove(d: Discount) {
    if (!window.confirm(`Delete ${d.code}?`)) return;
    const res = await fetch(`/api/store/discounts/${d.id}`, { method: "DELETE" });
    if (!res.ok) return toast.error("Couldn't delete the code");
    setItems((prev) => prev.filter((x) => x.id !== d.id));
  }

  const totals = items.reduce(
    (a, d) => {
      const s = stats[d.code];
      return { active: a.active + (statusOf(d, now).live ? 1 : 0), uses: a.uses + d.uses, revenue: a.revenue + (s?.revenueCents ?? 0), saved: a.saved + (s?.savedCents ?? 0) };
    },
    { active: 0, uses: 0, revenue: 0, saved: 0 },
  );

  const preview = ticketFace({ percentOff: form.kind === "percent" ? Number(form.value) || 0 : null, amountOffCents: form.kind === "amount" ? Math.round((Number(form.value) || 0) * 100) : null }, currency);
  const previewSub = [form.all ? "All products" : `${form.productIds.length} product${form.productIds.length === 1 ? "" : "s"}`, form.expires ? endsLabel(new Date(`${form.expires}T23:59:59`).toISOString(), now) : null, form.maxUses ? `${form.maxUses} uses` : null].filter(Boolean).join(" · ");

  return (
    <MotionConfig reducedMotion="user">
      <PageHeader
        eyebrow="Earn"
        icon={TicketPercent}
        title="Discounts"
        description="Codes buyers enter at checkout for money off your products."
        actions={
          <button type="button" className={cn(buttonStyles.primary, "group")} onClick={() => start()}>
            <Plus size={17} className="transition-transform duration-300 group-hover:rotate-90" /> New code
          </button>
        }
      />

      {items.length === 0 ? (
        <section className="overflow-hidden rounded-[22px] border border-[#E3E5E7] bg-white">
          <div className="grid items-center gap-8 p-6 sm:p-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
            <div>
              <motion.span initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: EASE }} className="inline-flex items-center gap-1.5 rounded-full bg-[#F3EEFF] px-2.5 py-1 text-[12.5px] font-medium text-[#6D28D9]">
                <PartyPopper size={13} /> Turn browsers into buyers
              </motion.span>
              <motion.h2 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE, delay: 0.05 }} className="mt-4 text-[30px] font-medium leading-[1.08] tracking-[-0.05em] text-[#151619] sm:text-[38px]">
                A little something to tip them over.
              </motion.h2>
              <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE, delay: 0.1 }} className="mt-3 max-w-md text-[15.5px] leading-relaxed text-[#696C72]">
                Run a launch, thank your subscribers or reward early fans. Buyers enter the code on the product page.
              </motion.p>
              <p className="mb-2.5 mt-7 text-[13px] font-medium text-[#3C4045]">Start with an offer</p>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {TEMPLATES.map((t, i) => (
                  <motion.button
                    key={t.title}
                    type="button"
                    onClick={() => start(t.form())}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, ease: EASE, delay: 0.2 + i * 0.06 }}
                    whileHover={{ y: -2 }}
                    className="group flex items-center gap-3 rounded-[14px] border border-[#E3E5E7] p-3 text-left transition-colors hover:border-[#151619]"
                  >
                    <span className="grid size-10 shrink-0 place-items-center rounded-[11px] transition-transform duration-300 group-hover:-rotate-6" style={{ background: t.tint[0], color: t.tint[1] }}>
                      <t.icon size={18} strokeWidth={1.9} />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[14px] font-medium text-[#151619]">{t.title}</span>
                      <span className="block text-[12.5px] text-[#80858C]">{t.text}</span>
                    </span>
                  </motion.button>
                ))}
              </div>
            </div>
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE, delay: 0.15 }} className="rounded-[20px] border border-[#EDEEF0] bg-[#FAFAFB] px-6 py-4" style={{ backgroundImage: "radial-gradient(circle at 1px 1px, #E3E5E7 1px, transparent 0)", backgroundSize: "16px 16px" }}>
              <TicketStack />
            </motion.div>
          </div>
        </section>
      ) : (
        <>
          <motion.div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4" initial="hidden" animate="show" variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06 } } }}>
            {[
              { icon: TicketPercent, tint: "bg-[#F3EEFF] text-[#7C3AED]", label: "Active codes", value: totals.active, hint: `${items.length} in total` },
              { icon: Users, tint: "bg-[#F1F3FF] text-[#3D5AFE]", label: "Times used", value: totals.uses, hint: "Across every code" },
              { icon: Coins, tint: "bg-[#EDF9F2] text-[#12924A]", label: "Sales with codes", value: totals.revenue, money: true, hint: "What buyers paid" },
              { icon: Gift, tint: "bg-[#FDEDF2] text-[#DB2756]", label: "Buyers saved", value: totals.saved, money: true, hint: "Your gift to fans" },
            ].map((t) => (
              <motion.div key={t.label} variants={{ hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE } } }} whileHover={{ y: -2 }} className="group rounded-[18px] border border-[#E3E5E7] bg-white p-4 transition-colors hover:border-[#CDD1D7] sm:p-5">
                <div className="flex items-center justify-between">
                  <span className="text-[13px] text-[#696C72]">{t.label}</span>
                  <span className={cn("grid size-8 place-items-center rounded-[9px] transition-transform duration-300 group-hover:-rotate-6", t.tint)}>
                    <t.icon size={15} strokeWidth={1.9} />
                  </span>
                </div>
                <CountUp value={t.value} format={t.money ? (n) => formatMoney(Math.round(n), currency) : undefined} className="mt-2 block text-[28px] font-medium tracking-[-0.045em] text-[#151619]" />
                <p className="mt-1 text-[12px] text-[#A3A7AD]">{t.hint}</p>
              </motion.div>
            ))}
          </motion.div>

          <div className="grid gap-4 lg:grid-cols-2">
            <AnimatePresence initial={false} mode="popLayout">
              {items.map((d, i) => {
                const s = statusOf(d, now);
                const face = ticketFace(d, currency);
                const st = stats[d.code];
                const applies = d.productIds.length ? d.productIds.map((id) => products.find((p) => p.id === id)?.title).filter(Boolean).join(", ") || "Removed products" : "All products";
                const pct = d.maxUses ? Math.min(100, (d.uses / d.maxUses) * 100) : 0;
                return (
                  <motion.div
                    key={d.id}
                    layout
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.4, ease: EASE, delay: Math.min(i, 8) * 0.05 }}
                    className="flex flex-col gap-3 rounded-[20px] border border-[#E3E5E7] bg-white p-3"
                  >
                    <Ticket code={d.code} big={face.big} small={face.small} muted={!s.live} sub={<span className="truncate">{applies}</span>} className="border-[#EDEEF0]">
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#EDEEF0] px-2 py-0.5 text-[12px] font-medium" style={{ color: s.color }}>
                          <motion.span className="size-1.5 rounded-full" style={{ background: s.dot }} animate={s.live ? { opacity: [1, 0.35, 1] } : undefined} transition={s.live ? { duration: 1.6, repeat: Infinity } : undefined} />
                          {s.text}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[12px] text-[#80858C]">
                          {d.expiresAt ? <Hourglass size={12} /> : <CalendarClock size={12} />} {endsLabel(d.expiresAt, now)}
                        </span>
                      </div>
                    </Ticket>
                    <div className="grid grid-cols-3 gap-2 px-2 text-[12px] text-[#80858C]">
                      <span>
                        <span className="block text-[15px] font-medium tabular-nums text-[#151619]">
                          {d.uses}
                          {d.maxUses !== null && <span className="text-[#A3A7AD]"> / {d.maxUses}</span>}
                        </span>
                        used
                      </span>
                      <span>
                        <span className="block text-[15px] font-medium tabular-nums text-[#151619]">{formatMoney(st?.revenueCents ?? 0, currency)}</span>
                        brought in
                      </span>
                      <span>
                        <span className="block text-[15px] font-medium tabular-nums text-[#151619]">{formatMoney(st?.savedCents ?? 0, currency)}</span>
                        saved buyers
                      </span>
                    </div>
                    {d.maxUses !== null && (
                      <div className="mx-2 h-1 overflow-hidden rounded-full bg-[#ECEEF0]">
                        <motion.div className="h-full rounded-full bg-[#7C3AED]" initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.8, ease: EASE, delay: 0.2 }} />
                      </div>
                    )}
                    <div className="flex items-center gap-2 border-t border-[#EDEEF0] px-2 pt-3">
                      <Switch on={d.isActive} onChange={() => toggle(d)} label={d.isActive ? `Pause ${d.code}` : `Resume ${d.code}`} />
                      <span className="text-[13px] text-[#5A5E65]">{d.isActive ? "On" : "Paused"}</span>
                      <span className="ml-auto flex gap-1">
                        <button type="button" className={cn(buttonStyles.secondary, "h-8 px-2.5 text-[12.5px]")} onClick={() => navigator.clipboard.writeText(d.code).then(() => toast.success("Code copied"))}>
                          <Copy size={13} /> Copy
                        </button>
                        <button type="button" onClick={() => remove(d)} className={buttonStyles.icon} aria-label={`Delete ${d.code}`}>
                          <Trash2 size={15} />
                        </button>
                      </span>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </>
      )}

      <StoreDialog open={open} onOpenChange={setOpen} title="New discount code" description="Share it anywhere. Buyers enter it on the product page.">
        <div className="space-y-5">
          <motion.div layout>
            <Ticket code={form.code} big={preview.big} small={preview.small} sub={previewSub} />
          </motion.div>
          <div>
            <span className={label}>Code</span>
            <div className="flex gap-2">
              <input className={cn(input, "font-mono uppercase tracking-[0.06em]")} placeholder="LAUNCH20" value={form.code} onChange={(e) => setForm({ ...form, code: normalizeCode(e.target.value) })} />
              <motion.button type="button" whileTap={{ rotate: 180, scale: 0.9 }} className={cn(buttonStyles.secondary, "h-11 shrink-0 px-3")} onClick={() => setForm({ ...form, code: randomCode() })} aria-label="Make up a code" title="Make up a code">
                <Dices size={17} />
              </motion.button>
            </div>
          </div>
          <div>
            <span className={label}>Discount</span>
            <div className="flex gap-2">
              <div className="relative inline-flex shrink-0 rounded-[10px] border border-[#E3E5E7] p-1 text-[14px]">
                {(["percent", "amount"] as const).map((k) => (
                  <button key={k} type="button" onClick={() => setForm({ ...form, kind: k, value: "" })} className={cn("relative h-9 rounded-[7px] px-3", form.kind === k ? "font-medium text-white" : "text-[#80858C]")}>
                    {form.kind === k && <motion.span layoutId="discount-kind" className="absolute inset-0 rounded-[7px] bg-[#151619]" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
                    <span className="relative">{k === "percent" ? "% off" : `${symbol} off`}</span>
                  </button>
                ))}
              </div>
              <input className={input} inputMode="decimal" placeholder={form.kind === "percent" ? "20" : "5"} value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value.replace(/[^0-9.]/g, "") })} />
            </div>
            <Chips
              value={form.value}
              onChange={(v) => setForm({ ...form, value: v })}
              options={(form.kind === "percent" ? ["10", "15", "20", "25", "50"] : ["2", "5", "10", "20"]).map((v) => ({ value: v, label: form.kind === "percent" ? `${v}%` : `${symbol}${v}` }))}
            />
          </div>
          <div>
            <span className={label}>Applies to</span>
            <label className="mb-2 flex items-center gap-2.5 text-[14.5px] text-[#151619]">
              <input type="checkbox" className="size-4 accent-[#151619]" checked={form.all} onChange={(e) => setForm({ ...form, all: e.target.checked })} /> All products
            </label>
            <AnimatePresence initial={false}>
              {!form.all && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25, ease: EASE }} className="overflow-hidden">
                  <div className="max-h-40 space-y-1.5 overflow-y-auto rounded-[10px] border border-[#E3E5E7] p-2.5">
                    {products.length === 0 && <p className="text-[13px] text-[#80858C]">No paid products yet.</p>}
                    {products.map((p) => (
                      <label key={p.id} className="flex items-center gap-2.5 text-[14px] text-[#151619]">
                        <input type="checkbox" className="size-4 accent-[#151619]" checked={form.productIds.includes(p.id)} onChange={(e) => setForm({ ...form, productIds: e.target.checked ? [...form.productIds, p.id] : form.productIds.filter((x) => x !== p.id) })} />
                        {p.title}
                      </label>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <span className={label}>Usage limit</span>
              <input className={input} inputMode="numeric" placeholder="Unlimited" value={form.maxUses} onChange={(e) => setForm({ ...form, maxUses: e.target.value.replace(/\D/g, "") })} />
            </div>
            <div>
              <span className={label}>Ends on</span>
              <input className={input} type="date" value={form.expires} onChange={(e) => setForm({ ...form, expires: e.target.value })} />
              <Chips
                value={form.expires}
                onChange={(v) => setForm({ ...form, expires: v })}
                options={[
                  { value: dateIn(2), label: "48 hours" },
                  { value: dateIn(7), label: "1 week" },
                  { value: dateIn(30), label: "1 month" },
                  { value: "", label: "Never" },
                ]}
              />
            </div>
          </div>
          <button type="button" disabled={busy || form.code.length < 3} onClick={create} className={cn(buttonStyles.primary, "h-11 w-full justify-center")}>
            {busy && <Loader2 size={16} className="animate-spin" />} Create code
          </button>
        </div>
      </StoreDialog>
    </MotionConfig>
  );
}
