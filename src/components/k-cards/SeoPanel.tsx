"use client";

import type { Dispatch, SetStateAction } from "react";
import { BarChart3, Search, Share2 } from "lucide-react";
import { cn } from "@/lib/utils";

type Seo = { title?: string; description?: string };
type Tracking = { metaPixel?: string; ga4?: string };

type Props = {
  seo: Seo;
  setSeo: Dispatch<SetStateAction<Seo>>;
  tracking: Tracking;
  setTracking: Dispatch<SetStateAction<Tracking>>;
  fallbackTitle: string;
  fallbackDescription: string;
  url: string;
};

const input = "mt-1.5 block h-11 w-full rounded-[10px] border border-[#E3E5E7] bg-white px-3 text-[15px] font-normal text-[#151619] outline-none transition-colors focus:border-[#80858C]";

function Count({ n, max }: { n: number; max: number }) {
  return <span className={cn("tabular-nums", n > max ? "text-[#9B3E35]" : "text-[#A2A6AC]")}>{n}/{max}</span>;
}

/** Search and social previews, plus ad pixels, for one Card. */
export function SeoPanel({ seo, setSeo, tracking, setTracking, fallbackTitle, fallbackDescription, url }: Props) {
  const title = seo.title?.trim() || fallbackTitle || "Your Kompi Card";
  const description = seo.description?.trim() || fallbackDescription || "All my links in one place.";
  const host = url.replace(/^https?:\/\//, "");
  const metaOk = !tracking.metaPixel || /^\d{6,20}$/.test(tracking.metaPixel);
  const gaOk = !tracking.ga4 || /^G-[A-Z0-9]{4,15}$/.test(tracking.ga4);

  return (
    <div className="space-y-6">
      <section className="rounded-[16px] border border-[#E3E5E7] bg-white p-6">
        <h3 className="flex items-center gap-2 text-[16px] font-medium tracking-[-0.02em] text-[#151619]"><Search className="h-4 w-4 text-[#80858C]" /> Search and sharing</h3>
        <p className="mt-1 text-[13px] text-[#80858C]">How your Card looks on Google and when it&apos;s shared. Leave blank to use your name and bio.</p>

        <div className="mt-5 grid gap-4">
          <label className="text-[13px] font-medium text-[#3C4045]">
            <span className="flex justify-between">Page title <Count n={(seo.title ?? "").length} max={70} /></span>
            <input className={input} value={seo.title ?? ""} maxLength={70} placeholder={fallbackTitle || "Your name"} onChange={(e) => setSeo((s) => ({ ...s, title: e.target.value }))} />
          </label>
          <label className="text-[13px] font-medium text-[#3C4045]">
            <span className="flex justify-between">Description <Count n={(seo.description ?? "").length} max={200} /></span>
            <textarea className={cn(input, "h-auto min-h-[84px] resize-y py-2.5")} value={seo.description ?? ""} maxLength={200} placeholder={fallbackDescription || "A short line about you"} onChange={(e) => setSeo((s) => ({ ...s, description: e.target.value }))} />
          </label>
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          <div className="rounded-[14px] border border-[#E3E5E7] p-4">
            <p className="mb-3 text-[11px] font-medium uppercase tracking-[0.08em] text-[#A2A6AC]">Google</p>
            <p className="truncate text-[13px] text-[#4D5156]">{host}</p>
            <p className="mt-0.5 truncate text-[19px] leading-snug text-[#1A0DAB]">{title}</p>
            <p className="mt-1 line-clamp-2 text-[13px] leading-snug text-[#4D5156]">{description}</p>
          </div>
          <div className="overflow-hidden rounded-[14px] border border-[#E3E5E7]">
            <p className="flex items-center gap-1.5 px-4 pt-3 text-[11px] font-medium uppercase tracking-[0.08em] text-[#A2A6AC]"><Share2 className="h-3 w-3" /> Shared link</p>
            <div className="mx-4 mt-3 grid aspect-[1.91/1] place-items-center rounded-[10px] border border-[#EDEEF0] bg-[#F6F6F3] px-6 text-center">
              <span>
                <span className="block text-[18px] font-semibold tracking-[-0.02em] text-[#151619]">{title}</span>
                <span className="mt-1 block text-[12px] text-[#80858C]">{host}</span>
              </span>
            </div>
            <div className="px-4 py-3">
              <p className="truncate text-[14px] font-medium text-[#151619]">{title}</p>
              <p className="truncate text-[12px] text-[#80858C]">{description}</p>
            </div>
          </div>
        </div>
        <p className="mt-3 text-[12px] text-[#A2A6AC]">The share image is made from your Card&apos;s name, bio and colours automatically.</p>
      </section>

      <section className="rounded-[16px] border border-[#E3E5E7] bg-white p-6">
        <h3 className="flex items-center gap-2 text-[16px] font-medium tracking-[-0.02em] text-[#151619]"><BarChart3 className="h-4 w-4 text-[#80858C]" /> Tracking</h3>
        <p className="mt-1 text-[13px] text-[#80858C]">Send Card visits to your ad and analytics accounts. Visitors in the UK and EU may need to be told about these in your privacy notice.</p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="text-[13px] font-medium text-[#3C4045]">
            Meta Pixel ID
            <input className={cn(input, !metaOk && "border-[#9B3E35]")} inputMode="numeric" value={tracking.metaPixel ?? ""} placeholder="e.g. 123456789012345" onChange={(e) => setTracking((t) => ({ ...t, metaPixel: e.target.value.replace(/\D/g, "").slice(0, 20) }))} />
            {!metaOk && <span className="mt-1 block text-[12px] font-normal text-[#9B3E35]">A Meta Pixel ID is 6 to 20 digits.</span>}
          </label>
          <label className="text-[13px] font-medium text-[#3C4045]">
            Google Analytics 4 ID
            <input className={cn(input, !gaOk && "border-[#9B3E35]")} value={tracking.ga4 ?? ""} placeholder="e.g. G-ABC123XYZ" onChange={(e) => setTracking((t) => ({ ...t, ga4: e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 18) }))} />
            {!gaOk && <span className="mt-1 block text-[12px] font-normal text-[#9B3E35]">A Google Analytics ID looks like G-ABC123XYZ.</span>}
          </label>
        </div>
      </section>
    </div>
  );
}
