"use client";

import { useState, type Dispatch, type SetStateAction } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BarChart3, Briefcase, ExternalLink, Plus, Tag, Trash2, X } from "lucide-react";
import { cn } from "@/lib/utils";

export type MediaKit = {
  enabled?: boolean;
  headline?: string;
  about?: string;
  niches?: string[];
  audience?: string;
  rates?: { label: string; price: string }[];
  brands?: string[];
  email?: string;
  showStats?: boolean;
};

type Props = { kit: MediaKit; setKit: Dispatch<SetStateAction<MediaKit>>; url: string | null; fallbackEmail: string };

const input = "mt-1.5 block h-11 w-full rounded-[10px] border border-[#E3E5E7] bg-white px-3 text-[15px] font-normal text-[#151619] outline-none transition-colors placeholder:text-[#A2A6AC] focus:border-[#80858C]";
const label = "block text-[13px] font-medium text-[#3C4045]";
const card = "rounded-[16px] border border-[#E3E5E7] bg-white p-6";
const ease = [0.2, 0.75, 0.2, 1] as const;

function Toggle({ on, onChange, title, hint }: { on: boolean; onChange: (v: boolean) => void; title: string; hint: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} onClick={() => onChange(!on)} className="flex w-full items-center gap-3 rounded-[12px] border border-[#E3E5E7] p-4 text-left transition-colors hover:border-[#CDD1D7]">
      <span className="min-w-0 flex-1">
        <span className="block text-[14.5px] font-medium text-[#151619]">{title}</span>
        <span className="block text-[13px] text-[#80858C]">{hint}</span>
      </span>
      <span className={cn("relative h-6 w-10 shrink-0 rounded-full transition-colors", on ? "bg-[#151619]" : "bg-[#DCDEE2]")}>
        <span className={cn("absolute top-0.5 size-5 rounded-full bg-white transition-transform duration-200", on ? "translate-x-[18px]" : "translate-x-0.5")} />
      </span>
    </button>
  );
}

/** Words typed and confirmed with Enter or a comma become chips. */
function ChipInput({ values, onChange, max, maxLen, placeholder }: { values: string[]; onChange: (v: string[]) => void; max: number; maxLen: number; placeholder: string }) {
  const [draft, setDraft] = useState("");
  function commit(raw = draft) {
    const v = raw.trim().replace(/,$/, "").slice(0, maxLen);
    if (v && !values.some((x) => x.toLowerCase() === v.toLowerCase()) && values.length < max) onChange([...values, v]);
    setDraft("");
  }
  return (
    <div className="mt-1.5 flex min-h-11 flex-wrap items-center gap-1.5 rounded-[10px] border border-[#E3E5E7] bg-white px-2 py-1.5 transition-colors focus-within:border-[#80858C]">
      <AnimatePresence initial={false}>
        {values.map((v) => (
          <motion.span key={v} layout initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} transition={{ duration: 0.16, ease }} className="inline-flex h-8 items-center gap-1 rounded-full border border-[#E3E5E7] bg-[#F7F7F8] pl-3 pr-1 text-[13.5px] text-[#151619]">
            {v}
            <button type="button" aria-label={`Remove ${v}`} onClick={() => onChange(values.filter((x) => x !== v))} className="grid size-6 place-items-center rounded-full text-[#80858C] hover:bg-[#EDEEF0] hover:text-[#151619]">
              <X size={13} />
            </button>
          </motion.span>
        ))}
      </AnimatePresence>
      {values.length < max && (
        <input
          className="h-8 min-w-[140px] flex-1 bg-transparent px-1.5 text-[15px] text-[#151619] outline-none placeholder:text-[#A2A6AC]"
          value={draft}
          maxLength={maxLen + 1}
          placeholder={values.length ? "Add another" : placeholder}
          onChange={(e) => (e.target.value.endsWith(",") ? commit(e.target.value) : setDraft(e.target.value))}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              commit();
            } else if (e.key === "Backspace" && !draft && values.length) onChange(values.slice(0, -1));
          }}
          onBlur={() => commit()}
        />
      )}
    </div>
  );
}

