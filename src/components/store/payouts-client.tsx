"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, LayoutGroup, MotionConfig, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  CalendarClock,
  ChevronDown,
  CircleAlert,
  CircleCheck,
  CircleHelp,
  Coins,
  CreditCard,
  Globe,
  Hourglass,
  Landmark,
  Loader2,
  Lock,
  Percent,
  Receipt,
  Rocket,
  ScanSearch,
  ShieldCheck,
  Sparkles,
  UserRound,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import { CountUp, EASE, PageHeader, buttonStyles } from "@/components/dashboard/ui";
import { CURRENCIES, formatMoney } from "@/lib/store";
import { payoutPhase, payoutSteps, type ConnectSnapshot, type PayoutPhase, type StepId, type StepState } from "@/lib/payouts";
import { cn } from "@/lib/utils";
import { EmbeddedNotices, EmbeddedOnboarding, STRIPE_PUBLISHABLE_KEY } from "./embedded-connect";

export type BankInfo = { kind: "bank" | "card"; name: string; last4: string; currency: string | null };

type Props = {
  snapshot: ConnectSnapshot;
  bank: BankInfo | null;
  schedule: string | null;
  currency: string;
  feePercent: number;
  earnedCents: number;
  sales: number;
  daily: number[];
  recentSales: number;
};

const COUNTRIES: [string, string][] = [
  ["GB", "United Kingdom"], ["US", "United States"], ["IE", "Ireland"], ["FR", "France"], ["ES", "Spain"], ["DE", "Germany"], ["IT", "Italy"], ["NL", "Netherlands"], ["PT", "Portugal"], ["BE", "Belgium"], ["SE", "Sweden"], ["DK", "Denmark"], ["NO", "Norway"], ["FI", "Finland"], ["PL", "Poland"], ["AT", "Austria"], ["CH", "Switzerland"], ["CA", "Canada"], ["AU", "Australia"], ["NZ", "New Zealand"], ["AE", "United Arab Emirates"], ["SG", "Singapore"], ["JP", "Japan"],
];

const PHASE: Record<PayoutPhase, { label: string; title: string; text: string; icon: LucideIcon; bg: string; fg: string; dot: string; tile: string }> = {
  none: { label: "Not set up", title: "Get paid for what you sell", text: "Takes about 5 minutes. Free products and lead magnets already work without it.", icon: Wallet, bg: "#F3F4F5", fg: "#5A5E65", dot: "#A3A7AD", tile: "bg-[#F6F7F8] text-[#151619]" },
  unfinished: { label: "In progress", title: "Finish setting up payouts", text: "Pick up where you left off. Stripe saves everything as you go.", icon: Hourglass, bg: "#FFF4E0", fg: "#9A5B00", dot: "#E8A317", tile: "bg-[#FFF7EA] text-[#B86A00]" },
  review: { label: "In review", title: "Stripe is checking your details", text: "Usually a few minutes, sometimes a day. Keep building products in the meantime.", icon: ScanSearch, bg: "#EEF1FF", fg: "#2B3FB8", dot: "#3D5AFE", tile: "bg-[#F1F3FF] text-[#3D5AFE]" },
  attention: { label: "Action needed", title: "Stripe needs a bit more from you", text: "Add the missing details so your payouts aren't held up.", icon: CircleAlert, bg: "#FDEDEE", fg: "#B4232F", dot: "#E5484D", tile: "bg-[#FDF1F2] text-[#D13340]" },
  live: { label: "Live", title: "Payouts are on", text: "Paid products are live. Money goes straight to your bank.", icon: BadgeCheck, bg: "#E9F8EF", fg: "#0D7A3C", dot: "#12A150", tile: "bg-[#EDF9F2] text-[#12924A]" },
};

const STEP: Record<StepId, { title: string; text: string; short: string; icon: LucideIcon; eta: string }> = {
  account: { title: "Create your Stripe account", short: "Account", text: "Choose your country. Stripe runs payments for Kompi.", icon: Sparkles, eta: "1 min" },
  details: { title: "Add your details", short: "Details", text: "Name, date of birth and address. Stripe may ask for ID.", icon: UserRound, eta: "3 min" },
  bank: { title: "Connect your bank", short: "Bank", text: "Where Stripe sends the money you make.", icon: Landmark, eta: "1 min" },
  review: { title: "Stripe checks everything", short: "Review", text: "Automatic. Usually done in minutes.", icon: ShieldCheck, eta: "Automatic" },
  live: { title: "Start selling", short: "Live", text: "Paid products go live and money flows to your bank.", icon: Rocket, eta: "" },
};

