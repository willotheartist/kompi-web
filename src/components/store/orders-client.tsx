"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { AnimatePresence, LayoutGroup, MotionConfig, motion } from "framer-motion";
import {
  ArrowRight,
  CalendarClock,
  Check,
  Coins,
  Copy,
  Download,
  ExternalLink,
  Gauge,
  Mail,
  Receipt,
  Search,
  ShoppingBag,
  TicketPercent,
  UserPlus,
  X,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { CountUp, EASE, PageHeader, buttonStyles } from "@/components/dashboard/ui";
import { PRODUCT_TYPES, formatBookingTime, formatMoney, type ProductTypeId } from "@/lib/store";
import { PUBLIC_PROFILE_URL } from "@/lib/urls";
import { OrderStatusPill, ProductThumb, TYPE_ICON, TYPE_TINT } from "./store-ui";
import { useTick } from "./store-showcase";

type OrderRow = {
  id: string;
  status: string;
  buyerEmail: string | null;
  buyerName: string | null;
  buyerNote: string | null;
  amountCents: number;
  feeCents: number;
  discountCode: string | null;
  discountCents: number;
  currency: string;
  createdAt: string;
  bookingStart: string | null;
  timezone: string | null;
  product: { id: string; title: string; type: ProductTypeId; coverImage: string | null; durationMin: number | null };
};

type FilterId = "all" | "sales" | "bookings" | "signups" | "abandoned";
const FILTERS: { id: FilterId; label: string }[] = [
  { id: "all", label: "All" },
  { id: "sales", label: "Sales" },
  { id: "bookings", label: "Bookings" },
  { id: "signups", label: "Signups" },
  { id: "abandoned", label: "Abandoned" },
];

const DONE = ["PAID", "FREE", "REFUNDED"];
const DAY = 86_400_000;

function matches(o: OrderRow, f: FilterId) {
  const done = DONE.includes(o.status);
  if (f === "all") return o.status !== "CANCELLED";
  if (f === "sales") return o.amountCents > 0 && done;
  if (f === "bookings") return o.product.type === "BOOKING" && done;
  if (f === "signups") return o.status === "FREE";
  return o.status === "CANCELLED" || o.status === "PENDING";
}

function relative(iso: string, now: number) {
  const diff = now - new Date(iso).getTime();
  if (diff < 60_000) return "Just now";
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m ago`;
  if (diff < DAY) return `${Math.floor(diff / 3_600_000)}h ago`;
  if (diff < 7 * DAY) return `${Math.floor(diff / DAY)}d ago`;
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" }).format(new Date(iso));
}

const fullDate = (iso: string) => new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));

const AVATAR = [
  ["#EEF1FF", "#3D5AFE"],
  ["#E9F8EF", "#12924A"],
  ["#FFF3E2", "#C46A07"],
  ["#F3EEFF", "#7C3AED"],
  ["#FDEDF2", "#DB2756"],
  ["#E8F6F8", "#0E8A9A"],
];

function Avatar({ name, size = 36 }: { name: string; size?: number }) {
  const initials = name.replace(/@.*/, "").split(/[\s._-]+/).filter(Boolean).slice(0, 2).map((p) => p[0]?.toUpperCase()).join("") || "?";
  const [bg, fg] = AVATAR[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % AVATAR.length];
  return (
    <span className="grid shrink-0 place-items-center rounded-full text-[12.5px] font-medium" style={{ width: size, height: size, background: bg, color: fg, fontSize: size * 0.36 }}>
      {initials}
    </span>
  );
}

function csv(rows: OrderRow[]) {
  const head = ["Date", "Product", "Type", "Buyer name", "Buyer email", "Status", "Amount", "Discount", "Discount code", "Kompi fee", "Currency", "Booking", "Note"];
  const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
  const body = rows.map((o) =>
    [o.createdAt, o.product.title, PRODUCT_TYPES[o.product.type].label, o.buyerName ?? "", o.buyerEmail ?? "", o.status, (o.amountCents / 100).toFixed(2), (o.discountCents / 100).toFixed(2), o.discountCode ?? "", (o.feeCents / 100).toFixed(2), o.currency.toUpperCase(), o.bookingStart ?? "", o.buyerNote ?? ""].map((v) => esc(String(v))).join(","),
  );
  const blob = new Blob([[head.join(","), ...body].join("\n")], { type: "text/csv" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "kompi-orders.csv";
  a.click();
  URL.revokeObjectURL(a.href);
}

/* ------------------------------------------------------------------ */
/* Empty state: a live order feed                                      */
/* ------------------------------------------------------------------ */

const FEED: { icon: LucideIcon; tint: [string, string]; title: string; text: string; amount: string }[] = [
  { icon: ShoppingBag, tint: ["#EEF1FF", "#3D5AFE"], title: "New sale", text: "Notion planner · Sam K.", amount: "£12" },
  { icon: UserPlus, tint: ["#E9F8EF", "#12924A"], title: "New signup", text: "Free checklist · alex@studio.com", amount: "Free" },
  { icon: CalendarClock, tint: ["#FFF3E2", "#C46A07"], title: "Call booked", text: "Thu 14:00 · Priya M.", amount: "£40" },
  { icon: Coins, tint: ["#FDEDF2", "#DB2756"], title: "New tip", text: "“Love your work!” · Jo", amount: "£5" },
  { icon: TicketPercent, tint: ["#F3EEFF", "#7C3AED"], title: "Code used", text: "LAUNCH20 · Preset pack", amount: "£15.20" },
];

function LiveFeed() {
  const tick = useTick(2200);
  const items = [0, 1, 2, 3].map((i) => ({ key: tick - i, ...FEED[(((tick - i) % FEED.length) + FEED.length) % FEED.length] }));
  return (
    <div className="relative mx-auto w-full max-w-[360px]">
      <div className="mb-3 flex items-center gap-2 text-[12.5px] font-medium text-[#696C72]">
        <motion.span className="size-2 rounded-full bg-[#12A150]" animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 1.6, repeat: Infinity }} /> Live
      </div>
      <div className="relative h-[292px] overflow-hidden">
        <AnimatePresence initial={false}>
          {items.map((it, i) => (
            <motion.div
              key={it.key}
              layout
              initial={{ opacity: 0, y: -24, scale: 0.96 }}
              animate={{ opacity: 1 - i * 0.22, y: 0, scale: 1 - i * 0.02 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ type: "spring", stiffness: 260, damping: 26 }}
              className="mb-2.5 flex items-center gap-3 rounded-[16px] border border-[#E3E5E7] bg-white p-3"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-[12px]" style={{ background: it.tint[0], color: it.tint[1] }}>
                <it.icon size={18} strokeWidth={1.9} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[14px] font-medium text-[#151619]">{it.title}</span>
                <span className="block truncate text-[12.5px] text-[#80858C]">{it.text}</span>
              </span>
              <span className="text-[14px] font-medium tabular-nums text-[#151619]">{it.amount}</span>
            </motion.div>
          ))}
        </AnimatePresence>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#FAFAFB] to-transparent" />
      </div>
    </div>
  );
}

function OrdersEmpty({ handle }: { handle: string | null }) {
  const shopUrl = handle ? `${PUBLIC_PROFILE_URL}/${handle}/shop` : null;
  return (
    <section className="overflow-hidden rounded-[22px] border border-[#E3E5E7] bg-white">
      <div className="grid items-center gap-8 p-6 sm:p-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div>
          <motion.span initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: EASE }} className="inline-flex items-center gap-1.5 rounded-full bg-[#E9F8EF] px-2.5 py-1 text-[12.5px] font-medium text-[#0D7A3C]">
            <Check size={13} /> Ready for your first order
          </motion.span>
          <motion.h2 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE, delay: 0.05 }} className="mt-4 text-[30px] font-medium leading-[1.08] tracking-[-0.05em] text-[#151619] sm:text-[38px]">
            Every sale, booking and signup, in one place.
          </motion.h2>
          <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE, delay: 0.1 }} className="mt-3 max-w-md text-[15.5px] leading-relaxed text-[#696C72]">
            When someone buys, books a call or grabs a freebie, it lands here and you get an email straight away.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE, delay: 0.15 }} className="mt-6 flex flex-wrap gap-2">
            <Link href="/dashboard/earn/products" className={cn(buttonStyles.primary, "group h-11 px-5")}>
              Go to products <ArrowRight size={16} className="transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
            {shopUrl && (
              <button type="button" className={cn(buttonStyles.secondary, "h-11")} onClick={() => navigator.clipboard.writeText(shopUrl).then(() => toast.success("Shop link copied"))}>
                <Copy size={16} /> Copy shop link
              </button>
            )}
          </motion.div>
          <ul className="mt-8 space-y-3">
            {[
              { icon: Mail, text: "An email for every order, with the buyer's details" },
              { icon: CalendarClock, text: "Upcoming calls listed at the top" },
              { icon: Download, text: "Export everything to a spreadsheet" },
            ].map((t, i) => (
              <motion.li key={t.text} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4, ease: EASE, delay: 0.25 + i * 0.08 }} className="flex items-center gap-3 text-[14px] text-[#3C4045]">
                <span className="grid size-8 place-items-center rounded-[9px] border border-[#EDEEF0] bg-[#F8F9FA] text-[#5A5E65]">
                  <t.icon size={15} />
                </span>
                {t.text}
              </motion.li>
            ))}
          </ul>
        </div>
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE, delay: 0.15 }} className="rounded-[20px] border border-[#EDEEF0] bg-[#FAFAFB] p-5 sm:p-6" style={{ backgroundImage: "radial-gradient(circle at 1px 1px, #E3E5E7 1px, transparent 0)", backgroundSize: "16px 16px" }}>
          <LiveFeed />
        </motion.div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Stats                                                               */
/* ------------------------------------------------------------------ */

function Tile({ icon: Icon, tint, label, children, hint }: { icon: LucideIcon; tint: string; label: string; children: ReactNode; hint?: ReactNode }) {
  return (
    <motion.div
      variants={{ hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE } } }}
      whileHover={{ y: -2 }}
      className="group flex flex-col rounded-[18px] border border-[#E3E5E7] bg-white p-4 transition-colors hover:border-[#CDD1D7] sm:p-5"
    >
      <div className="flex items-center justify-between">
        <span className="text-[13px] text-[#696C72]">{label}</span>
        <span className={cn("grid size-8 place-items-center rounded-[9px] transition-transform duration-300 group-hover:-rotate-6", tint)}>
          <Icon size={15} strokeWidth={1.9} />
        </span>
      </div>
      <div className="mt-2 flex-1">{children}</div>
      {hint && <div className="mt-2 text-[12px] text-[#A3A7AD]">{hint}</div>}
    </motion.div>
  );
}

function Stats({ orders, currency, upcoming }: { orders: OrderRow[]; currency: string; upcoming: number }) {
  const [now] = useState(() => Date.now());
  const paid = orders.filter((o) => o.status === "PAID");
  const earned = paid.reduce((a, o) => a + o.amountCents - o.feeCents, 0);
  const done = orders.filter((o) => ["PAID", "FREE"].includes(o.status));
  const mix = {
    sales: done.filter((o) => o.amountCents > 0 && o.product.type !== "BOOKING").length,
    bookings: done.filter((o) => o.product.type === "BOOKING").length,
    signups: done.filter((o) => o.status === "FREE" && o.product.type !== "BOOKING").length,
  };
  const avg = paid.length ? Math.round(paid.reduce((a, o) => a + o.amountCents, 0) / paid.length) : 0;
  const start = now - 29 * DAY;
  const daily = Array.from({ length: 30 }, () => 0);
  for (const o of paid) {
    const i = Math.floor((new Date(o.createdAt).getTime() - start) / DAY);
    if (i >= 0 && i < 30) daily[i] += o.amountCents - o.feeCents;
  }
  const max = Math.max(...daily);
  const total = Math.max(1, mix.sales + mix.bookings + mix.signups);
  const segs = [
    { n: mix.sales, color: "#3D5AFE", label: "Sales" },
    { n: mix.bookings, color: "#C46A07", label: "Bookings" },
    { n: mix.signups, color: "#12924A", label: "Signups" },
  ];
  return (
    <motion.div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4" initial="hidden" animate="show" variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06 } } }}>
      <Tile icon={Coins} tint="bg-[#EDF9F2] text-[#12924A]" label="Earned" hint="Last 30 days">
        <CountUp value={earned} format={(n) => formatMoney(Math.round(n), currency)} className="block text-[28px] font-medium tracking-[-0.045em] text-[#151619]" />
        <div className="mt-3 flex h-8 items-end gap-[2px]" aria-hidden>
          {daily.map((v, i) => (
            <motion.span key={i} className={cn("flex-1 origin-bottom rounded-[2px]", v ? "bg-[#151619]" : "bg-[#ECEEF0]")} style={{ height: v && max ? `${Math.max(14, (v / max) * 100)}%` : "14%" }} initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ duration: 0.4, ease: EASE, delay: 0.25 + i * 0.012 }} />
          ))}
        </div>
      </Tile>
      <Tile icon={Receipt} tint="bg-[#F1F3FF] text-[#3D5AFE]" label="Completed" hint={<span className="flex flex-wrap gap-x-3">{segs.map((s) => <span key={s.label} className="inline-flex items-center gap-1"><span className="size-1.5 rounded-full" style={{ background: s.color }} />{s.n} {s.label.toLowerCase()}</span>)}</span>}>
        <CountUp value={done.length} className="block text-[28px] font-medium tracking-[-0.045em] text-[#151619]" />
        <div className="mt-3 flex h-1.5 overflow-hidden rounded-full bg-[#ECEEF0]">
          {segs.map((s, i) => (
            <motion.span key={s.label} style={{ background: s.color }} initial={{ width: 0 }} animate={{ width: `${(s.n / total) * 100}%` }} transition={{ duration: 0.8, ease: EASE, delay: 0.3 + i * 0.1 }} />
          ))}
        </div>
      </Tile>
      <Tile icon={Gauge} tint="bg-[#F4EFFF] text-[#7C3AED]" label="Average order" hint={`Across ${paid.length} paid order${paid.length === 1 ? "" : "s"}`}>
        <CountUp value={avg} format={(n) => formatMoney(Math.round(n), currency)} className="block text-[28px] font-medium tracking-[-0.045em] text-[#151619]" />
      </Tile>
      <Tile icon={CalendarClock} tint="bg-[#FFF7EA] text-[#B86A00]" label="Upcoming calls" hint={upcoming ? "Booked and confirmed" : "Nothing booked yet"}>
        <CountUp value={upcoming} className="block text-[28px] font-medium tracking-[-0.045em] text-[#151619]" />
      </Tile>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* Coming up                                                           */
/* ------------------------------------------------------------------ */

function ComingUp({ orders, onOpen }: { orders: OrderRow[]; onOpen: (o: OrderRow) => void }) {
  return (
    <section className="mb-5 rounded-[18px] border border-[#E3E5E7] bg-white p-4 sm:p-5">
      <p className="mb-3 flex items-center gap-2 text-[15px] font-medium tracking-[-0.01em] text-[#151619]">
        <CalendarClock size={16} className="text-[#C46A07]" /> Coming up
      </p>
      <div className="flex snap-x gap-3 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {orders.map((o, i) => {
          const d = new Date(o.bookingStart!);
          const tz = o.timezone ?? "Europe/London";
          const day = new Intl.DateTimeFormat("en-GB", { day: "numeric", timeZone: tz }).format(d);
          const mon = new Intl.DateTimeFormat("en-GB", { month: "short", timeZone: tz }).format(d);
          const time = new Intl.DateTimeFormat("en-GB", { weekday: "short", hour: "2-digit", minute: "2-digit", timeZone: tz }).format(d);
          return (
            <motion.button
              key={o.id}
              type="button"
              onClick={() => onOpen(o)}
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, ease: EASE, delay: i * 0.06 }}
              whileHover={{ y: -2 }}
              className="flex w-[280px] shrink-0 snap-start items-center gap-3 rounded-[14px] border border-[#EDEEF0] p-3 text-left transition-colors hover:border-[#151619]"
            >
              <span className="grid w-12 shrink-0 overflow-hidden rounded-[11px] border border-[#F3E3C7] text-center">
                <span className="bg-[#C46A07] py-0.5 text-[10.5px] font-medium uppercase tracking-wide text-white">{mon}</span>
                <span className="bg-[#FFF7EA] py-1 text-[18px] font-medium tabular-nums text-[#151619]">{day}</span>
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[14px] font-medium text-[#151619]">{o.buyerName || o.buyerEmail}</span>
                <span className="block text-[12.5px] text-[#C46A07]">
                  {time}
                  {o.product.durationMin ? ` · ${o.product.durationMin} min` : ""}
                </span>
                <span className="block truncate text-[12px] text-[#A3A7AD]">{o.product.title}</span>
              </span>
            </motion.button>
          );
        })}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Order panel                                                         */
/* ------------------------------------------------------------------ */

function Line({ label, value, strong, muted }: { label: ReactNode; value: ReactNode; strong?: boolean; muted?: boolean }) {
  return (
    <div className={cn("flex items-center justify-between gap-4 py-1.5 text-[14px]", strong ? "font-medium text-[#151619]" : muted ? "text-[#80858C]" : "text-[#3C4045]")}>
      <span>{label}</span>
      <span className="tabular-nums">{value}</span>
    </div>
  );
}

function OrderPanel({ order, onClose }: { order: OrderRow; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  const who = order.buyerName || order.buyerEmail || "Unknown buyer";
  const m = (c: number) => formatMoney(c, order.currency);
  const Icon = TYPE_ICON[order.product.type];
  const tint = TYPE_TINT[order.product.type];
  return (
    <>
      <motion.div className="fixed inset-0 z-40 bg-[#151619]/15" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
      <motion.aside
        role="dialog"
        aria-label={`Order from ${who}`}
        className="fixed inset-y-0 right-0 z-50 flex w-full max-w-[440px] flex-col border-l border-[#E3E5E7] bg-white"
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ type: "spring", stiffness: 320, damping: 34 }}
      >
        <div className="flex items-center justify-between border-b border-[#EDEEF0] px-5 py-4">
          <OrderStatusPill status={order.status} />
          <button type="button" className={buttonStyles.icon} onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>
        <div className="flex-1 space-y-6 overflow-y-auto px-5 py-6">
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: EASE, delay: 0.1 }}>
            <p className="text-[13px] text-[#80858C]">{fullDate(order.createdAt)}</p>
            <p className="mt-1 text-[34px] font-medium tracking-[-0.05em] text-[#151619]">{order.amountCents ? m(order.amountCents) : "Free"}</p>
            <Link href={`/dashboard/earn/products/${order.product.id}`} className="group mt-2 inline-flex items-center gap-2 rounded-full border border-[#E3E5E7] py-1 pl-1 pr-3 text-[13px] text-[#3C4045] hover:border-[#151619]">
              <span className="grid size-6 place-items-center rounded-full" style={{ background: tint.bg, color: tint.fg }}>
                <Icon size={12} strokeWidth={2.2} />
              </span>
              {order.product.title}
              <ArrowRight size={13} className="transition-transform group-hover:translate-x-0.5" />
            </Link>
          </motion.div>

          <motion.section initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: EASE, delay: 0.15 }} className="rounded-[16px] border border-[#EDEEF0] p-4">
            <div className="flex items-center gap-3">
              <Avatar name={who} size={44} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[15px] font-medium text-[#151619]">{who}</p>
                {order.buyerEmail && <p className="truncate text-[13px] text-[#80858C]">{order.buyerEmail}</p>}
              </div>
              {order.buyerEmail && (
                <button type="button" className={buttonStyles.icon} aria-label="Copy email" onClick={() => navigator.clipboard.writeText(order.buyerEmail!).then(() => toast.success("Email copied"))}>
                  <Copy size={15} />
                </button>
              )}
            </div>
            {order.buyerNote && <p className="mt-3 rounded-[12px] bg-[#F8F9FA] px-3.5 py-2.5 text-[13.5px] leading-relaxed text-[#3C4045]">“{order.buyerNote}”</p>}
          </motion.section>

          {order.bookingStart && (
            <motion.section initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: EASE, delay: 0.2 }} className="flex items-center gap-3 rounded-[16px] border border-[#F3E3C7] bg-[#FFF9F0] p-4">
              <span className="grid size-10 place-items-center rounded-[11px] bg-[#FFF3E2] text-[#C46A07]">
                <CalendarClock size={18} />
              </span>
              <span>
                <span className="block text-[14px] font-medium text-[#151619]">{formatBookingTime(order.bookingStart, order.timezone ?? "Europe/London", order.product.durationMin)}</span>
                <span className="block text-[12.5px] text-[#8A5A00]">{order.timezone?.replace(/_/g, " ")}</span>
              </span>
            </motion.section>
          )}

          {order.amountCents > 0 && (
            <motion.section initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: EASE, delay: 0.25 }}>
              <p className="mb-1 text-[13px] font-medium text-[#80858C]">Money</p>
              <div className="divide-y divide-[#F1F2F4]">
                {order.discountCents > 0 && <Line label="Price" value={m(order.amountCents + order.discountCents)} muted />}
                {order.discountCents > 0 && (
                  <Line
                    label={
                      <span className="inline-flex items-center gap-1.5">
                        Discount <span className="rounded-[6px] border border-dashed border-[#CDD1D7] px-1.5 font-mono text-[12px]">{order.discountCode}</span>
                      </span>
                    }
                    value={`−${m(order.discountCents)}`}
                    muted
                  />
                )}
                <Line label="Buyer paid" value={m(order.amountCents)} />
                <Line label="Kompi fee" value={order.feeCents ? `−${m(order.feeCents)}` : m(0)} muted />
                <Line label="You get" value={m(order.amountCents - order.feeCents)} strong />
              </div>
              <p className="mt-1 text-[12px] text-[#A3A7AD]">Before Stripe&apos;s card fee.</p>
            </motion.section>
          )}

          <motion.section initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: EASE, delay: 0.3 }}>
            <p className="mb-1 text-[13px] font-medium text-[#80858C]">Details</p>
            <Line label="Type" value={PRODUCT_TYPES[order.product.type].label} muted />
            <Line
              label="Order ID"
              value={
                <button type="button" className="inline-flex items-center gap-1.5 font-mono text-[12.5px] text-[#3C4045] hover:text-[#151619]" onClick={() => navigator.clipboard.writeText(order.id).then(() => toast.success("Order ID copied"))}>
                  {order.id.slice(-10)} <Copy size={12} />
                </button>
              }
              muted
            />
          </motion.section>
        </div>
        <div className="flex gap-2 border-t border-[#EDEEF0] p-4">
          {order.buyerEmail && (
            <a href={`mailto:${order.buyerEmail}?subject=${encodeURIComponent(`Your order: ${order.product.title}`)}`} className={cn(buttonStyles.primary, "flex-1 justify-center")}>
              <Mail size={16} /> Email buyer
            </a>
          )}
          <Link href={`/dashboard/earn/products/${order.product.id}`} className={cn(buttonStyles.secondary, "flex-1 justify-center")}>
            <ExternalLink size={15} /> Product
          </Link>
        </div>
      </motion.aside>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export function OrdersClient({ orders, handle, requested }: { requested?: string; orders: OrderRow[]; handle: string | null }) {
  const [filter, setFilter] = useState<FilterId>("all");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<OrderRow | null>(() => orders.find(o => o.id === requested) ?? null);
  const [now] = useState(() => Date.now());

  const upcoming = useMemo(
    () =>
      orders
        .filter((o) => o.bookingStart && ["PAID", "FREE"].includes(o.status) && new Date(o.bookingStart).getTime() > now)
        .sort((a, b) => a.bookingStart!.localeCompare(b.bookingStart!)),
    [orders, now],
  );
  const counts = useMemo(() => Object.fromEntries(FILTERS.map((f) => [f.id, orders.filter((o) => matches(o, f.id)).length])) as Record<FilterId, number>, [orders]);
  const shown = useMemo(() => {
    const q = query.toLowerCase();
    return orders.filter((o) => matches(o, filter) && (!q || [o.buyerEmail, o.buyerName, o.product.title, o.discountCode].some((v) => v?.toLowerCase().includes(q))));
  }, [orders, filter, query]);
  const currency = orders[0]?.currency ?? "gbp";

  return (
    <MotionConfig reducedMotion="user">
      <PageHeader
        eyebrow="Earn"
        icon={Receipt}
        title="Orders"
        description="Sales, bookings and signups from your products."
        actions={
          orders.length > 0 && (
            <button type="button" className={cn(buttonStyles.secondary, "group")} onClick={() => csv(shown)}>
              <Download size={16} className="transition-transform duration-200 group-hover:translate-y-0.5" /> Export CSV
            </button>
          )
        }
      />

      {orders.length === 0 ? (
        <OrdersEmpty handle={handle} />
      ) : (
        <>
          {orders.every(o => o.currency === currency) ?
            <Stats orders={orders} currency={currency} upcoming={upcoming.length} /> :
            <Link href="/dashboard/earn/kompipay" className="mb-4 inline-flex items-center gap-2 text-sm">View sales and fees by currency in KompiPay <ArrowRight size={15} /></Link>}
          {upcoming.length > 0 && <ComingUp orders={upcoming.slice(0, 8)} onOpen={setOpen} />}

          <div className="mb-3 flex flex-wrap items-center gap-2">
            <LayoutGroup id="order-filters">
              <div className="flex max-w-full overflow-x-auto rounded-[12px] border border-[#E3E5E7] bg-white p-1 [scrollbar-width:none]">
                {FILTERS.map((f) => {
                  const on = filter === f.id;
                  return (
                    <button key={f.id} type="button" onClick={() => setFilter(f.id)} aria-pressed={on} className={cn("relative flex h-8 shrink-0 items-center gap-1.5 rounded-[8px] px-3 text-[13.5px] font-medium transition-colors", on ? "text-white" : "text-[#5A5E65] hover:text-[#151619]")}>
                      {on && <motion.span layoutId="order-filter-on" className="absolute inset-0 rounded-[8px] bg-[#151619]" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
                      <span className="relative">{f.label}</span>
                      <span className={cn("relative rounded-full px-1.5 text-[11.5px] tabular-nums", on ? "bg-white/20" : "bg-[#F1F2F4] text-[#80858C]")}>{counts[f.id]}</span>
                    </button>
                  );
                })}
              </div>
            </LayoutGroup>
            <label className="flex h-10 min-w-[220px] flex-1 items-center gap-2 rounded-[12px] border border-[#E3E5E7] bg-white px-3 text-[14px] transition-colors focus-within:border-[#151619] sm:max-w-xs">
              <Search size={16} className="text-[#A3A7AD]" />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search buyers, products or codes" className="w-full bg-transparent outline-none placeholder:text-[#A3A7AD]" />
            </label>
          </div>

          <div className="overflow-hidden rounded-[18px] border border-[#E3E5E7] bg-white">
            <div className="hidden grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_110px_130px_100px] gap-4 border-b border-[#EDEEF0] px-5 py-3 text-[13px] text-[#80858C] md:grid">
              <span>Buyer</span>
              <span>Product</span>
              <span className="text-right">Amount</span>
              <span>Status</span>
              <span className="text-right">When</span>
            </div>
            <AnimatePresence initial={false} mode="popLayout">
              {shown.map((o, i) => {
                const who = o.buyerName || o.buyerEmail || "Unknown buyer";
                return (
                  <motion.button
                    type="button"
                    layout="position"
                    key={o.id}
                    onClick={() => setOpen(o)}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3, ease: EASE, delay: Math.min(i, 10) * 0.025 }}
                    className="group grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 border-b border-[#EDEEF0] px-4 py-3.5 text-left transition-colors last:border-b-0 hover:bg-[#FAFAFB] sm:px-5 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_110px_130px_100px]"
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <Avatar name={who} />
                      <span className="min-w-0">
                        <span className="block truncate text-[14.5px] font-medium text-[#151619]">{who}</span>
                        <span className="block truncate text-[12.5px] text-[#80858C]">
                          {o.buyerName && o.buyerEmail ? o.buyerEmail : o.buyerNote ? `“${o.buyerNote}”` : PRODUCT_TYPES[o.product.type].short}
                        </span>
                      </span>
                    </span>
                    <span className="col-span-2 flex min-w-0 items-center gap-2.5 md:col-span-1">
                      <ProductThumb type={o.product.type} cover={o.product.coverImage} size={32} />
                      <span className="min-w-0">
                        <span className="block truncate text-[14px] text-[#151619]">{o.product.title}</span>
                        {o.bookingStart ? (
                          <span className="block truncate text-[12.5px] text-[#C46A07]">{formatBookingTime(o.bookingStart, o.timezone ?? "Europe/London")}</span>
                        ) : o.discountCode ? (
                          <span className="inline-flex items-center gap-1 text-[12px] text-[#7C3AED]">
                            <TicketPercent size={12} /> {o.discountCode}
                          </span>
                        ) : null}
                      </span>
                    </span>
                    <span className="col-start-2 row-start-1 text-right text-[14.5px] font-medium tabular-nums text-[#151619] md:col-start-auto md:row-start-auto">{o.amountCents ? formatMoney(o.amountCents, o.currency) : "Free"}</span>
                    <span>
                      <OrderStatusPill status={o.status} />
                    </span>
                    <span className="text-right text-[13px] text-[#80858C]" title={fullDate(o.createdAt)}>
                      {relative(o.createdAt, now)}
                    </span>
                  </motion.button>
                );
              })}
            </AnimatePresence>
            {shown.length === 0 && (
              <div className="flex flex-col items-center gap-2 px-5 py-12 text-center">
                <Search size={20} className="text-[#A3A7AD]" />
                <p className="text-[14px] text-[#80858C]">Nothing here yet.</p>
              </div>
            )}
          </div>
        </>
      )}

      <AnimatePresence>{open && <OrderPanel key={open.id} order={open} onClose={() => setOpen(null)} />}</AnimatePresence>
    </MotionConfig>
  );
}
