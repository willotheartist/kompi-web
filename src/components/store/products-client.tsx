"use client";

import { useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, LayoutGroup, MotionConfig, motion } from "framer-motion";
import {
  ArrowRight,
  CircleAlert,
  Coins,
  Copy,
  ExternalLink,
  Eye,
  LayoutGrid,
  List,
  Loader2,
  MoreHorizontal,
  MousePointerClick,
  Pencil,
  Plus,
  Receipt,
  Search,
  Share2,
  ShoppingBag,
  Sparkles,
  Trash2,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { CountUp, EASE, PageHeader, buttonStyles } from "@/components/dashboard/ui";
import { PRODUCT_TYPES, formatMoney, type ProductTypeId } from "@/lib/store";
import { payoutPhase, payoutSteps } from "@/lib/payouts";
import { PUBLIC_PROFILE_URL } from "@/lib/urls";
import { StatusPill, StoreDialog, TYPE_ICON, TYPE_TINT } from "./store-ui";
import { PhoneDemo, TypePreview } from "./store-showcase";

type Row = {
  id: string;
  slug: string;
  type: ProductTypeId;
  status: string;
  title: string;
  coverImage: string | null;
  priceCents: number;
  currency: string;
  payWhatYouWant: boolean;
  durationMin: number | null;
  views: number;
  clicks: number;
  orders: number;
  earnedCents: number;
  issues: string[];
  createdAt: string;
};

type Props = {
  rows: Row[];
  stats: { views: number; clicks: number; orders: number; earnedCents: number };
  handle: string | null;
  currency: string;
  connect: { ready: boolean; started: boolean; detailsSubmitted: boolean };
  feePercent: number;
};

const TYPE_ORDER: ProductTypeId[] = ["DOWNLOAD", "BOOKING", "LEAD_MAGNET", "PAID_LINK", "TIP"];

type Template = { type: ProductTypeId; title: string; subtitle?: string; priceCents?: number; durationMin?: number };

const TEMPLATES: Template[] = [
  { type: "DOWNLOAD", title: "Notion planner template", subtitle: "Plan your week in one place", priceCents: 1200 },
  { type: "BOOKING", title: "30-min strategy call", subtitle: "Bring your questions, leave with a plan", priceCents: 4000, durationMin: 30 },
  { type: "LEAD_MAGNET", title: "Free starter checklist", subtitle: "Everything you need to get going" },
  { type: "DOWNLOAD", title: "Lightroom preset pack", subtitle: "10 presets for warm, film-like photos", priceCents: 1900 },
  { type: "PAID_LINK", title: "Private community access", subtitle: "Join the members-only group", priceCents: 900 },
  { type: "BOOKING", title: "Portfolio review", subtitle: "Honest feedback on your work", priceCents: 6000, durationMin: 45 },
  { type: "TIP", title: "Buy me a coffee", subtitle: "Support my work", priceCents: 300 },
];

export function priceLabel(r: { type: ProductTypeId; priceCents: number; currency: string; payWhatYouWant: boolean }) {
  if (r.type === "LEAD_MAGNET" || (!r.payWhatYouWant && r.priceCents === 0)) return "Free";
  return `${r.payWhatYouWant ? "From " : ""}${formatMoney(r.priceCents, r.currency)}`;
}

function templatePrice(t: Template, currency: string) {
  if (t.type === "LEAD_MAGNET" || !t.priceCents) return "Free";
  return `${t.type === "TIP" ? "From " : ""}${formatMoney(t.priceCents, currency)}`;
}

/** Creates a draft (from a type or a template) and opens the editor. */
function useCreateProduct() {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  async function create(key: string, body: Template | { type: ProductTypeId }) {
    setBusy(key);
    try {
      const res = await fetch("/api/store/products", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Couldn't create the product");
      router.push(`/dashboard/earn/products/${json.id}`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Couldn't create the product");
      setBusy(null);
    }
  }
  return { busy, create };
}

/* ------------------------------------------------------------------ */
/* Type cards and templates                                            */
/* ------------------------------------------------------------------ */

function TypeCard({ type, index, busy, onPick, featured, className }: { type: ProductTypeId; index: number; busy: boolean; onPick: () => void; featured?: boolean; className?: string }) {
  const [hover, setHover] = useState(false);
  const meta = PRODUCT_TYPES[type];
  const Icon = TYPE_ICON[type];
  const tint = TYPE_TINT[type];
  return (
    <motion.button
      type="button"
      onClick={onPick}
      disabled={busy}
      onHoverStart={() => setHover(true)}
      onHoverEnd={() => setHover(false)}
      onFocus={() => setHover(true)}
      onBlur={() => setHover(false)}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      whileHover={{ y: -3 }}
      transition={{ duration: 0.45, ease: EASE, delay: index * 0.06 }}
      className={cn("group flex flex-col overflow-hidden rounded-[18px] border border-[#E3E5E7] bg-white text-left transition-colors hover:border-[#151619] disabled:opacity-60", featured && "sm:col-span-2", className)}
    >
      <div className="relative h-[132px] border-b border-[#EDEEF0]" style={{ background: `radial-gradient(circle at 1px 1px, ${tint.fg}22 1px, transparent 0) 0 0 / 14px 14px, ${tint.bg}` }}>
        <TypePreview type={type} active={hover} />
      </div>
      <div className="flex flex-1 items-start gap-3 p-4">
        <span className="grid size-9 shrink-0 place-items-center rounded-[10px]" style={{ background: tint.bg, color: tint.fg }}>
          {busy ? <Loader2 size={17} className="animate-spin" /> : <Icon size={17} strokeWidth={1.9} />}
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2 text-[15px] font-medium tracking-[-0.01em] text-[#151619]">
            {meta.label}
            {!meta.paid && <span className="rounded-full bg-[#E9F8EF] px-2 py-px text-[11px] font-medium text-[#12924A]">Free</span>}
          </span>
          <span className="mt-0.5 block text-[13px] leading-snug text-[#696C72]">{meta.description}</span>
        </span>
        <ArrowRight size={16} className="mt-1 shrink-0 text-[#A3A7AD] transition-transform duration-200 group-hover:translate-x-1 group-hover:text-[#151619]" />
      </div>
    </motion.button>
  );
}

function TemplateStrip({ currency, busy, onPick }: { currency: string; busy: string | null; onPick: (t: Template, key: string) => void }) {
  return (
    <div className="flex snap-x gap-2.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {TEMPLATES.map((t, i) => {
        const Icon = TYPE_ICON[t.type];
        const tint = TYPE_TINT[t.type];
        const key = `tpl-${i}`;
        return (
          <motion.button
            key={key}
            type="button"
            disabled={Boolean(busy)}
            onClick={() => onPick(t, key)}
            initial={{ opacity: 0, x: 16 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, ease: EASE, delay: i * 0.05 }}
            className="group flex w-[230px] shrink-0 snap-start items-center gap-3 rounded-[14px] border border-[#E3E5E7] bg-white p-3 text-left transition-colors hover:border-[#151619] disabled:opacity-60"
          >
            <span className="grid size-10 shrink-0 place-items-center rounded-[11px] transition-transform duration-300 group-hover:-rotate-6" style={{ background: tint.bg, color: tint.fg }}>
              {busy === key ? <Loader2 size={17} className="animate-spin" /> : <Icon size={17} strokeWidth={1.9} />}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[13.5px] font-medium text-[#151619]">{t.title}</span>
              <span className="block truncate text-[12px] text-[#80858C]">
                {templatePrice(t, currency)}
                {t.durationMin ? ` · ${t.durationMin} min` : ""}
              </span>
            </span>
            <Plus size={15} className="shrink-0 text-[#A3A7AD] transition-colors group-hover:text-[#151619]" />
          </motion.button>
        );
      })}
    </div>
  );
}

/** Picker for a new product: types with live previews, plus ready-made templates. */
export function NewProductDialog({ open, onOpenChange, currency = "gbp" }: { open: boolean; onOpenChange: (o: boolean) => void; currency?: string }) {
  const { busy, create } = useCreateProduct();
  return (
    <StoreDialog open={open} onOpenChange={onOpenChange} title="What are you selling?" description="Pick a type or start from a template. You can change everything next." wide>
      <div className="grid gap-3 sm:grid-cols-2">
        {TYPE_ORDER.map((type, i) => (
          <TypeCard key={type} type={type} index={i} busy={busy === type} onPick={() => create(type, { type })} featured={i === 0} />
        ))}
      </div>
      <p className="mb-2.5 mt-6 flex items-center gap-2 text-[13px] font-medium text-[#3C4045]">
        <Sparkles size={14} className="text-[#80858C]" /> Or start from a template
      </p>
      <TemplateStrip currency={currency} busy={busy} onPick={(t, key) => create(key, t)} />
    </StoreDialog>
  );
}

/* ------------------------------------------------------------------ */
/* Payout strip                                                        */
/* ------------------------------------------------------------------ */

function PayoutStrip({ connect, feePercent }: { connect: Props["connect"]; feePercent: number }) {
  const snapshot = { started: connect.started, detailsSubmitted: connect.detailsSubmitted, chargesEnabled: connect.ready, payoutsEnabled: connect.ready, hasBank: connect.detailsSubmitted, currentlyDue: 0, pastDue: 0, disabledReason: null };
  const phase = payoutPhase(snapshot);
  const steps = payoutSteps(snapshot);
  const done = steps.filter((s) => s.state === "done").length;
  const title = phase === "none" ? "Get paid with Stripe" : phase === "review" ? "Stripe is checking your details" : "Finish setting up payouts";
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: EASE }}
      className="mb-5 flex flex-wrap items-center gap-x-5 gap-y-4 rounded-[18px] border border-[#E3E5E7] bg-white p-4 sm:p-5"
    >
      <span className="relative grid size-12 shrink-0 place-items-center rounded-[14px] border border-[#F3E3C7] bg-[#FFF7EA] text-[#B86A00]">
        <Wallet size={21} strokeWidth={1.8} />
        <motion.span className="absolute -right-1 -top-1 size-3 rounded-full border-2 border-white bg-[#E8A317]" animate={{ scale: [1, 0.75, 1] }} transition={{ duration: 1.6, repeat: Infinity }} />
      </span>
      <div className="min-w-0 flex-1 basis-[220px]">
        <p className="text-[15.5px] font-medium tracking-[-0.01em] text-[#151619]">{title}</p>
        <p className="text-[13.5px] text-[#696C72]">
          Paid products go live once Stripe is connected. {feePercent ? `Kompi takes ${feePercent}% on Free, 0% on paid plans.` : "Kompi takes 0% on your plan."}
        </p>
      </div>
      <div className="hidden items-center gap-1.5 md:flex" aria-label={`${done} of ${steps.length} payout steps done`}>
        {steps.map((s, i) => (
          <span key={s.id} className="relative h-1.5 w-7 overflow-hidden rounded-full bg-[#ECEEF0]">
            {s.state === "done" && <motion.span className="absolute inset-0 origin-left bg-[#151619]" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.4, ease: EASE, delay: 0.2 + i * 0.1 }} />}
            {s.state === "current" && <motion.span className="absolute inset-y-0 w-1/2 bg-[#151619]/60" animate={{ x: ["-100%", "200%"] }} transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }} />}
          </span>
        ))}
        <span className="ml-1.5 text-[12.5px] tabular-nums text-[#80858C]">
          {done}/{steps.length}
        </span>
      </div>
      <Link href="/dashboard/earn/payouts" className={cn(buttonStyles.primary, "group")}>
        {connect.started ? "Continue setup" : "Set up payouts"}
        <ArrowRight size={16} className="transition-transform duration-200 group-hover:translate-x-1" />
      </Link>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* Empty store                                                         */
