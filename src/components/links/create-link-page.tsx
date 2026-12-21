"use client";

import { useState, useTransition, type FormEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { ArrowRight, Check, Copy, ExternalLink, Link2, Loader2, MousePointerClick, Plus, QrCode, Scissors, SlidersHorizontal, Sparkles, X } from "lucide-react";
import { toast } from "sonner";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { EASE, buttonStyles } from "@/components/dashboard/ui";
import { PlanLimitModal } from "@/components/billing/plan-limit-modal";
import { useTick } from "@/components/store/store-showcase";
import { cn } from "@/lib/utils";

type UtmState = { source: string; medium: string; campaign: string; term: string; content: string };

type CreateLinkPageProps = {
  workspaceId: string;
  usage: { used: number; limit: number; plan: string };
  /** Host and path new links live under, e.g. "kompi.app/r". */
  shortBase: string;
};

const QR_COLORS = ["#151619", "#3D5AFE", "#12924A", "#C46A07", "#DB2756", "#7C3AED"];

const DEMO = [
  { long: "https://www.mystudio.com/spring-collection-2027/lookbook?ref=instagram", code: "spring" },
  { long: "https://calendar.app/book/william-mattey/30-minute-intro-call", code: "intro-call" },
  { long: "https://shop.example.co.uk/products/linen-shirt-sage-green-size-m", code: "linen" },
];

/** Tidy a URL for display: no protocol, no trailing slash. */
const pretty = (u: string) => u.replace(/^https?:\/\//, "").replace(/\/$/, "");

function hostOf(raw: string) {
  try {
    return new URL(raw.trim()).hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
}

/* ------------------------------------------------------------------ */
/* Small parts                                                         */
/* ------------------------------------------------------------------ */

function Switch({ on }: { on: boolean }) {
  return (
    <span className={cn("relative inline-flex h-6 w-11 shrink-0 rounded-full transition-colors duration-300", on ? "bg-[#151619]" : "bg-[#D6D9DE]")} aria-hidden>
      <motion.span className="absolute top-0.5 size-5 rounded-full bg-white" animate={{ left: on ? 22 : 2 }} transition={{ type: "spring", stiffness: 500, damping: 32 }} />
    </span>
  );
}

function SectionHead({ icon: Icon, title, text, action }: { icon: typeof Link2; title: string; text: string; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <motion.span whileHover={{ rotate: -8, scale: 1.06 }} className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#111827]">
          <Icon className="h-5 w-5 text-[#D8FF3B]" />
        </motion.span>
        <div className="space-y-0.5">
          <h2 className="text-sm font-semibold text-(--color-text)">{title}</h2>
          <p className="text-sm text-(--color-subtle)">{text}</p>
        </div>
      </div>
      {action}
    </div>
  );
}

function Section({ index, children }: { index: number; children: ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, ease: EASE, delay: 0.15 + index * 0.08 }}>
      <Card className="rounded-4xl border border-(--color-border) bg-(--color-surface) px-8 py-8 shadow-none transition-colors hover:border-[#D6D9DE] md:px-10 md:py-10">{children}</Card>
    </motion.div>
  );
}

/** Underlined field whose line fills in from the left on focus. */
function LineField({ className, big, ...props }: React.ComponentProps<typeof Input> & { big?: boolean }) {
  return (
    <span className="group relative block">
      <Input
        {...props}
        className={cn(
          "rounded-none border-0 border-b border-(--color-border) bg-transparent px-0 text-(--color-text) shadow-none placeholder:text-[#A3A7AD] focus-visible:ring-0",
          big ? "h-20 border-b-2 text-[28px] font-medium tracking-[-0.03em] md:text-[34px]" : "h-11 text-[15px]",
          className,
        )}
      />
      <span className={cn("pointer-events-none absolute inset-x-0 bottom-0 origin-left scale-x-0 bg-[#151619] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-focus-within:scale-x-100", big ? "h-[2px]" : "h-px")} />
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Hero: live preview of the link being made                           */
/* ------------------------------------------------------------------ */

function LinkPreview({ targetUrl, slug, shortBase }: { targetUrl: string; slug: string; shortBase: string }) {
  const tick = useTick(3600, Boolean(targetUrl));
  const demo = DEMO[tick % DEMO.length];
  const live = Boolean(targetUrl.trim());
  const long = live ? targetUrl.trim() : demo.long;
  const code = live ? slug.trim() || "your-code" : demo.code;
  const host = hostOf(long);
  const short = `${shortBase}/${code}`;
  const key = live ? "live" : `demo-${tick}`;

  return (
    <div className="relative rounded-[24px] border border-[#EDEEF0] bg-[#FAFAFB] p-5 sm:p-6" style={{ backgroundImage: "radial-gradient(circle at 1px 1px, #E3E5E7 1px, transparent 0)", backgroundSize: "16px 16px" }}>
      <div className="mb-3 flex items-center justify-between text-[12px] font-medium text-[#80858C]">
        <span className="inline-flex items-center gap-1.5">
          <motion.span className={cn("size-1.5 rounded-full", live ? "bg-[#12A150]" : "bg-[#A3A7AD]")} animate={{ opacity: [1, 0.35, 1] }} transition={{ duration: 1.6, repeat: Infinity }} />
          {live ? "Your link" : "Preview"}
        </span>
        <span>{live ? "Updates as you type" : "Paste a link to start"}</span>
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={key} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
          {/* Long link */}
          <motion.div initial={{ y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.4, ease: EASE }} className="flex items-center gap-2.5 rounded-[14px] border border-[#E3E5E7] bg-white px-3 py-2.5">
            <span className="grid size-7 shrink-0 place-items-center overflow-hidden rounded-[8px] bg-[#F3F4F5] text-[#80858C]">
              {host ? <img src={`https://www.google.com/s2/favicons?domain=${host}&sz=64`} alt="" className="size-4" /> : <Link2 size={14} />}
            </span>
            <span className="min-w-0 flex-1 truncate text-[13px] text-[#80858C]">{pretty(long)}</span>
          </motion.div>

          {/* Scissors */}
          <div className="relative flex h-10 items-center justify-center">
            <span className="absolute inset-x-6 top-1/2 border-t border-dashed border-[#D6D9DE]" />
            <motion.span initial={{ rotate: -90, scale: 0.6 }} animate={{ rotate: 0, scale: 1 }} transition={{ type: "spring", stiffness: 300, damping: 16, delay: 0.35 }} className="relative grid size-7 place-items-center rounded-full border border-[#E3E5E7] bg-white text-[#151619]">
              <Scissors size={13} />
            </motion.span>
          </div>

          {/* Short link */}
          <motion.div initial={{ scale: 0.92, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 260, damping: 20, delay: 0.55 }} className="flex items-center gap-2.5 rounded-[14px] border border-[#151619] bg-white px-3 py-2.5">
            <span className="grid size-7 shrink-0 place-items-center rounded-[8px] bg-[#151619] text-[#D8FF3B]">
              <Link2 size={14} />
            </span>
            <span className="min-w-0 flex-1 truncate text-[15px] font-medium text-[#151619]">
              {shortBase}/<span className="text-[#3D5AFE]">{code}</span>
            </span>
            {!live && (
              <motion.span initial={{ opacity: 0, x: 6 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1.1 }} className="inline-flex items-center gap-1 rounded-full bg-[#E9F8EF] px-2 py-0.5 text-[11.5px] font-medium text-[#0D7A3C]">
                <MousePointerClick size={11} /> {12 + tick * 7}
              </motion.span>
            )}
          </motion.div>
          <p className="sr-only">{short}</p>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function Hero({ usage, targetUrl, slug, shortBase }: { usage: CreateLinkPageProps["usage"]; targetUrl: string; slug: string; shortBase: string }) {
  const pct = Math.min(100, (usage.used / Math.max(1, usage.limit)) * 100);
  return (
    <motion.header initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, ease: EASE }} className="overflow-hidden rounded-4xl border border-(--color-border) bg-white">
      <div className="grid items-center gap-8 p-6 sm:p-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="min-w-0">
          <motion.span initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: EASE, delay: 0.05 }} className="inline-flex items-center gap-1.5 rounded-full bg-[#F1F3FF] px-2.5 py-1 text-[12.5px] font-medium text-[#2B3FB8]">
            <Sparkles size={13} /> Short link
          </motion.span>
          <motion.h1 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE, delay: 0.1 }} className="mt-4 leading-[1.02] text-[#151619]">
            <span className="block text-[32px] font-medium tracking-[-0.05em] sm:text-[44px]">Create a new</span>
            <span className="block text-[38px] italic sm:text-[52px]" style={{ fontFamily: '"Instrument Serif", Georgia, serif' }}>
              Kompi link.
            </span>
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE, delay: 0.15 }} className="mt-3 max-w-md text-[15.5px] leading-relaxed text-[#696C72]">
            Shorten any URL, add a scannable Kompi Code and UTM tags, and see every click.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE, delay: 0.2 }} className="mt-6 max-w-sm">
            <div className="flex items-baseline justify-between text-[13px]">
              <span className="text-[#696C72]">{usage.plan} plan</span>
              <span className="tabular-nums text-[#151619]">
                <b className="font-medium">{usage.used.toLocaleString()}</b>
                <span className="text-[#A3A7AD]"> / {usage.limit.toLocaleString()} links</span>
              </span>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#ECEEF0]">
              <motion.div className={cn("h-full rounded-full", pct > 85 ? "bg-[#E5484D]" : "bg-[#151619]")} initial={{ width: 0 }} animate={{ width: `${Math.max(pct, 1.5)}%` }} transition={{ duration: 1, ease: EASE, delay: 0.35 }} />
            </div>
          </motion.div>
        </div>
        <motion.div className="min-w-0" initial={{ opacity: 0, y: 16, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.65, ease: EASE, delay: 0.15 }}>
          <LinkPreview targetUrl={targetUrl} slug={slug} shortBase={shortBase} />
        </motion.div>
      </div>
    </motion.header>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export function CreateLinkPage({ workspaceId, usage, shortBase }: CreateLinkPageProps) {
  const router = useRouter();
  const [targetUrl, setTargetUrl] = useState("");
  const [slug, setSlug] = useState("");
  const [title, setTitle] = useState("");
  const [withKompiCode, setWithKompiCode] = useState(false);
  const [qrColor, setQrColor] = useState(QR_COLORS[0]);
  const [addToBio, setAddToBio] = useState(false);
  const [utmEnabled, setUtmEnabled] = useState(false);
  const [limitOpen, setLimitOpen] = useState(false);
  const [utm, setUtm] = useState<UtmState>({ source: "", medium: "", campaign: "", term: "", content: "" });
  const [isPending, startTransition] = useTransition();
  const [created, setCreated] = useState<{ id: string; shortUrl: string } | null>(null);
  const [copied, setCopied] = useState(false);

  const updateUtm = (key: keyof UtmState, value: string) => setUtm((prev) => ({ ...prev, [key]: value }));

  function buildUtmUrl(raw: string): string | null {
    const trimmed = raw.trim();
    if (!trimmed) return null;
    try {
      const url = new URL(trimmed);
      if (utmEnabled) {
        if (utm.source) url.searchParams.set("utm_source", utm.source);
        if (utm.medium) url.searchParams.set("utm_medium", utm.medium);
        if (utm.campaign) url.searchParams.set("utm_campaign", utm.campaign);
        if (utm.term) url.searchParams.set("utm_term", utm.term);
        if (utm.content) url.searchParams.set("utm_content", utm.content);
        return url.toString();
      }
      return trimmed;
    } catch {
      return null;
    }
  }

  function buildUtmDefaults() {
    if (!utmEnabled) return undefined;
    const v = Object.fromEntries(Object.entries(utm).map(([k, x]) => [k, x.trim()])) as UtmState;
    if (!v.source && !v.medium && !v.campaign && !v.term && !v.content) return undefined;
    // Keys match what the /r route reads as fallbacks.
    return { utmSource: v.source || null, utmMedium: v.medium || null, utmCampaign: v.campaign || null, utmTerm: v.term || null, utmContent: v.content || null };
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!targetUrl.trim()) return toast.error("Add a destination URL");
    const finalUrl = buildUtmUrl(targetUrl);
    if (!finalUrl) return toast.error("Enter a valid URL including http:// or https://");

    startTransition(async () => {
      const res = await fetch("/api/links", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetUrl: finalUrl,
          code: slug.trim() || undefined,
          workspaceId,
          title: title.trim() || undefined,
          options: { withKompiCode, qrColor, addToBio, utmDefaults: buildUtmDefaults() },
        }),
      });

      if (!res.ok) {
        const msg = await res.text();
        let text = msg;
        try {
          text = JSON.parse(msg).error ?? msg;
        } catch {
          // plain text error
        }
        if (res.status === 402 || /plan (limit|includes)/i.test(text)) setLimitOpen(true);
        else toast.error(text || "Could not create link");
        return;
      }

      const link = await res.json();
      if (!link.id) return router.push("/links");
      setCreated({ id: link.id, shortUrl: link.shortUrl ?? `https://${shortBase}/${link.code}` });
    });
  }

  const finalPreview = utmEnabled ? buildUtmUrl(targetUrl) : null;
  const chips = [withKompiCode && "Kompi Code", addToBio && "On your Kompi Card", utmEnabled && "UTM tracking"].filter(Boolean) as string[];

  async function copyCreated() {
    if (!created) return;
    await navigator.clipboard.writeText(created.shortUrl).catch(() => {});
    setCopied(true);
    toast.success("Link copied");
    window.setTimeout(() => setCopied(false), 1600);
  }

  const utmField = (key: keyof UtmState, label: string, placeholder: string, wide?: boolean) => (
    <div className={cn("space-y-2", wide && "md:col-span-2")}>
      <label className="text-sm text-(--color-text)">{label}</label>
      <Input placeholder={placeholder} value={utm[key]} onChange={(e) => updateUtm(key, e.target.value)} className="h-11 rounded-[12px] border border-(--color-border) bg-white text-sm text-(--color-text) shadow-none transition-colors placeholder:text-[#A3A7AD] hover:border-[#CDD1D7] focus-visible:border-[#151619] focus-visible:ring-0" />
    </div>
  );

  return (
    <MotionConfig reducedMotion="user">
      <main className="min-h-full w-full">
        <form id="create-link-form" onSubmit={handleSubmit} className="mx-auto flex w-full max-w-5xl flex-col gap-6 pb-6 pt-2">
          <Hero usage={usage} targetUrl={targetUrl} slug={slug} shortBase={shortBase} />

          <Section index={0}>
            <SectionHead icon={Link2} title="Link details" text="Set the destination URL, short link, and optional title." />
            <div className="space-y-8">
              <LineField big id="destination-url" placeholder="Paste your long link here" value={targetUrl} onChange={(e) => setTargetUrl(e.target.value)} autoFocus inputMode="url" />

              <div className="space-y-3">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-(--color-subtle)">Short link</p>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <span className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full border border-(--color-border) bg-[#FAFAFB] px-4 text-[14px] text-[#3C4045]">
                    <Link2 size={14} className="text-[#80858C]" /> {shortBase} /
                  </span>
                  <LineField className="flex-1" placeholder="custom-code (optional)" value={slug} onChange={(e) => setSlug(e.target.value.replace(/\s+/g, "-"))} />
                </div>
                <p className="text-xs text-(--color-subtle)">
                  This will be your short link:{" "}
                  <span className="font-medium text-(--color-text) underline decoration-(--color-accent) underline-offset-4">
                    https://{shortBase}/
                    <AnimatePresence mode="popLayout" initial={false}>
                      <motion.span key={slug || "placeholder"} initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 4 }} transition={{ duration: 0.18 }} className="inline-block">
                        {slug.trim() || "your-code"}
                      </motion.span>
                    </AnimatePresence>
                  </span>
                </p>
              </div>

              <div className="space-y-3">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-(--color-subtle)">
                  Title <span className="font-normal normal-case">(optional)</span>
                </p>
                <LineField id="link-title" placeholder="Give this link a friendly name" value={title} onChange={(e) => setTitle(e.target.value)} />
              </div>
            </div>
          </Section>

          <Section index={1}>
            <SectionHead icon={QrCode} title="Sharing options" text="Generate a Kompi Code or attach this link to a Kompi Card." />
            <div className="space-y-3">
              <div className={cn("rounded-2xl border px-4 py-4 transition-colors", withKompiCode ? "border-[#151619] bg-white" : "border-(--color-border) bg-[#FAFAFB] hover:border-[#CDD1D7]")}>
                <button type="button" onClick={() => setWithKompiCode((v) => !v)} aria-pressed={withKompiCode} className="flex w-full items-center justify-between gap-4 text-left">
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-(--color-text)">Generate a Kompi Code</p>
                    <p className="text-sm text-(--color-subtle)">A scannable code for this link, for print, packaging and signage.</p>
                  </div>
                  <Switch on={withKompiCode} />
                </button>

                <AnimatePresence initial={false}>
                  {withKompiCode && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.4, ease: EASE }} className="overflow-hidden">
                      <div className="mt-4 grid gap-5 border-t border-(--color-border) pt-4 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
                        <div className="space-y-4">
                          <div className="space-y-2">
                            <p className="text-sm font-medium text-(--color-text)">Code colour</p>
                            <div className="flex flex-wrap gap-2">
                              {QR_COLORS.map((c) => (
                                <button key={c} type="button" onClick={() => setQrColor(c)} aria-label={`Colour ${c}`} className="relative grid size-10 place-items-center rounded-full">
                                  {qrColor === c && <motion.span layoutId="qr-colour-ring" className="absolute inset-0 rounded-full border-2 border-[#151619]" transition={{ type: "spring", stiffness: 420, damping: 32 }} />}
                                  <motion.span whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} className="size-7 rounded-full" style={{ backgroundColor: c }} />
                                </button>
                              ))}
                            </div>
                          </div>
                          <div className="flex items-center gap-3 rounded-2xl border border-dashed border-(--color-border) bg-[#FAFAFB] px-4 py-3">
                            <span className="grid size-10 place-items-center rounded-xl border border-(--color-border) bg-white text-[#80858C]">
                              <Plus size={16} />
                            </span>
                            <span>
                              <span className="block text-sm text-(--color-text)">Add your logo after creating</span>
                              <span className="block text-xs text-(--color-subtle)">Fine-tune the design in QR Studio.</span>
                            </span>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <p className="text-sm font-medium text-(--color-text)">Preview</p>
                          <div className="flex h-40 items-center justify-center rounded-2xl border border-(--color-border) bg-[#FAFAFB]">
                            <motion.div key={qrColor} initial={{ scale: 0.85, rotate: -6 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 300, damping: 16 }} className="flex size-28 items-center justify-center rounded-xl border-4 bg-white" style={{ borderColor: qrColor }}>
                              <QrCode className="size-14" style={{ color: qrColor }} />
                            </motion.div>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <button
                type="button"
                onClick={() => setAddToBio((v) => !v)}
                aria-pressed={addToBio}
                className={cn("flex w-full items-center justify-between gap-4 rounded-2xl border px-4 py-4 text-left transition-colors", addToBio ? "border-[#151619] bg-white" : "border-(--color-border) bg-[#FAFAFB] hover:border-[#CDD1D7]")}
              >
                <div className="space-y-1">
                  <p className="text-sm font-medium text-(--color-text)">Add to a Kompi Card</p>
                  <p className="text-sm text-(--color-subtle)">Attach this link to your Kompi Card so it&apos;s ready to share with one tap.</p>
                </div>
                <Switch on={addToBio} />
              </button>
            </div>
          </Section>

          <Section index={2}>
            <SectionHead
              icon={SlidersHorizontal}
              title="Advanced settings"
              text="Track campaign performance with UTM parameters."
              action={
                <button type="button" onClick={() => setUtmEnabled((v) => !v)} aria-pressed={utmEnabled} className="inline-flex items-center gap-2.5 rounded-full border border-(--color-border) bg-white py-1.5 pl-3 pr-1.5 text-[13px] font-medium text-(--color-text) transition-colors hover:border-[#CDD1D7]">
                  {utmEnabled ? "UTM on" : "Enable UTM"}
                  <Switch on={utmEnabled} />
                </button>
              }
            />
            <AnimatePresence initial={false} mode="wait">
              {utmEnabled ? (
                <motion.div key="utm" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.4, ease: EASE }} className="overflow-hidden">
                  <div className="grid gap-4 pt-1 md:grid-cols-2">
                    {utmField("source", "UTM source", "facebook, newsletter")}
                    {utmField("medium", "UTM medium", "cpc, email")}
                    {utmField("campaign", "UTM campaign", "spring_sale")}
                    {utmField("term", "UTM term (optional)", "keyword")}
                    {utmField("content", "UTM content (optional)", "banner_variant_a", true)}
                  </div>
                  {finalPreview && finalPreview !== targetUrl.trim() && (
                    <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 break-all rounded-[12px] border border-(--color-border) bg-[#FAFAFB] px-3.5 py-2.5 font-mono text-[12px] text-[#5A5E65]">
                      {finalPreview}
                    </motion.p>
                  )}
                </motion.div>
              ) : (
                <motion.p key="off" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-sm text-(--color-subtle)">
                  Turn on UTM parameters to add tracking tags to your destination URL automatically.
                </motion.p>
              )}
            </AnimatePresence>
          </Section>
        </form>

        {/* Sticky action bar */}
        <motion.div initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: "spring", stiffness: 260, damping: 26, delay: 0.5 }} className="sticky bottom-24 z-30 mx-auto flex w-full max-w-5xl justify-center pb-4 md:bottom-4">
          <div className="flex w-full max-w-3xl items-center gap-3 rounded-full border border-[#E3E5E7] bg-white/95 p-2 pl-5 backdrop-blur">
            <div className="hidden min-w-0 flex-1 items-center gap-1.5 overflow-hidden sm:flex">
              <AnimatePresence initial={false} mode="popLayout">
                {chips.length ? (
                  chips.map((c) => (
                    <motion.span key={c} layout initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }} className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#F3F4F5] px-2.5 py-1 text-[12px] font-medium text-[#3C4045]">
                      <Check size={11} /> {c}
                    </motion.span>
                  ))
                ) : (
                  <motion.span key="none" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="truncate text-[13px] text-[#80858C]">
                    {targetUrl.trim() ? `Ready to shorten ${hostOf(targetUrl) ?? "your link"}` : "Paste a link to get started"}
                  </motion.span>
                )}
              </AnimatePresence>
            </div>
            <button type="button" className={cn(buttonStyles.secondary, "h-11 rounded-full")} onClick={() => router.push("/links")}>
              Cancel
            </button>
            <motion.button type="submit" form="create-link-form" whileTap={{ scale: 0.97 }} disabled={isPending} className={cn(buttonStyles.primary, "group h-11 flex-1 justify-center rounded-full px-6 sm:flex-none")}>
              {isPending ? <Loader2 size={16} className="animate-spin" /> : <Scissors size={16} className="transition-transform duration-300 group-hover:-rotate-12" />}
              {isPending ? "Creating…" : "Create your link"}
              {!isPending && <ArrowRight size={16} className="transition-transform duration-200 group-hover:translate-x-1" />}
            </motion.button>
          </div>
        </motion.div>

        {/* Success */}
        <AnimatePresence>
          {created && (
            <motion.div className="fixed inset-0 z-80 flex items-center justify-center bg-[#151619]/30 p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <motion.div initial={{ opacity: 0, y: 24, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12 }} transition={{ type: "spring", stiffness: 260, damping: 24 }} className="relative w-full max-w-xl rounded-[32px] border border-[#E3E5E7] bg-white px-6 py-10 text-center sm:px-10">
                <button type="button" onClick={() => router.push(`/links/${created.id}`)} className={cn(buttonStyles.icon, "absolute right-5 top-5")} aria-label="Close">
                  <X size={18} />
                </button>
                <motion.span initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 320, damping: 14, delay: 0.1 }} className="mx-auto grid size-14 place-items-center rounded-full bg-[#151619] text-[#D8FF3B]">
                  <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <motion.path d="M20 6 9 17l-5-5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.4, delay: 0.35 }} />
                  </svg>
                </motion.span>
                <p className="mt-5 text-[15px] font-medium text-[#696C72]">Your link is ready</p>
                <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.4, ease: EASE }} className="mt-2 break-all text-[30px] italic leading-tight text-[#151619] sm:text-[40px]" style={{ fontFamily: '"Instrument Serif", Georgia, serif' }}>
                  {pretty(created.shortUrl)}
                </motion.p>
                <div className="mt-8 flex flex-col gap-2 sm:flex-row">
                  <motion.button type="button" whileTap={{ scale: 0.97 }} onClick={copyCreated} className={cn(buttonStyles.primary, "h-12 flex-1 justify-center rounded-full text-[15px]")}>
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.span key={copied ? "y" : "n"} initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.5, opacity: 0 }} className="inline-flex">
                        {copied ? <Check size={17} /> : <Copy size={17} />}
                      </motion.span>
                    </AnimatePresence>
                    {copied ? "Copied" : "Copy link"}
                  </motion.button>
                  <button type="button" onClick={() => router.push(`/links/${created.id}`)} className={cn(buttonStyles.secondary, "h-12 flex-1 justify-center rounded-full text-[15px]")}>
                    <ExternalLink size={16} /> Go to link page
                  </button>
                </div>
                <button type="button" onClick={() => { setCreated(null); setTargetUrl(""); setSlug(""); setTitle(""); setCopied(false); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="group mt-5 inline-flex items-center gap-1 text-[14px] font-medium text-[#3C4045] hover:text-[#151619]">
                  Create another link <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <PlanLimitModal open={limitOpen} onOpenChange={setLimitOpen} limit={usage.limit} featureLabel="links" />
    </MotionConfig>
  );
}