const CURRENCY_META: Record<string, { symbol: string; name: string }> = {
  gbp: { symbol: "£", name: "Pound sterling" },
  usd: { symbol: "$", name: "US dollar" },
  eur: { symbol: "€", name: "Euro" },
  cad: { symbol: "C$", name: "Canadian dollar" },
  aud: { symbol: "A$", name: "Australian dollar" },
};

const card = "rounded-[20px] border border-[#E3E5E7] bg-white";

export function PayoutsClient({ snapshot, bank, schedule, currency: initialCurrency, feePercent, earnedCents, sales, daily, recentSales }: Props) {
  const [busy, setBusy] = useState<"connect" | "dashboard" | null>(null);
  const [country, setCountry] = useState("GB");
  const [currency, setCurrency] = useState(initialCurrency);
  const [setupOpen, setSetupOpen] = useState(false);
  const router = useRouter();
  const embedded = Boolean(STRIPE_PUBLISHABLE_KEY);
  const phase = payoutPhase(snapshot);
  const steps = payoutSteps(snapshot);

  function start() {
    if (embedded) setSetupOpen(true);
    else go("connect");
  }

  async function go(kind: "connect" | "dashboard") {
    setBusy(kind);
    try {
      const res = await fetch(kind === "connect" ? "/api/store/connect" : "/api/store/connect/dashboard", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(kind === "connect" && !snapshot.started ? { country } : {}) });
      const json = await res.json();
      if (!res.ok || !json.url) throw new Error(json.error || "Something went wrong");
      window.location.href = json.url;
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Something went wrong");
      setBusy(null);
    }
  }

  async function saveCurrency(next: string) {
    if (next === currency) return;
    const prev = currency;
    setCurrency(next);
    const res = await fetch("/api/store/settings", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ storeCurrency: next }) });
    if (res.ok) toast.success(`Prices are now in ${next.toUpperCase()}`);
    else {
      setCurrency(prev);
      toast.error("Couldn't change currency");
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      <PageHeader
        eyebrow="Earn"
        icon={Wallet}
        title="Payouts"
        description="Kompi uses Stripe to take payments and send money to your bank."
        actions={
          snapshot.started && phase !== "unfinished" ? (
            <button type="button" className={cn(buttonStyles.secondary, "group")} onClick={() => go("dashboard")} disabled={busy !== null}>
              {busy === "dashboard" ? <Loader2 size={16} className="animate-spin" /> : <Landmark size={16} />}
              Balance & payouts
              <ArrowUpRight size={15} className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </button>
          ) : null
        }
      />

      <LayoutGroup>
        <AnimatePresence mode="popLayout" initial={false}>
          {setupOpen && embedded && phase !== "live" ? (
            <OnboardingPanel
              key="onboarding"
              steps={steps}
              country={phase === "none" ? country : undefined}
              onClose={() => setSetupOpen(false)}
              onDone={() => {
                setSetupOpen(false);
                toast.success("Thanks! We'll let you know as soon as payouts are on.");
                router.refresh();
              }}
            />
          ) : (
            <SetupCard
              key="setup"
              phase={phase}
              steps={steps}
              bank={bank}
              schedule={schedule}
              country={country}
              onCountry={setCountry}
              onStart={start}
              busy={busy === "connect"}
            />
          )}
        </AnimatePresence>
      </LayoutGroup>

      {embedded && (phase === "live" || phase === "review" || phase === "attention") && (
        <div className="mt-5">
          <EmbeddedNotices />
        </div>
      )}

      <motion.div
        className="mt-5 grid gap-5 md:grid-cols-3"
        initial="hidden"
        animate="show"
        variants={{ hidden: {}, show: { transition: { staggerChildren: 0.07, delayChildren: 0.15 } } }}
      >
        <StatTile icon={Coins} label="Earned on Kompi" hint="After Kompi fees, before Stripe fees">
          <CountUp value={earnedCents} format={(n) => formatMoney(Math.round(n), currency)} className="text-[32px] font-medium tracking-[-0.045em]" />
          <DailyBars daily={daily} />
        </StatTile>
        <StatTile icon={Receipt} label="Paid orders" hint={`${recentSales} in the last 30 days`}>
          <CountUp value={sales} className="text-[32px] font-medium tracking-[-0.045em]" />
          <SalesDots count={Math.min(recentSales, 30)} />
        </StatTile>
        <StatTile icon={Percent} label="Kompi fee" hint={feePercent ? "0% on paid plans" : "Your plan keeps every penny"}>
          <div className="flex items-center justify-between gap-4">
            <span className="text-[32px] font-medium tracking-[-0.045em] tabular-nums">{feePercent}%</span>
            <KeepRing keep={100 - feePercent} />
          </div>
          {feePercent ? (
            <Link href="/dashboard/settings/billing" className="group mt-3 inline-flex items-center gap-1 text-[13px] font-medium text-[#151619]">
              Upgrade to keep 100% <ArrowRight size={14} className="transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
          ) : (
            <p className="mt-3 text-[13px] text-[#0D7A3C]">You keep 100% of every sale</p>
          )}
        </StatTile>
      </motion.div>

      <Reveal className="mt-5">
        <MoneyFlow feePercent={feePercent} bank={bank} schedule={schedule} />
      </Reveal>

      <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:items-start">
        <Reveal>
          <CurrencyPicker value={currency} onChange={saveCurrency} />
        </Reveal>
        <Reveal delay={0.06}>
          <Faq feePercent={feePercent} schedule={schedule} />
        </Reveal>
      </div>
    </MotionConfig>
  );
}