/* ------------------------------------------------------------------ */

function EmptyStore({ currency, onAdd }: { currency: string; onAdd: () => void }) {
  const { busy, create } = useCreateProduct();
  const how: { icon: LucideIcon; title: string; text: string }[] = [
    { icon: Plus, title: "Create", text: "A file, a call, a link or a freebie" },
    { icon: Share2, title: "Share", text: "It appears on your Card and shop" },
    { icon: Coins, title: "Get paid", text: "Money goes straight to your bank" },
  ];
  return (
    <div className="space-y-5">
      <section className="overflow-hidden rounded-[22px] border border-[#E3E5E7] bg-white">
        <div className="grid items-center gap-8 p-6 sm:p-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
          <div>
            <motion.span initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: EASE }} className="inline-flex items-center gap-1.5 rounded-full bg-[#F3EEFF] px-2.5 py-1 text-[12.5px] font-medium text-[#6D28D9]">
              <Sparkles size={13} /> Your store is ready
            </motion.span>
            <motion.h2 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE, delay: 0.05 }} className="mt-4 text-[30px] font-medium leading-[1.08] tracking-[-0.05em] text-[#151619] sm:text-[40px]">
              Turn your Card into a shop.
            </motion.h2>
            <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE, delay: 0.1 }} className="mt-3 max-w-md text-[15.5px] leading-relaxed text-[#696C72]">
              Sell guides and templates, take paid calls, unlock private links, collect emails and accept tips. All from the link you already share.
            </motion.p>
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE, delay: 0.15 }} className="mt-6 flex flex-wrap gap-2">
              <button type="button" className={cn(buttonStyles.primary, "group h-12 px-5 text-[15px]")} onClick={onAdd}>
                <Plus size={17} /> Add your first product
                <ArrowRight size={16} className="transition-transform duration-200 group-hover:translate-x-1" />
              </button>
            </motion.div>
            <ol className="mt-8 grid gap-3 sm:grid-cols-3">
              {how.map((h, i) => (
                <motion.li key={h.title} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: EASE, delay: 0.25 + i * 0.08 }} className="relative">
                  <span className="flex items-center gap-2">
                    <span className="grid size-7 place-items-center rounded-full border border-[#E3E5E7] text-[12px] font-medium tabular-nums text-[#151619]">{i + 1}</span>
                    <h.icon size={15} className="text-[#80858C]" />
                    <span className="text-[14px] font-medium text-[#151619]">{h.title}</span>
                  </span>
                  <span className="mt-1 block pl-9 text-[12.5px] leading-snug text-[#80858C]">{h.text}</span>
                </motion.li>
              ))}
            </ol>
          </div>
          <motion.div initial={{ opacity: 0, scale: 0.96, y: 16 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE, delay: 0.15 }} className="relative hidden py-4 sm:block">
            <div className="absolute inset-x-6 inset-y-0 rounded-[28px] bg-[#F7F7F8]" style={{ backgroundImage: "radial-gradient(circle at 1px 1px, #DADDE1 1px, transparent 0)", backgroundSize: "16px 16px" }} />
            <div className="relative">
              <PhoneDemo />
            </div>
          </motion.div>
        </div>
      </section>

      <section>
        <SectionTitle title="Pick a starting point" text="Hover a type to see how it works for buyers." />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
          {TYPE_ORDER.map((type, i) => (
            <TypeCard key={type} type={type} index={i} busy={busy === type} onPick={() => create(type, { type })} className={i < 2 ? "lg:col-span-3" : i === 4 ? "sm:col-span-2 lg:col-span-2" : "lg:col-span-2"} />
          ))}
        </div>
      </section>

      <section>
        <SectionTitle title="Or start from a template" text="Prefilled with a title and price. Change anything after." />
        <TemplateStrip currency={currency} busy={busy} onPick={(t, key) => create(key, t)} />
      </section>
    </div>
  );
}

