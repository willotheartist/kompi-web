"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowDown, CalendarClock, Check, Coffee, FileText, Lock, LockOpen, Mail, UserPlus } from "lucide-react";
import { EASE } from "@/components/dashboard/ui";
import type { ProductTypeId } from "@/lib/store";
import { cn } from "@/lib/utils";
import { TYPE_ICON, TYPE_TINT } from "./store-ui";

/** A counter that ticks every `ms` while motion is allowed. Drives the looping previews. */
export function useTick(ms: number, paused = false) {
  const reduced = useReducedMotion();
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (reduced || paused) return;
    const id = window.setInterval(() => setTick((t) => t + 1), ms);
    return () => window.clearInterval(id);
  }, [ms, reduced, paused]);
  return tick;
}

/* ------------------------------------------------------------------ */
/* Mini previews, one per product type                                 */
/* ------------------------------------------------------------------ */

export function TypePreview({ type, active }: { type: ProductTypeId; active: boolean }) {
  switch (type) {
    case "DOWNLOAD":
      return <DownloadPreview active={active} />;
    case "LEAD_MAGNET":
      return <LeadPreview active={active} />;
    case "BOOKING":
      return <BookingPreview active={active} />;
    case "PAID_LINK":
      return <LinkPreview active={active} />;
    case "TIP":
      return <TipPreview active={active} />;
  }
}

const frame = "relative flex h-full w-full items-center justify-center overflow-hidden";