/* ------------------------------------------------------------------ */
/* Setup card                                                          */
/* ------------------------------------------------------------------ */

function SetupCard({
  phase,
  steps,
  bank,
  schedule,
  country,
  onCountry,
  onStart,
  busy,
}: {
  phase: PayoutPhase;
  steps: { id: StepId; state: StepState }[];
  bank: BankInfo | null;
  schedule: string | null;
  country: string;
  onCountry: (c: string) => void;
  onStart: () => void;
  busy: boolean;
}) {
  const [expanded, setExpanded] = useState(phase !== "live");
  const p = PHASE[phase];
  const done = steps.filter((s) => s.state === "done").length;
  const needsAction = phase === "none" || phase === "unfinished" || phase === "attention";

  return (
    <motion.section
      layout
      layoutId="payout-card"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5, ease: EASE }}
      className={cn(card, "overflow-hidden")}
    >
      <motion.div layout="position" className="flex flex-wrap items-start gap-4 p-5 sm:p-7">
        <motion.span
          initial={{ scale: 0.6, rotate: -12, opacity: 0 }}
          animate={{ scale: 1, rotate: 0, opacity: 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 16, delay: 0.1 }}
          className={cn("grid size-14 shrink-0 place-items-center rounded-[16px] border border-[#EDEEF0]", p.tile)}
        >
          <p.icon size={26} strokeWidth={1.7} />
        </motion.span>
        <div className="order-last w-full min-w-0 sm:order-none sm:w-auto sm:flex-1">
          <PhasePill phase={phase} />
          <h2 className="mt-2 text-[22px] font-medium leading-tight tracking-[-0.035em] text-[#151619] sm:text-[24px]">{p.title}</h2>
          <p className="mt-1 max-w-xl text-[14.5px] leading-relaxed text-[#696C72]">{p.text}</p>
          {phase === "live" && (bank || schedule) && (
            <div className="mt-3 flex flex-wrap gap-2">
              {bank && <Chip icon={bank.kind === "bank" ? Landmark : CreditCard}>{bank.name} •••• {bank.last4}</Chip>}
              {schedule && <Chip icon={CalendarClock}>{schedule}</Chip>}
            </div>
          )}
        </div>
        <div className="ml-auto flex items-center gap-2 sm:ml-0">
          <ProgressPill done={done} total={steps.length} />
          <button type="button" onClick={() => setExpanded((v) => !v)} className={buttonStyles.icon} aria-expanded={expanded} aria-label={expanded ? "Hide steps" : "Show steps"}>
            <motion.span animate={{ rotate: expanded ? 180 : 0 }} transition={{ duration: 0.3, ease: EASE }} className="grid place-items-center">
              <ChevronDown size={18} />
            </motion.span>
          </button>
        </div>
      </motion.div>

      <motion.div layout="position" className="px-5 sm:px-7">
        <SegmentedProgress steps={steps} />
      </motion.div>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            key="steps"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.45, ease: EASE }}
            className="overflow-hidden"
          >
            <div className="px-5 pb-2 pt-6 sm:px-7">
              <Timeline steps={steps} bank={bank} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {needsAction ? (
        <motion.div layout="position" className="mt-5 flex flex-wrap items-end justify-between gap-4 border-t border-[#EDEEF0] bg-[#FAFAFB] px-5 py-4 sm:px-7">
          {phase === "none" ? (
            <label className="block w-full max-w-xs">
              <span className="mb-1.5 block text-[13px] font-medium text-[#3C4045]">Where are you based?</span>
              <span className="relative block">
                <Globe size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#80858C]" />
                <select value={country} onChange={(e) => onCountry(e.target.value)} className="h-11 w-full appearance-none rounded-[10px] border border-[#E3E5E7] bg-white pl-9 pr-9 text-[15px] outline-none transition-colors hover:border-[#CDD1D7] focus:border-[#151619]">
                  {COUNTRIES.map(([code, name]) => (
                    <option key={code} value={code}>
                      {name}
                    </option>
                  ))}
                </select>
                <ChevronDown size={16} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#80858C]" />
              </span>
            </label>
          ) : (
            <p className="flex items-center gap-1.5 text-[13px] text-[#80858C]">
              <Lock size={12} /> Secured by Stripe. Kompi never sees your bank or ID details.
            </p>
          )}
          <button type="button" className={cn(buttonStyles.primary, "group h-11 px-5")} onClick={onStart} disabled={busy}>
            {busy && <Loader2 size={16} className="animate-spin" />}
            {phase === "none" ? "Set up payouts" : phase === "attention" ? "Add missing details" : "Continue setup"}
            <ArrowRight size={16} className="transition-transform duration-200 group-hover:translate-x-1" />
          </button>
        </motion.div>
      ) : (
        <div className="h-5" />
      )}
    </motion.section>
  );
}