/** A one-page media kit for brands, built from the Card and its live numbers. */
export function MediaKitPanel({ kit, setKit, url, fallbackEmail }: Props) {
  const set = (p: Partial<MediaKit>) => setKit((k) => ({ ...k, ...p }));
  const rates = kit.rates ?? [];
  const emailBad = Boolean(kit.email) && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(kit.email ?? "");

  return (
    <div className="space-y-6">
      <section className={card}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="flex items-center gap-2 text-[16px] font-medium tracking-[-0.02em] text-[#151619]">
              <Briefcase className="h-4 w-4 text-[#80858C]" /> Media kit
            </h3>
            <p className="mt-1 max-w-[52ch] text-[13px] text-[#80858C]">A page to send brands: who you are, your audience, your rates and who you&apos;ve worked with. It updates itself with your Card&apos;s numbers.</p>
          </div>
          {kit.enabled && url && (
            <a href={url} target="_blank" rel="noreferrer" className="inline-flex h-10 items-center gap-2 rounded-[10px] border border-[#E3E5E7] px-3.5 text-[14px] font-medium text-[#151619] transition-colors hover:border-[#CDD1D7]">
              <ExternalLink size={15} /> Open
            </a>
          )}
        </div>
        <div className="mt-5">
          <Toggle on={Boolean(kit.enabled)} onChange={(v) => set({ enabled: v })} title="Publish my media kit" hint={url ? url.replace(/^https?:\/\//, "") : "Lives at your Card's address, ending in /kit"} />
        </div>
      </section>

      <AnimatePresence initial={false}>
        {kit.enabled && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.3, ease }} className="space-y-6 overflow-hidden">
            <section className={card}>
              <div className="grid gap-4">
                <label className={label}>
                  Headline
                  <input className={input} value={kit.headline ?? ""} maxLength={100} placeholder="Travel and food creator sharing slow trips across Europe" onChange={(e) => set({ headline: e.target.value })} />
                </label>
                <label className={label}>
                  About you
                  <textarea className={cn(input, "h-auto min-h-[110px] resize-y py-2.5")} value={kit.about ?? ""} maxLength={800} placeholder="What you make, who watches, and the kind of partnerships you like." onChange={(e) => set({ about: e.target.value })} />
                </label>
                <div>
                  <span className={label}>
                    <span className="flex items-center gap-1.5">
                      <Tag size={13} className="text-[#80858C]" /> Topics
                    </span>
                  </span>
                  <ChipInput values={kit.niches ?? []} onChange={(niches) => set({ niches })} max={8} maxLen={30} placeholder="Travel, Food, Lifestyle… press Enter after each" />
                </div>
                <label className={label}>
                  Audience
                  <input className={input} value={kit.audience ?? ""} maxLength={300} placeholder="Mostly women 25–34, UK and US, 410k across platforms" onChange={(e) => set({ audience: e.target.value })} />
                </label>
              </div>
            </section>

            <section className={card}>
              <h3 className="flex items-center gap-2 text-[16px] font-medium tracking-[-0.02em] text-[#151619]">
                <BarChart3 className="h-4 w-4 text-[#80858C]" /> Live numbers
              </h3>
              <div className="mt-4">
                <Toggle on={kit.showStats !== false} onChange={(v) => set({ showStats: v })} title="Show my Card's last 30 days" hint="Views, clicks, click rate, top countries and devices. Updated every time a brand opens it." />
              </div>
            </section>

            <section className={card}>
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-[16px] font-medium tracking-[-0.02em] text-[#151619]">Rates</h3>
                {rates.length < 10 && (
                  <button type="button" onClick={() => set({ rates: [...rates, { label: "", price: "" }] })} className="inline-flex h-9 items-center gap-1.5 rounded-[9px] px-2.5 text-[14px] text-[#5A5E65] transition-colors hover:bg-[#F3F4F5] hover:text-[#151619]">
                    <Plus size={15} /> Add rate
                  </button>
                )}
              </div>
              {rates.length === 0 ? (
                <p className="mt-2 text-[13px] text-[#80858C]">Optional. Leave empty to show &ldquo;Rates on request&rdquo;.</p>
              ) : (
                <ul className="mt-3 grid gap-2">
                  {rates.map((r, i) => (
                    <li key={i} className="grid grid-cols-[1fr_120px_auto] items-center gap-2">
                      <input aria-label="Deliverable" className={cn(input, "mt-0")} value={r.label} maxLength={60} placeholder="1 Instagram Reel" onChange={(e) => set({ rates: rates.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)) })} />
                      <input aria-label="Price" className={cn(input, "mt-0")} value={r.price} maxLength={30} placeholder="£800" onChange={(e) => set({ rates: rates.map((x, j) => (j === i ? { ...x, price: e.target.value } : x)) })} />
                      <button type="button" aria-label="Remove rate" onClick={() => set({ rates: rates.filter((_, j) => j !== i) })} className="grid size-11 place-items-center rounded-[10px] text-[#80858C] transition-colors hover:bg-[#F3F4F5] hover:text-[#9B3E35]">
                        <Trash2 size={16} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className={card}>
              <div className="grid gap-4">
                <div>
                  <span className={label}>Brands you&apos;ve worked with</span>
                  <ChipInput values={kit.brands ?? []} onChange={(brands) => set({ brands })} max={24} maxLen={40} placeholder="Type a brand and press Enter" />
                </div>
                <label className={label}>
                  Email for brand enquiries
                  <input type="email" className={cn(input, emailBad && "border-[#E3B5AF]")} value={kit.email ?? ""} maxLength={254} placeholder={fallbackEmail || "partnerships@you.com"} onChange={(e) => set({ email: e.target.value.trim() })} />
                  {emailBad && <span className="mt-1.5 block text-[12.5px] font-normal text-[#9B3E35]">This doesn&apos;t look like an email yet. It saves once it does.</span>}
                </label>
              </div>
            </section>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