function SectionTitle({ title, text, action }: { title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="mb-3 mt-2 flex flex-wrap items-end justify-between gap-2">
      <div>
        <h2 className="text-[18px] font-medium tracking-[-0.03em] text-[#151619]">{title}</h2>
        {text && <p className="text-[13.5px] text-[#80858C]">{text}</p>}
      </div>
      {action}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Stats                                                               */
/* ------------------------------------------------------------------ */

function StatsStrip({ stats, currency, feePercent }: { stats: Props["stats"]; currency: string; feePercent: number }) {
  const ctr = stats.views ? Math.round((stats.clicks / stats.views) * 100) : 0;
  const conv = stats.clicks ? Math.round((stats.orders / stats.clicks) * 100) : 0;
  const tiles: { icon: LucideIcon; label: string; value: number; money?: boolean; hint: string; pct?: number; tint: string }[] = [
    { icon: Eye, label: "Views", value: stats.views, hint: "Product page visits", tint: "bg-[#F1F3FF] text-[#3D5AFE]" },
    { icon: MousePointerClick, label: "Clicks", value: stats.clicks, hint: `${ctr}% of views`, pct: ctr, tint: "bg-[#F4EFFF] text-[#7C3AED]" },
    { icon: Receipt, label: "Orders", value: stats.orders, hint: `${conv}% of clicks`, pct: conv, tint: "bg-[#FFF7EA] text-[#B86A00]" },
    { icon: Coins, label: "Earned", value: stats.earnedCents, money: true, hint: feePercent ? `After Kompi's ${feePercent}% fee` : "You keep 100%", tint: "bg-[#EDF9F2] text-[#12924A]" },
  ];
  return (
    <motion.div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4" initial="hidden" animate="show" variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06 } } }}>
      {tiles.map((t) => (
        <motion.div
          key={t.label}
          variants={{ hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE } } }}
          whileHover={{ y: -2 }}
          className="group rounded-[18px] border border-[#E3E5E7] bg-white p-4 transition-colors hover:border-[#CDD1D7] sm:p-5"
        >
          <div className="flex items-center justify-between">
            <span className="text-[13px] text-[#696C72]">{t.label}</span>
            <span className={cn("grid size-8 place-items-center rounded-[9px] transition-transform duration-300 group-hover:-rotate-6", t.tint)}>
              <t.icon size={15} strokeWidth={1.9} />
            </span>
          </div>
          <CountUp value={t.value} format={t.money ? (n) => formatMoney(Math.round(n), currency) : undefined} className="mt-2 block text-[28px] font-medium tracking-[-0.045em] text-[#151619]" />
          {t.pct !== undefined ? (
            <div className="mt-2 flex items-center gap-2">
              <span className="h-1 flex-1 overflow-hidden rounded-full bg-[#ECEEF0]">
                <motion.span className="block h-full rounded-full bg-[#151619]" initial={{ width: 0 }} animate={{ width: `${Math.min(100, t.pct)}%` }} transition={{ duration: 0.9, ease: EASE, delay: 0.3 }} />
              </span>
              <span className="text-[12px] tabular-nums text-[#A3A7AD]">{t.hint}</span>
            </div>
          ) : (
            <p className="mt-2 text-[12px] text-[#A3A7AD]">{t.hint}</p>
          )}
        </motion.div>
      ))}
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* Product cards and rows                                              */
/* ------------------------------------------------------------------ */

function productUrl(handle: string | null, slug: string) {
  return handle ? `${PUBLIC_PROFILE_URL}/${handle}/p/${slug}` : null;
}

async function removeProduct(row: Row) {
  if (!window.confirm(row.orders ? "This product has orders, so it will be archived and hidden. Continue?" : "Delete this product?")) return null;
  const res = await fetch(`/api/store/products/${row.id}`, { method: "DELETE" });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    toast.error(json.error || "Couldn't delete it");
    return null;
  }
  return Boolean(json.archived);
}

function RowMenu({ row, handle, onDeleted }: { row: Row; handle: string | null; onDeleted: (archived: boolean) => void }) {
  const [open, setOpen] = useState(false);
  const url = productUrl(handle, row.slug);
  const item = "flex w-full items-center gap-2.5 rounded-[8px] px-2.5 py-2 text-left text-[14px] text-[#151619] hover:bg-[#F3F4F5]";
  return (
    <div className="relative">
      <button type="button" className={cn(buttonStyles.icon, "bg-white/90")} aria-label="Product actions" onClick={(e) => { e.preventDefault(); e.stopPropagation(); setOpen((o) => !o); }} onBlur={() => window.setTimeout(() => setOpen(false), 150)}>
        <MoreHorizontal size={18} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -4, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.97 }}
            transition={{ duration: 0.16 }}
            className="absolute right-0 top-10 z-20 w-48 origin-top-right rounded-[12px] border border-[#E3E5E7] bg-white p-1.5"
          >
            <Link href={`/dashboard/earn/products/${row.id}`} className={item}>
              <Pencil size={15} /> Edit
            </Link>
            {url && row.status === "PUBLISHED" && (
              <>
                <a href={url} target="_blank" rel="noreferrer" className={item}>
                  <ExternalLink size={15} /> View page
                </a>
                <button type="button" className={item} onMouseDown={(e) => e.preventDefault()} onClick={() => navigator.clipboard.writeText(url).then(() => toast.success("Link copied"))}>
                  <Copy size={15} /> Copy link
                </button>
              </>
            )}
            <button type="button" className={cn(item, "text-[#D93036]")} onMouseDown={(e) => e.preventDefault()} onClick={async () => { const archived = await removeProduct(row); if (archived !== null) onDeleted(archived); }}>
              <Trash2 size={15} /> {row.orders ? "Archive" : "Delete"}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ProductCard({ row, handle, index, onDeleted }: { row: Row; handle: string | null; index: number; onDeleted: (archived: boolean) => void }) {
  const Icon = TYPE_ICON[row.type];
  const tint = TYPE_TINT[row.type];
  const ctr = row.views ? Math.round((row.clicks / row.views) * 100) : 0;
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.4, ease: EASE, delay: Math.min(index, 8) * 0.04 }}
      whileHover={{ y: -3 }}
      className="group relative flex flex-col overflow-hidden rounded-[20px] border border-[#E3E5E7] bg-white transition-colors hover:border-[#151619]"
    >
      <Link href={`/dashboard/earn/products/${row.id}`} className="relative block h-[150px] overflow-hidden border-b border-[#EDEEF0]" style={row.coverImage ? undefined : { background: `radial-gradient(circle at 1px 1px, ${tint.fg}26 1px, transparent 0) 0 0 / 14px 14px, ${tint.bg}` }}>
        {row.coverImage ? (
          <img src={row.coverImage} alt="" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
        ) : (
          <span className="absolute inset-0 grid place-items-center">
            <span className="grid size-16 place-items-center rounded-[18px] border border-white bg-white/70 transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110" style={{ color: tint.fg }}>
              <Icon size={28} strokeWidth={1.6} />
            </span>
          </span>
        )}
        <span className="absolute left-3 top-3">
          <StatusPill status={row.status} needsSetup={row.issues.length > 0} />
        </span>
      </Link>
      <span className="absolute right-3 top-3 z-10">
        <RowMenu row={row} handle={handle} onDeleted={onDeleted} />
      </span>
      <Link href={`/dashboard/earn/products/${row.id}`} className="flex flex-1 flex-col p-4">
        <span className="flex items-center gap-1.5 text-[12px] font-medium" style={{ color: tint.fg }}>
          <Icon size={13} strokeWidth={2} /> {PRODUCT_TYPES[row.type].short}
          {row.durationMin && row.type === "BOOKING" ? <span className="text-[#A3A7AD]">· {row.durationMin} min</span> : null}
        </span>
        <span className="mt-1 line-clamp-2 text-[16px] font-medium leading-snug tracking-[-0.02em] text-[#151619]">{row.title}</span>
        <span className="mt-1 text-[20px] font-medium tracking-[-0.03em] text-[#151619]">{priceLabel(row)}</span>
        {row.issues.length > 0 && row.status !== "PUBLISHED" && (
          <span className="mt-3 flex items-center gap-1.5 rounded-[10px] bg-[#FFF7EA] px-2.5 py-1.5 text-[12.5px] text-[#8A5A00]">
            <CircleAlert size={13} className="shrink-0" />
            <span className="truncate">{row.issues[0]}</span>
            {row.issues.length > 1 && <span className="shrink-0 text-[#B98A3C]">+{row.issues.length - 1}</span>}
          </span>
        )}
        <span className="mt-auto grid grid-cols-3 gap-2 border-t border-[#EDEEF0] pt-3 text-[12px] text-[#80858C]" style={{ marginTop: row.issues.length && row.status !== "PUBLISHED" ? 12 : 16 }}>
          <Metric icon={Eye} value={row.views} label="views" />
          <Metric icon={MousePointerClick} value={row.clicks} label={`${ctr}%`} />
          <span className="text-right">
            <span className="block text-[14px] font-medium tabular-nums text-[#151619]">{row.earnedCents ? formatMoney(row.earnedCents, row.currency) : "—"}</span>
            <span>
              {row.orders} order{row.orders === 1 ? "" : "s"}
            </span>
          </span>
        </span>
      </Link>
    </motion.article>
  );
}