function PhasePill({ phase }: { phase: PayoutPhase }) {
  const p = PHASE[phase];
  const active = phase !== "none" && phase !== "live";
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12.5px] font-medium" style={{ background: p.bg, color: p.fg }}>
      <motion.span
        className="size-1.5 rounded-full"
        style={{ background: p.dot }}
        animate={active ? { opacity: [1, 0.35, 1] } : undefined}
        transition={active ? { duration: 1.6, repeat: Infinity, ease: "easeInOut" } : undefined}
      />
      {p.label}
    </span>
  );
}

function ProgressPill({ done, total }: { done: number; total: number }) {
  const pct = Math.round((done / total) * 100);
  return (
    <span className="hidden items-center gap-2.5 rounded-full border border-[#E3E5E7] bg-white py-1.5 pl-2 pr-3 text-[13px] text-[#5A5E65] sm:inline-flex">
      <CircleCheck size={16} className={done === total ? "text-[#12A150]" : "text-[#A3A7AD]"} />
      <span className="tabular-nums">
        {done} of {total}
      </span>
      <span className="h-1.5 w-16 overflow-hidden rounded-full bg-[#ECEEF0]">
        <motion.span className="block h-full rounded-full bg-[#12A150]" initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.9, ease: EASE, delay: 0.3 }} />
      </span>
      <span className="tabular-nums">{pct}%</span>
    </span>
  );
}

function SegmentedProgress({ steps }: { steps: { id: StepId; state: StepState }[] }) {
  return (
    <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
      {steps.map((s, i) => (
        <div key={s.id} className="min-w-0">
          <div className="relative h-1.5 overflow-hidden rounded-full bg-[#ECEEF0]">
            {s.state === "done" && (
              <motion.div className="absolute inset-0 origin-left rounded-full bg-[#151619]" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.5, ease: EASE, delay: 0.2 + i * 0.12 }} />
            )}
            {s.state === "current" && (
              <motion.div
                className="absolute inset-y-0 w-1/3 rounded-full bg-[#151619]/70"
                initial={{ x: "-100%" }}
                animate={{ x: ["-100%", "300%"] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut", delay: 0.2 + i * 0.12 }}
              />
            )}
          </div>
          <p className={cn("mt-2 truncate text-[12px]", s.state === "todo" ? "text-[#A3A7AD]" : "font-medium text-[#3C4045]")}>{STEP[s.id].short}</p>
        </div>
      ))}
    </div>
  );
}