function DownloadPreview({ active }: { active: boolean }) {
  const tick = useTick(2600, !active);
  return (
    <div className={frame}>
      <div className="w-[78%] rounded-[12px] border border-[#E3E5E7] bg-white p-3">
        <div className="flex items-center gap-2.5">
          <span className="grid size-8 place-items-center rounded-[8px] bg-[#EEF1FF] text-[#3D5AFE]">
            <FileText size={15} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[11.5px] font-medium text-[#151619]">Brand-guide.pdf</span>
            <span className="block text-[10px] text-[#A3A7AD]">24 pages · 8 MB</span>
          </span>
          <motion.span key={tick} initial={{ y: -4, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: "spring", stiffness: 400, damping: 14 }} className="text-[#3D5AFE]">
            <ArrowDown size={14} />
          </motion.span>
        </div>
        <div className="mt-2.5 h-1 overflow-hidden rounded-full bg-[#EEF0F2]">
          <motion.div key={tick} className="h-full rounded-full bg-[#3D5AFE]" initial={{ width: "0%" }} animate={{ width: "100%" }} transition={{ duration: 1.8, ease: EASE }} />
        </div>
      </div>
    </div>
  );
}

function LeadPreview({ active }: { active: boolean }) {
  const tick = useTick(3000, !active);
  return (
    <div className={frame}>
      <div className="w-[80%] space-y-2">
        <div className="flex h-8 items-center gap-2 rounded-[9px] border border-[#E3E5E7] bg-white px-2.5">
          <Mail size={12} className="text-[#A3A7AD]" />
          <span className="relative overflow-hidden text-[11px] text-[#151619]">
            <motion.span key={tick} className="block whitespace-nowrap" initial={{ clipPath: "inset(0 100% 0 0)" }} animate={{ clipPath: "inset(0 0% 0 0)" }} transition={{ duration: 1.1, ease: "linear" }}>
              alex@studio.com
            </motion.span>
          </span>
        </div>
        <div className="flex h-8 items-center justify-center rounded-[9px] bg-[#151619] text-[11px] font-medium text-white">Get it free</div>
      </div>
      <AnimatePresence>
        <motion.span
          key={tick}
          className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-[#E9F8EF] px-2 py-0.5 text-[10px] font-medium text-[#0D7A3C]"
          initial={{ opacity: 0, y: 6, scale: 0.8 }}
          animate={{ opacity: [0, 1, 1, 0], y: [6, 0, 0, -4], scale: [0.8, 1, 1, 1] }}
          transition={{ duration: 2.4, times: [0, 0.55, 0.85, 1], delay: 0.6 }}
        >
          <UserPlus size={10} /> +1 subscriber
        </motion.span>
      </AnimatePresence>
    </div>
  );
}

function BookingPreview({ active }: { active: boolean }) {
  const tick = useTick(1400, !active);
  const days = ["Mon", "Tue", "Wed"];
  const slots = ["10:00", "13:30", "16:00"];
  const pick = tick % 9;
  return (
    <div className={frame}>
      <div className="grid w-[82%] grid-cols-3 gap-1.5">
        {days.map((d, di) => (
          <div key={d} className="space-y-1">
            <p className="text-center text-[10px] font-medium text-[#80858C]">{d}</p>
            {slots.map((s, si) => {
              const on = di * 3 + si === pick;
              return (
                <span key={s} className={cn("relative block rounded-[7px] border py-1 text-center text-[10px] tabular-nums transition-colors duration-300", on ? "border-[#C46A07] text-white" : "border-[#E3E5E7] bg-white text-[#3C4045]")}>
                  {on && <motion.span layoutId="booking-slot" className="absolute inset-0 rounded-[6px] bg-[#C46A07]" transition={{ type: "spring", stiffness: 420, damping: 32 }} />}
                  <span className="relative">{s}</span>
                </span>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

function LinkPreview({ active }: { active: boolean }) {
  const tick = useTick(2200, !active);
  const open = tick % 2 === 1;
  return (
    <div className={frame}>
      <div className="w-[78%] rounded-[12px] border border-[#E3E5E7] bg-white p-3">
        <div className="space-y-1.5">
          {[90, 70, 80].map((w, i) => (
            <motion.div key={i} className="h-1.5 rounded-full" animate={{ backgroundColor: open ? "#D9CCFB" : "#EEF0F2" }} transition={{ duration: 0.4, delay: i * 0.08 }} style={{ width: `${w}%` }} />
          ))}
        </div>
        <div className="mt-3 flex items-center justify-between">
          <span className="text-[10.5px] text-[#80858C]">{open ? "Access granted" : "Members only"}</span>
          <motion.span key={String(open)} initial={{ rotate: -20, scale: 0.7 }} animate={{ rotate: 0, scale: 1 }} transition={{ type: "spring", stiffness: 420, damping: 14 }} className="grid size-6 place-items-center rounded-full bg-[#F3EEFF] text-[#7C3AED]">
            {open ? <LockOpen size={12} /> : <Lock size={12} />}
          </motion.span>
        </div>
      </div>
    </div>
  );
}

function TipPreview({ active }: { active: boolean }) {
  const tick = useTick(1300, !active);
  const amounts = ["£3", "£5", "£10"];
  const on = tick % 3;
  return (
    <div className={frame}>
      <div className="w-[78%]">
        <div className="mb-2 flex items-center gap-1.5 text-[11px] font-medium text-[#151619]">
          <Coffee size={13} className="text-[#DB2756]" /> Buy me a coffee
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          {amounts.map((a, i) => (
            <span key={a} className={cn("relative rounded-[8px] border py-1.5 text-center text-[11px] font-medium transition-colors duration-300", i === on ? "border-[#DB2756] text-white" : "border-[#E3E5E7] bg-white text-[#3C4045]")}>
              {i === on && <motion.span layoutId="tip-amount" className="absolute inset-0 rounded-[7px] bg-[#DB2756]" transition={{ type: "spring", stiffness: 420, damping: 32 }} />}
              <span className="relative">{a}</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Phone demo: a Card selling things                                   */
/* ------------------------------------------------------------------ */

const DEMO: { type: ProductTypeId; title: string; price: string }[] = [
  { type: "DOWNLOAD", title: "Notion planner", price: "£12" },
  { type: "BOOKING", title: "30-min strategy call", price: "£40" },
  { type: "LEAD_MAGNET", title: "Free starter checklist", price: "Free" },
  { type: "TIP", title: "Buy me a coffee", price: "£3+" },
];

export function PhoneDemo() {
  const tick = useTick(6500);
  return (
    <div className="relative mx-auto w-[260px]">
      <div className="rounded-[38px] border border-[#E3E5E7] bg-white p-2.5">
        <div className="overflow-hidden rounded-[30px] border border-[#EDEEF0] bg-[#FAFAFB]">
          <div className="mx-auto mt-2 h-4 w-20 rounded-full bg-[#151619]" />
          <div className="flex flex-col items-center px-4 pb-5 pt-4">
            <span className="grid size-14 place-items-center rounded-full border border-[#E3E5E7] bg-[#F3EEFF] text-[18px] font-medium text-[#7C3AED]">A</span>
            <p className="mt-2 text-[14px] font-medium tracking-[-0.02em] text-[#151619]">Alex Rivera</p>
            <p className="text-[11px] text-[#80858C]">Designer & coach</p>
            <div key={tick} className="mt-4 w-full space-y-2">
              {DEMO.map((d, i) => {
                const Icon = TYPE_ICON[d.type];
                const tint = TYPE_TINT[d.type];
                return (
                  <motion.div
                    key={d.title}
                    initial={{ opacity: 0, y: 14, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.5, ease: EASE, delay: 0.25 + i * 0.22 }}
                    className={cn("flex items-center gap-2.5 rounded-[14px] border bg-white p-2", i === 0 ? "border-[#151619]" : "border-[#E3E5E7]")}
                  >
                    <span className="grid size-8 shrink-0 place-items-center rounded-[9px]" style={{ background: tint.bg, color: tint.fg }}>
                      <Icon size={15} strokeWidth={1.9} />
                    </span>
                    <span className="min-w-0 flex-1 truncate text-[11.5px] font-medium text-[#151619]">{d.title}</span>
                    <span className="rounded-full bg-[#F3F4F5] px-2 py-0.5 text-[10.5px] font-medium text-[#151619]">{d.price}</span>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
      <AnimatePresence>
        <motion.div
          key={tick}
          className="absolute -right-24 top-14 flex items-center gap-2 rounded-[14px] border border-[#E3E5E7] bg-white py-2 pl-2 pr-3.5"
          initial={{ opacity: 0, x: 16, scale: 0.9 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ type: "spring", stiffness: 300, damping: 22, delay: 1.8 }}
        >
          <span className="grid size-8 place-items-center rounded-full bg-[#E9F8EF] text-[#12924A]">
            <Check size={15} strokeWidth={2.4} />
          </span>
          <span>
            <span className="block text-[11.5px] font-medium text-[#151619]">New sale</span>
            <span className="block text-[10.5px] text-[#80858C]">Notion planner · £12</span>
          </span>
        </motion.div>
      </AnimatePresence>
      <AnimatePresence>
        <motion.div
          key={`b${tick}`}
          className="absolute -left-24 top-[150px] flex items-center gap-2 rounded-[14px] border border-[#E3E5E7] bg-white py-2 pl-2 pr-3.5"
          initial={{ opacity: 0, x: -16, scale: 0.9 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={{ opacity: 0, y: 8 }}
          transition={{ type: "spring", stiffness: 300, damping: 22, delay: 3 }}
        >
          <span className="grid size-8 place-items-center rounded-full bg-[#FFF3E2] text-[#C46A07]">
            <CalendarClock size={15} />
          </span>
          <span>
            <span className="block text-[11.5px] font-medium text-[#151619]">Call booked</span>
            <span className="block text-[10.5px] text-[#80858C]">Thu 14:00 · £40</span>
          </span>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