function Metric({ icon: Icon, value, label }: { icon: LucideIcon; value: number; label: string }) {
  return (
    <span>
      <span className="flex items-center gap-1 text-[14px] font-medium tabular-nums text-[#151619]">
        <Icon size={13} className="text-[#A3A7AD]" />
        {value.toLocaleString()}
      </span>
      <span>{label}</span>
    </span>
  );
}

function AddCard({ onAdd }: { onAdd: () => void }) {
  return (
    <motion.button
      layout
      type="button"
      onClick={onAdd}
      whileHover={{ y: -3 }}
      className="group flex min-h-[300px] flex-col items-center justify-center gap-3 rounded-[20px] border border-dashed border-[#D6D9DE] bg-white/60 text-[#696C72] transition-colors hover:border-[#151619] hover:text-[#151619]"
    >
      <span className="grid size-12 place-items-center rounded-full border border-[#E3E5E7] bg-white transition-transform duration-300 group-hover:rotate-90">
        <Plus size={20} />
      </span>
      <span className="text-[14.5px] font-medium">Add product</span>
    </motion.button>
  );
}

function ProductRow({ row, handle, index, onDeleted }: { row: Row; handle: string | null; index: number; onDeleted: (archived: boolean) => void }) {
  const router = useRouter();
  const Icon = TYPE_ICON[row.type];
  const tint = TYPE_TINT[row.type];
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3, ease: EASE, delay: Math.min(index, 8) * 0.03 }}
      className="grid grid-cols-[minmax(0,1fr)_44px] items-center gap-x-4 gap-y-2 border-b border-[#EDEEF0] px-4 py-3 last:border-b-0 hover:bg-[#FAFAFB] sm:px-5 md:grid-cols-[minmax(0,1fr)_110px_80px_80px_110px_130px_44px]"
    >
      <button type="button" onClick={() => router.push(`/dashboard/earn/products/${row.id}`)} className="flex min-w-0 items-center gap-3 text-left">
        <span className="grid size-11 shrink-0 place-items-center overflow-hidden rounded-[12px] border border-[#EDEEF0]" style={{ background: tint.bg, color: tint.fg }}>
          {row.coverImage ? <img src={row.coverImage} alt="" className="h-full w-full object-cover" /> : <Icon size={19} strokeWidth={1.8} />}
        </span>
        <span className="min-w-0">
          <span className="block truncate text-[15px] font-medium text-[#151619]">{row.title}</span>
          <span className="block truncate text-[13px] text-[#80858C]">
            {PRODUCT_TYPES[row.type].short}
            <span className="md:hidden"> · {priceLabel(row)} · {row.orders} orders</span>
          </span>
        </span>
      </button>
      <span className="hidden text-[14px] text-[#151619] md:block">{priceLabel(row)}</span>
      <span className="hidden text-right text-[14px] tabular-nums text-[#3C4045] md:block">{row.clicks}</span>
      <span className="hidden text-right text-[14px] tabular-nums text-[#3C4045] md:block">{row.orders}</span>
      <span className="hidden text-right text-[14px] tabular-nums text-[#151619] md:block">{row.earnedCents ? formatMoney(row.earnedCents, row.currency) : "—"}</span>
      <span className="col-start-1 row-start-2 md:col-start-auto md:row-start-auto" title={row.issues.join(" · ")}>
        <StatusPill status={row.status} needsSetup={row.issues.length > 0} />
      </span>
      <span className="col-start-2 row-span-2 row-start-1 md:col-start-auto md:row-span-1 md:row-start-auto">
        <RowMenu row={row} handle={handle} onDeleted={onDeleted} />
      </span>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* Toolbar                                                             */