function Timeline({ steps, bank, compact }: { steps: { id: StepId; state: StepState }[]; bank: BankInfo | null; compact?: boolean }) {
  return (
    <ol className="relative">
      {steps.map((s, i) => {
        const info = STEP[s.id];
        const last = i === steps.length - 1;
        const text = s.id === "bank" && bank ? `${bank.name} •••• ${bank.last4}` : info.text;
        return (
          <motion.li
            key={s.id}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, ease: EASE, delay: 0.05 + i * 0.07 }}
            className={cn("relative flex gap-4", compact ? "pb-5" : "pb-6", last && "pb-0")}
          >
            {!last && (
              <span className={cn("absolute w-[2px] rounded-full bg-[#ECEEF0]", compact ? "left-[13px] top-8 bottom-1" : "left-[17px] top-10 bottom-1.5")}>
                {s.state === "done" && (
                  <motion.span className="absolute inset-0 origin-top rounded-full bg-[#151619]" initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ duration: 0.5, ease: EASE, delay: 0.25 + i * 0.12 }} />
                )}
              </span>
            )}
            <StepDot state={s.state} delay={0.1 + i * 0.12} size={compact ? 28 : 36} />
            <div className={cn("flex min-w-0 flex-1 flex-wrap items-start justify-between gap-x-4 gap-y-1", compact ? "pt-0.5" : "pt-1.5")}>
              <div className="min-w-0">
                <p className={cn("flex items-center gap-2 font-medium tracking-[-0.01em]", compact ? "text-[14px]" : "text-[15.5px]", s.state === "todo" ? "text-[#80858C]" : "text-[#151619]")}>
                  {!compact && <info.icon size={16} strokeWidth={1.8} className={s.state === "todo" ? "text-[#A3A7AD]" : "text-[#696C72]"} />}
                  {info.title}
                </p>
                {!compact && <p className="mt-0.5 text-[13.5px] text-[#80858C]">{text}</p>}
              </div>
              {!compact && (
                <span className="pt-0.5 text-[12.5px]">
                  {s.state === "done" ? (
                    <span className="inline-flex items-center gap-1 font-medium text-[#0D7A3C]">
                      <CircleCheck size={13} /> Done
                    </span>
                  ) : s.state === "current" ? (
                    <span className="inline-flex items-center rounded-full bg-[#151619] px-2 py-0.5 font-medium text-white">Up next</span>
                  ) : (
                    <span className="text-[#A3A7AD]">{info.eta}</span>
                  )}
                </span>
              )}
            </div>
          </motion.li>
        );
      })}
    </ol>
  );
}

function StepDot({ state, delay, size }: { state: StepState; delay: number; size: number }) {
  if (state === "done") {
    return (
      <motion.span
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 380, damping: 20, delay }}
        className="relative z-[1] grid shrink-0 place-items-center rounded-full bg-[#151619] text-white"
        style={{ width: size, height: size }}
      >
        <svg viewBox="0 0 24 24" width={size * 0.45} height={size * 0.45} fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <motion.path d="M20 6 9 17l-5-5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.35, ease: EASE, delay: delay + 0.15 }} />
        </svg>
      </motion.span>
    );
  }
  if (state === "current") {
    return (
      <motion.span
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 380, damping: 20, delay }}
        className="relative z-[1] grid shrink-0 place-items-center rounded-full border-2 border-[#151619] bg-white"
        style={{ width: size, height: size }}
      >
        <motion.span className="rounded-full bg-[#151619]" style={{ width: size * 0.32, height: size * 0.32 }} animate={{ scale: [1, 0.6, 1] }} transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }} />
      </motion.span>
    );
  }
  return <span className="relative z-[1] shrink-0 rounded-full border-2 border-[#E3E5E7] bg-white" style={{ width: size, height: size }} />;
}

