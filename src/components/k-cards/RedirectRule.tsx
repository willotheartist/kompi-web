"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CornerUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import type { CardBlock, CardRedirect } from "@/lib/card-blocks";

function toLocal(iso?: string | null) {
  if (!iso) return "";
  const d = new Date(iso);
  return new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16);
}

/** Redirect rule: everyone who opens the Card goes straight to one link, optionally until a date. */
export function RedirectRule({ value, onChange, links }: { value: CardRedirect; onChange: (v: CardRedirect) => void; links: CardBlock[] }) {
  const on = Boolean(value.on);
  return (
    <div className={cn("rounded-[14px] border transition-colors", on ? "border-[#F1D9B5] bg-[#FDF6EC]" : "border-[#E3E5E7] bg-white")}>
      <div className="flex items-center gap-3 px-4 py-3">
        <span className={cn("grid size-9 place-items-center rounded-[10px]", on ? "bg-white text-[#9A5B14]" : "bg-[#F3F4F5] text-[#3C4045]")}><CornerUpRight className="h-4 w-4" /></span>
        <div className="min-w-0 flex-1">
          <p className="text-[14px] font-medium text-[#151619]">Redirect everyone to one link</p>
          <p className="text-[12px] text-[#80858C]">{on ? "Visitors skip your Card and go straight to the link below." : "For a launch or a drop: send everyone who opens your Card to one place."}</p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={on}
          aria-label="Redirect everyone"
          onClick={() => onChange({ ...value, on: !on })}
          className={cn("relative inline-flex h-[22px] w-[38px] shrink-0 items-center rounded-full transition-colors duration-200", on ? "bg-[#151619]" : "bg-[#DCDFE3]")}
        >
          <span className={cn("inline-block size-[18px] rounded-full bg-white transition-transform duration-200", on ? "translate-x-[18px]" : "translate-x-[2px]")} />
        </button>
      </div>
      <AnimatePresence initial={false}>
        {on && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }} className="overflow-hidden">
            <div className="grid gap-3 border-t border-[#F1D9B5] px-4 py-3 sm:grid-cols-[1fr_220px]">
              <label className="text-[12px] font-medium text-[#3C4045]">
                Send them to
                <input list="redirect-links" value={value.url ?? ""} onChange={(e) => onChange({ ...value, url: e.target.value })} placeholder="https://" className="mt-1.5 block h-10 w-full rounded-[10px] border border-[#E3E5E7] bg-white px-3 text-[14px] font-normal outline-none focus:border-[#80858C]" />
                <datalist id="redirect-links">{links.map((l) => <option key={l.id} value={l.url}>{l.title}</option>)}</datalist>
              </label>
              <label className="text-[12px] font-medium text-[#3C4045]">
                Until (optional)
                <input type="datetime-local" value={toLocal(value.until)} onChange={(e) => onChange({ ...value, until: e.target.value ? new Date(e.target.value).toISOString() : null })} className="mt-1.5 block h-10 w-full rounded-[10px] border border-[#E3E5E7] bg-white px-3 text-[14px] font-normal outline-none focus:border-[#80858C]" />
              </label>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