/* ------------------------------------------------------------------ */

type StatusFilter = "ALL" | "PUBLISHED" | "DRAFT" | "SETUP";

function Segmented<T extends string>({ id, value, onChange, options }: { id: string; value: T; onChange: (v: T) => void; options: { value: T; label: ReactNode; count?: number }[] }) {
  return (
    <div className="flex rounded-[12px] border border-[#E3E5E7] bg-white p-1">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button key={o.value} type="button" onClick={() => onChange(o.value)} aria-pressed={on} className={cn("relative flex h-8 items-center gap-1.5 rounded-[8px] px-3 text-[13.5px] font-medium transition-colors", on ? "text-white" : "text-[#5A5E65] hover:text-[#151619]")}>
            {on && <motion.span layoutId={`${id}-on`} className="absolute inset-0 rounded-[8px] bg-[#151619]" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
            <span className="relative flex items-center gap-1.5">
              {o.label}
              {o.count !== undefined && <span className={cn("rounded-full px-1.5 text-[11.5px] tabular-nums", on ? "bg-white/20" : "bg-[#F1F2F4] text-[#80858C]")}>{o.count}</span>}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export function ProductsClient({ rows: initialRows, stats, handle, currency, connect, feePercent }: Props) {
  const [rows, setRows] = useState(initialRows);
  const [adding, setAdding] = useState(false);
  const [query, setQuery] = useState("");
  const [type, setType] = useState<ProductTypeId | "ALL">("ALL");
  const [status, setStatus] = useState<StatusFilter>("ALL");
  const [view, setView] = useState<"grid" | "list">("grid");

  const counts = useMemo(
    () => ({
      ALL: rows.length,
      PUBLISHED: rows.filter((r) => r.status === "PUBLISHED").length,
      DRAFT: rows.filter((r) => r.status === "DRAFT").length,
      SETUP: rows.filter((r) => r.issues.length > 0 && r.status !== "PUBLISHED").length,
    }),
    [rows],
  );
  const typesUsed = useMemo(() => TYPE_ORDER.filter((t) => rows.some((r) => r.type === t)), [rows]);

  const filtered = useMemo(
    () =>
      rows.filter(
        (r) =>
          (type === "ALL" || r.type === type) &&
          (status === "ALL" || (status === "SETUP" ? r.issues.length > 0 && r.status !== "PUBLISHED" : r.status === status)) &&
          (!query || r.title.toLowerCase().includes(query.toLowerCase())),
      ),
    [rows, type, status, query],
  );

  const onDeleted = (id: string) => (archived: boolean) => {
    setRows((prev) => prev.filter((x) => x.id !== id));
    toast.success(archived ? "Product archived" : "Product deleted");
  };

  return (
    <MotionConfig reducedMotion="user">
      <PageHeader
        eyebrow="Earn"
        icon={ShoppingBag}
        title="Products"
        description="Sell downloads, bookings and access, collect leads and take tips, all from your Card."
        actions={
          <div className="flex gap-2">
            {handle && (
              <button
                type="button"
                className={cn(buttonStyles.secondary, "group")}
                onClick={() => navigator.clipboard.writeText(`${PUBLIC_PROFILE_URL}/${handle}/shop`).then(() => toast.success("Shop link copied"))}
                title={`${PUBLIC_PROFILE_URL}/${handle}/shop`}
              >
                <Copy size={16} className="transition-transform duration-200 group-hover:-rotate-6" /> Shop link
              </button>
            )}
            <button type="button" className={cn(buttonStyles.primary, "group")} onClick={() => setAdding(true)}>
              <Plus size={17} className="transition-transform duration-300 group-hover:rotate-90" /> Add product
            </button>
          </div>
        }
      />

      {!connect.ready && <PayoutStrip connect={connect} feePercent={feePercent} />}

      {rows.length === 0 ? (
        <EmptyStore currency={currency} onAdd={() => setAdding(true)} />
      ) : (
        <>
          <StatsStrip stats={stats} currency={currency} feePercent={feePercent} />

          <LayoutGroup>
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <Segmented
                id="status"
                value={status}
                onChange={setStatus}
                options={[
                  { value: "ALL", label: "All", count: counts.ALL },
                  { value: "PUBLISHED", label: "Live", count: counts.PUBLISHED },
                  { value: "DRAFT", label: "Drafts", count: counts.DRAFT },
                  ...(counts.SETUP ? [{ value: "SETUP" as const, label: "Needs setup", count: counts.SETUP }] : []),
                ]}
              />
              <label className="flex h-10 min-w-[200px] flex-1 items-center gap-2 rounded-[12px] border border-[#E3E5E7] bg-white px-3 text-[14px] transition-colors focus-within:border-[#151619] sm:max-w-[280px]">
                <Search size={16} className="text-[#A3A7AD]" />
                <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search products" className="w-full bg-transparent outline-none placeholder:text-[#A3A7AD]" />
              </label>
              <div className="ml-auto">
                <Segmented
                  id="view"
                  value={view}
                  onChange={setView}
                  options={[
                    { value: "grid", label: <LayoutGrid size={15} aria-label="Grid" /> },
                    { value: "list", label: <List size={15} aria-label="List" /> },
                  ]}
                />
              </div>
            </div>

            {typesUsed.length > 1 && (
              <div className="mb-5 flex flex-wrap gap-2">
                {(["ALL", ...typesUsed] as const).map((t) => {
                  const on = type === t;
                  const Icon = t === "ALL" ? Sparkles : TYPE_ICON[t];
                  const tint = t === "ALL" ? { bg: "#F3F4F5", fg: "#151619" } : TYPE_TINT[t];
                  return (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setType(t)}
                      aria-pressed={on}
                      className={cn("inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-[13px] font-medium transition-colors", on ? "border-[#151619] bg-white text-[#151619]" : "border-[#E3E5E7] bg-white text-[#696C72] hover:border-[#CDD1D7]")}
                    >
                      <span className="grid size-5 place-items-center rounded-full" style={{ background: tint.bg, color: tint.fg }}>
                        <Icon size={11} strokeWidth={2.2} />
                      </span>
                      {t === "ALL" ? "All types" : PRODUCT_TYPES[t].short}
                    </button>
                  );
                })}
              </div>
            )}
          </LayoutGroup>

          {view === "grid" ? (
            <motion.div layout className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
              <AnimatePresence mode="popLayout">
                {filtered.map((r, i) => (
                  <ProductCard key={r.id} row={r} handle={handle} index={i} onDeleted={onDeleted(r.id)} />
                ))}
              </AnimatePresence>
              {status === "ALL" && type === "ALL" && !query && <AddCard key="add" onAdd={() => setAdding(true)} />}
            </motion.div>
          ) : (
            <div className="overflow-hidden rounded-[18px] border border-[#E3E5E7] bg-white">
              <div className="hidden grid-cols-[minmax(0,1fr)_110px_80px_80px_110px_130px_44px] items-center gap-4 border-b border-[#EDEEF0] px-5 py-3 text-[13px] text-[#80858C] md:grid">
                <span>Product</span>
                <span>Price</span>
                <span className="text-right">Clicks</span>
                <span className="text-right">Orders</span>
                <span className="text-right">Earned</span>
                <span>Status</span>
                <span />
              </div>
              <AnimatePresence mode="popLayout">
                {filtered.map((r, i) => (
                  <ProductRow key={r.id} row={r} handle={handle} index={i} onDeleted={onDeleted(r.id)} />
                ))}
              </AnimatePresence>
            </div>
          )}

          {filtered.length === 0 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 flex flex-col items-center gap-2 rounded-[18px] border border-dashed border-[#D6D9DE] py-12 text-center">
              <Search size={20} className="text-[#A3A7AD]" />
              <p className="text-[14px] text-[#80858C]">No products match those filters.</p>
              <button type="button" className={buttonStyles.ghost} onClick={() => { setQuery(""); setType("ALL"); setStatus("ALL"); }}>
                Clear filters
              </button>
            </motion.div>
          )}
        </>
      )}

      <NewProductDialog open={adding} onOpenChange={setAdding} currency={currency} />
    </MotionConfig>
  );
}