function Chip({ icon: Icon, children }: { icon: LucideIcon; children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E3E5E7] bg-white px-2.5 py-1 text-[13px] text-[#3C4045]">
      <Icon size={14} className="text-[#80858C]" />
      {children}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Embedded onboarding                                                 */
/* ------------------------------------------------------------------ */

function OnboardingPanel({ steps, country, onClose, onDone }: { steps: { id: StepId; state: StepState }[]; country?: string; onClose: () => void; onDone: () => void }) {
  const [loaded, setLoaded] = useState(false);
  return (
    <motion.section layout layoutId="payout-card" exit={{ opacity: 0 }} transition={{ duration: 0.5, ease: EASE }} className={cn(card, "overflow-hidden")}>
      <div className="grid lg:grid-cols-[280px_minmax(0,1fr)]">
        <motion.aside
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.45, ease: EASE, delay: 0.15 }}
          className="flex flex-col gap-6 border-b border-[#EDEEF0] bg-[#FAFAFB] p-5 sm:p-7 lg:border-b-0 lg:border-r"
        >
          <div className="flex items-center gap-3">
            <span className="grid size-11 place-items-center rounded-[13px] border border-[#EDEEF0] bg-white text-[#151619]">
              <Wallet size={20} strokeWidth={1.8} />
            </span>
            <div>
              <p className="text-[16px] font-medium tracking-[-0.02em] text-[#151619]">Set up payouts</p>
              <p className="text-[12.5px] text-[#80858C]">About 5 minutes</p>
            </div>
          </div>
          <div className="hidden lg:block">
            <Timeline steps={steps} bank={null} compact />
          </div>
          <div className="mt-auto rounded-[14px] border border-[#E3E5E7] bg-white p-4">
            <p className="flex items-center gap-2 text-[13.5px] font-medium text-[#151619]">
              <ShieldCheck size={16} className="text-[#12924A]" /> Secured by Stripe
            </p>
            <p className="mt-1 text-[12.5px] leading-relaxed text-[#80858C]">Your ID and bank details go straight to Stripe. Kompi never sees or stores them.</p>
          </div>
          <button type="button" className={buttonStyles.secondary} onClick={onClose}>
            Do this later
          </button>
        </motion.aside>

        <div className="relative min-h-[460px] p-5 sm:p-8">
          <AnimatePresence>
            {!loaded && (
              <motion.div key="skeleton" exit={{ opacity: 0 }} transition={{ duration: 0.25 }} className="absolute inset-0 p-5 sm:p-8">
                <FormSkeleton />
              </motion.div>
            )}
          </AnimatePresence>
          <motion.div className="mx-auto max-w-[620px]" initial={{ opacity: 0 }} animate={{ opacity: loaded ? 1 : 0 }} transition={{ duration: 0.4 }}>
            <EmbeddedOnboarding
              country={country}
              onReady={() => setLoaded(true)}
              onExit={onDone}
              onError={(m) => {
                toast.error(m);
                onClose();
              }}
            />
          </motion.div>
        </div>
      </div>
    </motion.section>
  );
}

function FormSkeleton() {
  const bar = "rounded-[8px] bg-[#F1F2F4]";
  return (
    <div className="mx-auto max-w-[620px] space-y-5" aria-label="Loading secure form">
      <div className={cn(bar, "h-7 w-2/3")} />
      <div className={cn(bar, "h-4 w-1/2")} />
      {[0, 1, 2].map((i) => (
        <div key={i} className="space-y-2 pt-2">
          <div className={cn(bar, "h-3.5 w-28")} />
          <div className="relative h-11 overflow-hidden rounded-[10px] border border-[#EDEEF0] bg-[#FAFAFB]">
            <motion.div
              className="absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-[#EEF0F2] to-transparent"
              animate={{ x: ["-100%", "320%"] }}
              transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut", delay: i * 0.15 }}
            />
          </div>
        </div>
      ))}
      <div className={cn(bar, "h-11 w-full bg-[#E3E5E7]")} />
      <p className="flex items-center justify-center gap-2 pt-2 text-[13px] text-[#A3A7AD]">
        <Loader2 size={14} className="animate-spin" /> Loading secure form
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Stats                                                               */
/* ------------------------------------------------------------------ */

function StatTile({ icon: Icon, label, hint, children }: { icon: LucideIcon; label: string; hint: string; children: ReactNode }) {
  return (
    <motion.section
      variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } } }}
      whileHover={{ y: -2 }}
      className={cn(card, "group flex flex-col p-5 transition-colors hover:border-[#CDD1D7] sm:p-6")}
    >
      <div className="mb-4 flex items-center justify-between">
        <p className="text-[13.5px] text-[#696C72]">{label}</p>
        <span className="grid size-9 place-items-center rounded-[10px] border border-[#EDEEF0] bg-[#F8F9FA] text-[#3C4045] transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105">
          <Icon size={17} strokeWidth={1.8} />
        </span>
      </div>
      <div className="flex-1">{children}</div>
      <p className="mt-3 text-[12.5px] text-[#A3A7AD]">{hint}</p>
    </motion.section>
  );
}

function DailyBars({ daily }: { daily: number[] }) {
  const max = Math.max(...daily);
  return (
    <div className="mt-4 flex h-10 items-end gap-[3px]" aria-hidden>
      {daily.map((v, i) => (
        <motion.span
          key={i}
          className={cn("flex-1 origin-bottom rounded-[2px]", v ? "bg-[#151619]" : "bg-[#ECEEF0]")}
          style={{ height: v && max ? `${Math.max(12, (v / max) * 100)}%` : "12%" }}
          initial={{ scaleY: 0 }}
          animate={{ scaleY: 1 }}
          transition={{ duration: 0.45, ease: EASE, delay: 0.3 + i * 0.015 }}
        />
      ))}
    </div>
  );
}

function SalesDots({ count }: { count: number }) {
  return (
    <div className="mt-4 grid grid-cols-[repeat(15,minmax(0,1fr))] gap-[5px]" aria-hidden>
      {Array.from({ length: 30 }, (_, i) => (
        <motion.span
          key={i}
          className={cn("aspect-square rounded-full", i < count ? "bg-[#12A150]" : "bg-[#ECEEF0]")}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 400, damping: 22, delay: 0.3 + i * 0.012 }}
        />
      ))}
    </div>
  );
}

function KeepRing({ keep }: { keep: number }) {
  const r = 22;
  const c = 2 * Math.PI * r;
  return (
    <span className="relative grid size-[60px] place-items-center">
      <svg viewBox="0 0 56 56" className="absolute inset-0 -rotate-90" aria-hidden>
        <circle cx="28" cy="28" r={r} fill="none" stroke="#ECEEF0" strokeWidth="5" />
        <motion.circle cx="28" cy="28" r={r} fill="none" stroke="#12A150" strokeWidth="5" strokeLinecap="round" strokeDasharray={c} initial={{ strokeDashoffset: c }} animate={{ strokeDashoffset: c * (1 - keep / 100) }} transition={{ duration: 1.1, ease: EASE, delay: 0.35 }} />
      </svg>
      <span className="text-[11px] font-medium tabular-nums text-[#0D7A3C]">{keep}%</span>
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* How money moves                                                     */
/* ------------------------------------------------------------------ */

function MoneyFlow({ feePercent, bank, schedule }: { feePercent: number; bank: BankInfo | null; schedule: string | null }) {
  const reduced = useReducedMotion();
  const nodes: { icon: LucideIcon; title: string; text: string; tint: string }[] = [
    { icon: CreditCard, title: "Buyer pays", text: "At checkout", tint: "bg-[#F1F3FF] text-[#3D5AFE]" },
    { icon: ShieldCheck, title: "Stripe", text: "Takes the payment securely", tint: "bg-[#F4EFFF] text-[#7C3AED]" },
    { icon: Percent, title: `Kompi ${feePercent}%`, text: feePercent ? "Our fee on the Free plan" : "No fee on your plan", tint: "bg-[#FFF7EA] text-[#B86A00]" },
    { icon: Landmark, title: bank ? `${bank.name} •••• ${bank.last4}` : "Your bank", text: schedule ?? "Paid out on a regular schedule", tint: "bg-[#EDF9F2] text-[#12924A]" },
  ];
  return (
    <section className={cn(card, "p-5 sm:p-7")}>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="text-[18px] font-medium tracking-[-0.03em] text-[#151619]">How you get paid</h2>
          <p className="mt-0.5 text-[13.5px] text-[#696C72]">From a buyer&apos;s tap to your bank account.</p>
        </div>
      </div>
      <ol className="grid gap-3 sm:grid-cols-2 lg:flex lg:items-center lg:gap-0">
        {nodes.map((n, i) => (
          <li key={n.title} className="contents">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.45, ease: EASE, delay: i * 0.1 }}
              className="flex min-w-0 items-center gap-3 rounded-[14px] border border-[#EDEEF0] p-3.5 lg:w-[23%] lg:flex-none"
            >
              <span className={cn("grid size-10 shrink-0 place-items-center rounded-[11px]", n.tint)}>
                <n.icon size={18} strokeWidth={1.8} />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-[14px] font-medium text-[#151619]">{n.title}</span>
                <span className="block truncate text-[12.5px] text-[#80858C]">{n.text}</span>
              </span>
            </motion.div>
            {i < nodes.length - 1 && (
              <span className="relative hidden h-[2px] flex-1 rounded-full bg-[#ECEEF0] lg:block" aria-hidden>
                {!reduced && (
                  <motion.span
                    className="absolute -top-[3px] size-2 rounded-full bg-[#151619]"
                    animate={{ left: ["0%", "100%"], opacity: [0, 1, 1, 0] }}
                    transition={{ duration: 1.1, ease: "easeInOut", repeat: Infinity, repeatDelay: 2.4, delay: 0.6 + i * 1.1 }}
                  />
                )}
              </span>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Currency + FAQ                                                      */
/* ------------------------------------------------------------------ */

function CurrencyPicker({ value, onChange }: { value: string; onChange: (c: string) => void }) {
  return (
    <section className={cn(card, "p-5 sm:p-7")}>
      <h2 className="text-[18px] font-medium tracking-[-0.03em] text-[#151619]">Store currency</h2>
      <p className="mt-0.5 text-[13.5px] text-[#696C72]">New products, and products with no sales yet, are priced in this.</p>
      <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {CURRENCIES.map((c) => {
          const m = CURRENCY_META[c];
          const on = value === c;
          return (
            <button
              key={c}
              type="button"
              onClick={() => onChange(c)}
              aria-pressed={on}
              className={cn("relative flex items-center gap-3 rounded-[12px] border px-3 py-3 text-left transition-colors", on ? "border-[#151619]" : "border-[#E3E5E7] hover:border-[#CDD1D7] hover:bg-[#FAFAFB]")}
            >
              {on && <motion.span layoutId="currency-on" className="absolute inset-0 rounded-[11px] bg-[#151619]" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
              <span className={cn("relative grid size-8 shrink-0 place-items-center rounded-full text-[13px] font-medium transition-colors", on ? "bg-white/15 text-white" : "bg-[#F3F4F5] text-[#151619]")}>{m.symbol}</span>
              <span className="relative min-w-0">
                <span className={cn("block text-[14px] font-medium transition-colors", on ? "text-white" : "text-[#151619]")}>{c.toUpperCase()}</span>
                <span className={cn("block truncate text-[12px] transition-colors", on ? "text-white/60" : "text-[#A3A7AD]")}>{m.name}</span>
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

function Faq({ feePercent, schedule }: { feePercent: number; schedule: string | null }) {
  const [open, setOpen] = useState<number | null>(0);
  const items: { icon: LucideIcon; q: string; a: string }[] = [
    {
      icon: CalendarClock,
      q: "When do I get paid?",
      a: schedule
        ? `Your payouts run ${schedule.toLowerCase()}. Your very first payout can take a little longer while Stripe gets to know your account.`
        : "Stripe pays your bank on a regular schedule. Your very first payout can take a little longer while Stripe gets to know your account.",
    },
    {
      icon: Percent,
      q: "What does it cost?",
      a: feePercent
        ? `Kompi takes ${feePercent}% of each sale on the Free plan and nothing on paid plans. Stripe charges its standard card fee on each payment.`
        : "Kompi takes nothing on your plan. Stripe charges its standard card fee on each payment.",
    },
    { icon: Sparkles, q: "Do I need this for free products?", a: "No. Free downloads and lead magnets work without payouts. You only need this to sell paid products, bookings and tips." },
    { icon: Lock, q: "Is my information safe?", a: "Yes. Your ID and bank details go straight to Stripe, which handles payments for millions of businesses. Kompi never sees or stores them." },
  ];
  return (
    <section className={cn(card, "p-5 sm:p-7")}>
      <h2 className="flex items-center gap-2 text-[18px] font-medium tracking-[-0.03em] text-[#151619]">
        <CircleHelp size={18} className="text-[#80858C]" /> Good to know
      </h2>
      <ul className="mt-4 divide-y divide-[#EDEEF0]">
        {items.map((it, i) => {
          const isOpen = open === i;
          return (
            <li key={it.q}>
              <button type="button" onClick={() => setOpen(isOpen ? null : i)} aria-expanded={isOpen} className="group flex w-full items-center gap-3 py-3.5 text-left">
                <span className={cn("grid size-8 shrink-0 place-items-center rounded-[9px] border transition-colors", isOpen ? "border-[#151619] bg-[#151619] text-white" : "border-[#EDEEF0] bg-[#F8F9FA] text-[#5A5E65] group-hover:border-[#CDD1D7]")}>
                  <it.icon size={15} strokeWidth={1.9} />
                </span>
                <span className="flex-1 text-[14.5px] font-medium text-[#151619]">{it.q}</span>
                <motion.span animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.3, ease: EASE }} className="text-[#80858C]">
                  <ChevronDown size={17} />
                </motion.span>
              </button>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: EASE }} className="overflow-hidden">
                    <p className="pb-4 pl-11 pr-6 text-[13.5px] leading-relaxed text-[#696C72]">{it.a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Reveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div className={className} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.15 }} transition={{ duration: 0.55, ease: EASE, delay }}>
      {children}
    </motion.div>
  );
}
