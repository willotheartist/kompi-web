"use client";

import { useEffect, useRef, useState, type ChangeEvent, type DragEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Archive, CalendarClock, CalendarDays, Globe2, GripVertical, Heading, HelpCircle, Image as ImageIcon, Lock, Mail, MapPin,
  MousePointerClick, Music2, Plus, Rocket, Smartphone, Sparkles, Star, Trash2, X,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { blockKind, DROP_LABELS, embedFor, scheduleState, type CardBlock, type CardDropType, type CardSpotlight } from "@/lib/card-blocks";
import { LinkLogo } from "./LinkLogo";

type Panel = "thumb" | "schedule" | "spotlight" | "lock" | "devices" | "audience";

type Props = {
  block: CardBlock;
  clicks?: number;
  dragging: boolean;
  onChange: (patch: Partial<CardBlock>) => void;
  onDelete: () => void;
  onDragStart: () => void;
  onDragEnd: () => void;
  onDragOver: (e: DragEvent<HTMLDivElement>) => void;
  onDrop: (e: DragEvent<HTMLDivElement>) => void;
};

const KIND_ICON = { header: Heading, embed: Music2, map: MapPin, faq: HelpCircle, signup: Mail, event: CalendarDays, drop: Rocket, proof: Star } as const;

/** ISO → value for <input type="datetime-local"> in the editor's own time zone. */
function toLocalInput(iso?: string | null) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
function fromLocalInput(v: string) {
  if (!v) return null;
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}
function shortDate(iso?: string | null) {
  return iso ? new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "";
}

/** Shrinks an uploaded image to a 160px square WebP so it stays light inside the Card. */
async function squareThumb(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const side = Math.min(bitmap.width, bitmap.height);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 160;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, 160, 160);
  return canvas.toDataURL("image/webp", 0.82);
}

export function BlockEditorRow({ block, clicks, dragging, onChange, onDelete, onDragStart, onDragEnd, onDragOver, onDrop }: Props) {
  const kind = blockKind(block);
  const [panel, setPanel] = useState<Panel | null>(null);
  const latest = useRef(block);
  useEffect(() => {
    latest.current = block;
  }, [block]);
  const titleTimer = useRef<number | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const schedule = scheduleState(block);
  const isLink = kind === "link";
  const embed = kind === "embed" ? embedFor(block.url) : null;
  const KindIcon = kind !== "link" ? KIND_ICON[kind] : null;

  // Pasting an address into an untitled link suggests the page's title.
  function onUrl(e: ChangeEvent<HTMLInputElement>) {
    const url = e.target.value;
    onChange({ url });
    if (!isLink || latest.current.title.trim()) return;
    if (titleTimer.current) window.clearTimeout(titleTimer.current);
    titleTimer.current = window.setTimeout(async () => {
      if (!/\.[a-z]{2,}/i.test(url)) return;
      try {
        const res = await fetch(`/api/k-cards/unfurl?url=${encodeURIComponent(url)}`);
        const data = await res.json();
        if (data?.title && !latest.current.title.trim() && latest.current.url === url) onChange({ title: data.title });
      } catch {}
    }, 650);
  }

  async function onThumb(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      onChange({ thumb: await squareThumb(file) });
    } catch {}
  }

  const chips: string[] = [];
  if (schedule === "upcoming") chips.push(`Starts ${shortDate(block.startAt)}`);
  if (schedule === "live" && block.endAt) chips.push(`Ends ${shortDate(block.endAt)}`);
  if (schedule === "ended") chips.push("Ended");
  if (block.lock) chips.push(block.lock.kind === "age" ? "18+" : "Code lock");
  if (block.targets?.ios || block.targets?.android) chips.push("Smart link");
  if (block.audience?.device || block.audience?.countries?.length) chips.push(block.audience.device === "mobile" ? "Mobile only" : block.audience.device === "desktop" ? "Desktop only" : `${block.audience.countries!.length} ${block.audience.countries!.length === 1 ? "country" : "countries"}`);
  if (block.spotlight && block.spotlight !== "none") chips.push(block.spotlight === "pulse" ? "Pulse" : block.spotlight === "shake" ? "Shake" : "Highlight");

  const tools: { id: Panel | "archive"; icon: typeof ImageIcon; label: string; on: boolean }[] = [
    ...(isLink ? [{ id: "thumb" as const, icon: ImageIcon, label: "Thumbnail", on: Boolean(block.thumb) }] : []),
    { id: "schedule", icon: CalendarClock, label: "Schedule", on: schedule !== "none" },
    ...(isLink ? [
      { id: "spotlight" as const, icon: Sparkles, label: "Spotlight", on: Boolean(block.spotlight && block.spotlight !== "none") },
      { id: "lock" as const, icon: Lock, label: "Lock", on: Boolean(block.lock) },
      { id: "devices" as const, icon: Smartphone, label: "Devices", on: Boolean(block.targets?.ios || block.targets?.android) },
    ] : []),
    { id: "audience", icon: Globe2, label: "Audience", on: Boolean(block.audience?.device || block.audience?.countries?.length) },
    { id: "archive", icon: Archive, label: "Archive", on: false },
  ];

  const field = "h-8 rounded-[7px] border-0 bg-transparent px-1.5 shadow-none transition-colors hover:bg-[#F5F6F7] focus-visible:bg-[#F5F6F7] focus-visible:outline-none focus-visible:ring-0";

  return (
    <div
      data-link-row={block.id}
      draggable
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onDragOver={onDragOver}
      onDrop={onDrop}
      className={cn(
        "group rounded-[14px] border bg-white transition-[opacity,border-color]",
        block.enabled ? "border-[#E3E5E7] hover:border-[#CDD1D7]" : "border-dashed border-[#DCDFE3]",
        dragging ? "opacity-60" : "opacity-100",
      )}
    >
      <div className="flex items-center gap-3 py-3 pl-2 pr-3">
        <button type="button" className="flex h-10 w-5 shrink-0 cursor-grab items-center justify-center text-[#C2C5CA] transition-colors hover:text-[#696C72] active:cursor-grabbing" aria-label="Drag to reorder" title="Drag to reorder">
          <GripVertical className="h-4 w-4" />
        </button>

        {isLink ? (
          block.thumb ? (
            <img src={block.thumb} alt="" className={cn("size-11 shrink-0 rounded-[12px] border border-[#E3E5E7] object-cover", !block.enabled && "opacity-50")} />
          ) : (
            <LinkLogo url={block.url} size={44} muted={!block.enabled} />
          )
        ) : (
          KindIcon && <span className="grid size-11 shrink-0 place-items-center rounded-[12px] border border-[#E3E5E7] bg-[#F7F8F9] text-[#3C4045]"><KindIcon className="h-[18px] w-[18px]" /></span>
        )}

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <Input
              value={block.title}
              onChange={(e) => onChange({ title: e.target.value })}
              className={cn(field, "text-[15px] font-medium", block.enabled ? "text-[#151619]" : "text-[#80858C]")}
              placeholder={kind === "header" ? "Header text, e.g. Latest work" : kind === "embed" ? "Title (optional)" : kind === "map" ? "Button label, e.g. Visit the studio" : kind === "faq" ? "Heading (optional)" : kind === "signup" ? "Heading, e.g. Join my newsletter" : kind === "event" ? "Heading, e.g. Tour dates" : kind === "drop" ? "Heading, e.g. Album launch party" : kind === "proof" ? "Heading (optional)" : "Title"}
              aria-label="Title"
            />
            {!block.enabled && <span className="shrink-0 rounded-[5px] bg-[#F1F2F4] px-1.5 py-0.5 text-[11px] font-medium text-[#80858C]">Hidden</span>}
            {clicks !== undefined && isLink && (
              <span className="ml-auto inline-flex shrink-0 items-center gap-1 text-[12px] tabular-nums text-[#80858C]" title="Clicks on your public Card">
                <MousePointerClick className="h-3.5 w-3.5 text-[#A2A6AC]" />
                {clicks.toLocaleString()} {clicks === 1 ? "click" : "clicks"}
              </span>
            )}
          </div>
          {(isLink || kind === "embed") && (
            <Input
              value={block.url}
              onChange={onUrl}
              className={cn(field, "h-7 text-[13px] text-[#80858C] focus-visible:text-[#151619]")}
              placeholder={kind === "embed" ? "Paste a YouTube, Spotify, SoundCloud, Vimeo, Apple Music or TikTok link" : "Paste a link, e.g. dribbble.com/you"}
              aria-label={kind === "embed" ? "Video or music link" : "Link address"}
            />
          )}
          {kind === "map" && (
            <Input
              value={block.address ?? ""}
              onChange={(e) => onChange({ address: e.target.value })}
              className={cn(field, "h-7 text-[13px] text-[#80858C] focus-visible:text-[#151619]")}
              placeholder="Address or place, e.g. 10 Broadway, London"
              aria-label="Address"
            />
          )}
          {kind === "signup" && (
            <div className="flex flex-wrap items-center gap-3 px-1.5 pt-1">
              <input
                value={block.signup?.button ?? ""}
                onChange={(e) => onChange({ signup: { ...block.signup, button: e.target.value } })}
                maxLength={40}
                placeholder="Button text: Sign up"
                aria-label="Button text"
                className="h-8 w-44 rounded-[8px] border border-[#E3E5E7] bg-white px-2.5 text-[13px] outline-none focus:border-[#80858C]"
              />
              <label className="inline-flex items-center gap-2 text-[13px] text-[#3C4045]">
                <input type="checkbox" checked={Boolean(block.signup?.phone)} onChange={(e) => onChange({ signup: { ...block.signup, phone: e.target.checked } })} className="size-4 accent-[#151619]" />
                Ask for a phone number too
              </label>
              <span className="text-[12px] text-[#80858C]">Sign-ups go to Contacts.</span>
            </div>
          )}
          {kind === "embed" && block.url.trim() && (
            <p className={cn("px-1.5 pt-0.5 text-[12px]", embed ? "text-[#357452]" : "text-[#9B3E35]")}>
              {embed ? `${embed.label} ready` : "That link can't be played on the Card. Use a YouTube, Spotify, SoundCloud, Vimeo, Apple Music or TikTok link."}
            </p>
          )}
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={block.enabled}
          aria-label={block.enabled ? "Hide" : "Show"}
          title={block.enabled ? "Shown on your Card" : "Hidden from your Card"}
          onClick={() => onChange({ enabled: !block.enabled })}
          className={cn("relative inline-flex h-[22px] w-[38px] shrink-0 items-center rounded-full transition-colors duration-200", block.enabled ? "bg-[#151619]" : "bg-[#DCDFE3]")}
        >
          <span className={cn("inline-block size-[18px] rounded-full bg-white transition-transform duration-200", block.enabled ? "translate-x-[18px]" : "translate-x-[2px]")} />
        </button>
        <button type="button" onClick={onDelete} className="grid size-9 shrink-0 place-items-center rounded-[9px] text-[#A2A6AC] transition-colors hover:bg-[#FBEFED] hover:text-[#9B3E35]" aria-label="Delete" title="Delete">
          <Trash2 className="h-4 w-4" />
        </button>
      </div>

      {kind === "faq" && <FaqEditor block={block} onChange={onChange} />}
      {kind === "event" && <EventsEditor block={block} onChange={onChange} />}
      {kind === "drop" && <DropEditor block={block} onChange={onChange} />}
      {kind === "proof" && <ProofEditor block={block} onChange={onChange} />}

      {/* Options toolbar */}
      <div className="flex flex-wrap items-center gap-1 border-t border-[#F0F1F3] px-3 py-1.5">
        {tools.map((t) => (
          <button
            key={t.id}
            type="button"
            title={t.label}
            aria-label={t.label}
            aria-pressed={t.id !== "archive" ? panel === t.id : undefined}
            onClick={() => (t.id === "archive" ? onChange({ archived: true }) : setPanel((p) => (p === t.id ? null : (t.id as Panel))))}
            className={cn(
              "relative grid size-8 place-items-center rounded-[8px] transition-colors",
              panel === t.id ? "bg-[#EDEEF0] text-[#151619]" : t.on ? "text-[#151619] hover:bg-[#F3F4F5]" : "text-[#8A9099] hover:bg-[#F3F4F5] hover:text-[#151619]",
            )}
          >
            <t.icon className="h-4 w-4" />
            {t.on && <span className="absolute right-1 top-1 size-1.5 rounded-full bg-[#3D5AFE]" />}
          </button>
        ))}
        {chips.length > 0 && (
          <span className="ml-auto flex flex-wrap gap-1">
            {chips.map((c) => (
              <span key={c} className="rounded-full border border-[#E3E5E7] px-2 py-0.5 text-[11px] font-medium text-[#5A5E65]">{c}</span>
            ))}
          </span>
        )}
      </div>

      <AnimatePresence initial={false}>
        {panel && (
          <motion.div
            key={panel}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.2, 0.75, 0.2, 1] }}
            className="overflow-hidden"
          >
            <div className="border-t border-[#F0F1F3] px-4 py-4">
              {panel === "thumb" && (
                <div className="flex items-center gap-3">
                  {block.thumb ? <img src={block.thumb} alt="" className="size-14 rounded-[12px] border border-[#E3E5E7] object-cover" /> : <span className="grid size-14 place-items-center rounded-[12px] border border-dashed border-[#CDD1D7] text-[#A2A6AC]"><ImageIcon className="h-5 w-5" /></span>}
                  <div className="space-y-1">
                    <p className="text-[13px] font-medium text-[#151619]">Thumbnail</p>
                    <p className="text-[12px] text-[#80858C]">A square image shown at the start of this button.</p>
                  </div>
                  <div className="ml-auto flex gap-2">
                    <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="hidden" onChange={onThumb} />
                    <button type="button" onClick={() => fileRef.current?.click()} className="h-9 rounded-[9px] border border-[#E3E5E7] px-3 text-[13px] font-medium hover:border-[#CDD1D7]">{block.thumb ? "Change" : "Upload"}</button>
                    {block.thumb && <button type="button" onClick={() => onChange({ thumb: null })} className="h-9 rounded-[9px] px-3 text-[13px] text-[#80858C] hover:bg-[#F3F4F5]">Remove</button>}
                  </div>
                </div>
              )}

              {panel === "schedule" && (
                <div className="space-y-3">
                  <p className="text-[12px] text-[#80858C]">Show this only between these times. Times are in your time zone.</p>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {(["startAt", "endAt"] as const).map((k) => (
                      <label key={k} className="text-[12px] font-medium text-[#3C4045]">
                        {k === "startAt" ? "Goes live" : "Ends"}
                        <input
                          type="datetime-local"
                          value={toLocalInput(block[k])}
                          onChange={(e) => onChange({ [k]: fromLocalInput(e.target.value) })}
                          className="mt-1.5 block h-10 w-full rounded-[10px] border border-[#E3E5E7] bg-white px-3 text-[14px] font-normal text-[#151619] outline-none focus:border-[#80858C]"
                        />
                      </label>
                    ))}
                  </div>
                  {schedule !== "none" && <button type="button" onClick={() => onChange({ startAt: null, endAt: null })} className="text-[12px] font-medium text-[#5A5E65] underline underline-offset-2">Clear schedule</button>}
                </div>
              )}

              {panel === "spotlight" && (
                <Segmented
                  label="Draw attention to this link"
                  value={block.spotlight ?? "none"}
                  options={[["none", "None"], ["pulse", "Pulse"], ["shake", "Shake"], ["highlight", "Highlight"]]}
                  onChange={(v) => onChange({ spotlight: v as CardSpotlight })}
                />
              )}

              {panel === "lock" && (
                <div className="space-y-3">
                  <Segmented
                    label="Ask visitors before opening this link"
                    value={block.lock?.kind ?? "off"}
                    options={[["off", "Off"], ["age", "Age 18+"], ["code", "Code"]]}
                    onChange={(v) => onChange({ lock: v === "off" ? null : v === "age" ? { kind: "age" } : { kind: "code", hash: block.lock?.kind === "code" ? block.lock.hash : undefined } })}
                  />
                  {block.lock?.kind === "code" && (
                    <label className="block text-[12px] font-medium text-[#3C4045]">
                      {block.lock.hash && !block.lock.code ? "A code is set. Type a new one to change it." : "Code visitors must enter"}
                      <input
                        value={block.lock.code ?? ""}
                        onChange={(e) => onChange({ lock: { kind: "code", hash: block.lock?.kind === "code" ? block.lock.hash : undefined, code: e.target.value } })}
                        maxLength={64}
                        placeholder={block.lock.hash ? "••••••" : "e.g. VIP2027"}
                        className="mt-1.5 block h-10 w-full max-w-[280px] rounded-[10px] border border-[#E3E5E7] bg-white px-3 text-[14px] font-normal text-[#151619] outline-none focus:border-[#80858C]"
                      />
                    </label>
                  )}
                  {block.lock?.kind === "code" && !block.lock.hash && !block.lock.code && <p className="text-[12px] text-[#9B3E35]">Add a code, or the lock is removed when you save.</p>}
                </div>
              )}
              {panel === "devices" && (
                <div className="space-y-3">
                  <p className="text-[12px] text-[#80858C]">Send iPhone and Android visitors somewhere else, like the App Store and Google Play. Everyone else gets the main link.</p>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {(["ios", "android"] as const).map((k) => (
                      <label key={k} className="text-[12px] font-medium text-[#3C4045]">
                        {k === "ios" ? "iPhone and iPad" : "Android"}
                        <input
                          value={block.targets?.[k] ?? ""}
                          onChange={(e) => onChange({ targets: { ...block.targets, [k]: e.target.value || undefined } })}
                          placeholder={k === "ios" ? "https://apps.apple.com/…" : "https://play.google.com/…"}
                          className="mt-1.5 block h-10 w-full rounded-[10px] border border-[#E3E5E7] bg-white px-3 text-[14px] font-normal text-[#151619] outline-none focus:border-[#80858C]"
                        />
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {panel === "audience" && (
                <div className="space-y-3">
                  <Segmented
                    label="Who sees this"
                    value={block.audience?.device ?? "all"}
                    options={[["all", "Everyone"], ["mobile", "Mobile only"], ["desktop", "Desktop only"]]}
                    onChange={(v) => onChange({ audience: { ...block.audience, device: v === "all" ? undefined : (v as "mobile" | "desktop") } })}
                  />
                  <label className="block text-[12px] font-medium text-[#3C4045]">
                    Only in these countries (optional)
                    <input
                      defaultValue={(block.audience?.countries ?? []).join(", ")}
                      onBlur={(e) => {
                        const codes = [...new Set(e.target.value.toUpperCase().split(/[^A-Z]+/).filter((c) => /^[A-Z]{2}$/.test(c)))];
                        e.target.value = codes.join(", ");
                        onChange({ audience: { ...block.audience, countries: codes.length ? codes : undefined } });
                      }}
                      placeholder="Two-letter codes, e.g. GB, IE, US"
                      className="mt-1.5 block h-10 w-full max-w-[360px] rounded-[10px] border border-[#E3E5E7] bg-white px-3 text-[14px] font-normal text-[#151619] outline-none focus:border-[#80858C]"
                    />
                  </label>
                  <p className="text-[12px] text-[#80858C]">Your live preview shows every block. Visitors only see what&apos;s meant for them.</p>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Segmented({ label, value, options, onChange }: { label: string; value: string; options: [string, string][]; onChange: (v: string) => void }) {
  return (
    <div className="space-y-2">
      <p className="text-[12px] text-[#80858C]">{label}</p>
      <div className="inline-flex rounded-full bg-[#EDEEF0] p-1 text-[13px] font-medium">
        {options.map(([v, l]) => (
          <button
            key={v}
            type="button"
            onClick={() => onChange(v)}
            className={cn("rounded-full border px-3.5 py-1.5 transition-colors", value === v ? "border-[#DCDEE2] bg-white text-[#151619]" : "border-transparent text-[#5A5E65] hover:text-[#151619]")}
          >
            {l}
          </button>
        ))}
      </div>
    </div>
  );
}

function FaqEditor({ block, onChange }: { block: CardBlock; onChange: (patch: Partial<CardBlock>) => void }) {
  const faqs = block.faqs ?? [];
  const set = (i: number, patch: Partial<{ q: string; a: string }>) => onChange({ faqs: faqs.map((f, j) => (j === i ? { ...f, ...patch } : f)) });
  return (
    <div className="space-y-2 px-4 pb-3">
      {faqs.map((f, i) => (
        <div key={i} className="relative rounded-[12px] border border-[#E3E5E7] p-3 pr-10">
          <input value={f.q} onChange={(e) => set(i, { q: e.target.value })} maxLength={200} placeholder="Question" aria-label={`Question ${i + 1}`} className="w-full bg-transparent text-[14px] font-medium text-[#151619] outline-none placeholder:text-[#A2A6AC]" />
          <textarea value={f.a} onChange={(e) => set(i, { a: e.target.value })} maxLength={1500} rows={2} placeholder="Answer" aria-label={`Answer ${i + 1}`} className="mt-1 w-full resize-y bg-transparent text-[13px] text-[#5A5E65] outline-none placeholder:text-[#A2A6AC]" />
          <button type="button" onClick={() => onChange({ faqs: faqs.filter((_, j) => j !== i) })} aria-label="Remove question" className="absolute right-2 top-2 grid size-7 place-items-center rounded-[7px] text-[#A2A6AC] hover:bg-[#F3F4F5] hover:text-[#151619]"><X className="h-3.5 w-3.5" /></button>
        </div>
      ))}
      {faqs.length < 20 && (
        <button type="button" onClick={() => onChange({ faqs: [...faqs, { q: "", a: "" }] })} className="inline-flex h-9 items-center gap-1.5 rounded-[9px] border border-dashed border-[#CDD1D7] px-3 text-[13px] font-medium text-[#3C4045] hover:border-[#80858C]">
          <Plus className="h-3.5 w-3.5" /> Add question
        </button>
      )}
    </div>
  );
}

const small = "h-9 rounded-[9px] border border-[#E3E5E7] bg-white px-3 text-[14px] text-[#151619] outline-none placeholder:text-[#A2A6AC] focus:border-[#80858C]";
const addBtn = "inline-flex h-9 items-center gap-1.5 rounded-[9px] border border-dashed border-[#CDD1D7] px-3 text-[13px] font-medium text-[#3C4045] hover:border-[#80858C]";
const removeBtn = "grid size-8 shrink-0 place-items-center rounded-[8px] text-[#A2A6AC] hover:bg-[#F3F4F5] hover:text-[#151619]";

function EventsEditor({ block, onChange }: { block: CardBlock; onChange: (patch: Partial<CardBlock>) => void }) {
  const events = block.events ?? [];
  const set = (i: number, patch: Partial<NonNullable<CardBlock["events"]>[number]>) => onChange({ events: events.map((e, j) => (j === i ? { ...e, ...patch } : e)) });
  return (
    <div className="space-y-2 px-4 pb-3">
      {events.map((e, i) => (
        <div key={i} className="grid gap-2 rounded-[12px] border border-[#E3E5E7] p-3 sm:grid-cols-[150px_1fr_1fr_auto]">
          <input type="date" value={e.date.slice(0, 10)} onChange={(ev) => set(i, { date: ev.target.value })} aria-label="Date" className={small} />
          <input value={e.title} onChange={(ev) => set(i, { title: ev.target.value })} maxLength={120} placeholder="Title, e.g. London, Roundhouse" aria-label="Title" className={small} />
          <input value={e.url ?? ""} onChange={(ev) => set(i, { url: ev.target.value || undefined })} placeholder="Ticket link (optional)" aria-label="Ticket link" className={small} />
          <button type="button" onClick={() => onChange({ events: events.filter((_, j) => j !== i) })} aria-label="Remove date" className={removeBtn}><X className="h-3.5 w-3.5" /></button>
          <input value={e.venue ?? ""} onChange={(ev) => set(i, { venue: ev.target.value || undefined })} maxLength={120} placeholder="Venue or note (optional)" aria-label="Venue" className={`${small} sm:col-span-2 sm:col-start-2`} />
        </div>
      ))}
      {events.length < 30 && <button type="button" onClick={() => onChange({ events: [...events, { date: new Date().toISOString().slice(0, 10), title: "" }] })} className={addBtn}><Plus className="h-3.5 w-3.5" /> Add date</button>}
    </div>
  );
}

function DropEditor({ block, onChange }: { block: CardBlock; onChange: (patch: Partial<CardBlock>) => void }) {
  const drop = block.drop ?? { type: "rsvp" as CardDropType };
  return (
    <div className="space-y-3 px-4 pb-3">
      <Segmented
        label="What kind of drop"
        value={drop.type}
        options={(Object.keys(DROP_LABELS) as CardDropType[]).map((k) => [k, DROP_LABELS[k].name])}
        onChange={(v) => onChange({ drop: { ...drop, type: v as CardDropType } })}
      />
      <div className="flex flex-wrap gap-3">
        <label className="text-[12px] font-medium text-[#3C4045]">
          Countdown to (optional)
          <input type="datetime-local" value={drop.at ? new Date(new Date(drop.at).getTime() - new Date(drop.at).getTimezoneOffset() * 6e4).toISOString().slice(0, 16) : ""} onChange={(e) => onChange({ drop: { ...drop, at: e.target.value ? new Date(e.target.value).toISOString() : null } })} className={`mt-1.5 block ${small}`} />
        </label>
        <label className="text-[12px] font-medium text-[#3C4045]">
          Button text
          <input value={drop.button ?? ""} maxLength={40} placeholder={DROP_LABELS[drop.type].button} onChange={(e) => onChange({ drop: { ...drop, button: e.target.value || undefined } })} className={`mt-1.5 block w-56 ${small}`} />
        </label>
      </div>
      <p className="text-[12px] text-[#80858C]">Entries go to Contacts, tagged with this drop. Email them all from Broadcasts.</p>
    </div>
  );
}

function ProofEditor({ block, onChange }: { block: CardBlock; onChange: (patch: Partial<CardBlock>) => void }) {
  const stats = block.stats ?? [];
  const reviews = block.reviews ?? [];
  return (
    <div className="space-y-4 px-4 pb-3">
      <div className="space-y-2">
        <p className="text-[12px] font-medium text-[#3C4045]">Key numbers</p>
        {stats.map((st, i) => (
          <div key={i} className="flex gap-2">
            <input value={st.value} maxLength={20} placeholder="10k" aria-label="Number" onChange={(e) => onChange({ stats: stats.map((x, j) => (j === i ? { ...x, value: e.target.value } : x)) })} className={`w-28 ${small}`} />
            <input value={st.label} maxLength={40} placeholder="Followers" aria-label="Label" onChange={(e) => onChange({ stats: stats.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)) })} className={`flex-1 ${small}`} />
            <button type="button" onClick={() => onChange({ stats: stats.filter((_, j) => j !== i) })} aria-label="Remove number" className={removeBtn}><X className="h-3.5 w-3.5" /></button>
          </div>
        ))}
        {stats.length < 6 && <button type="button" onClick={() => onChange({ stats: [...stats, { value: "", label: "" }] })} className={addBtn}><Plus className="h-3.5 w-3.5" /> Add number</button>}
      </div>
      <div className="space-y-2">
        <p className="text-[12px] font-medium text-[#3C4045]">Reviews</p>
        {reviews.map((r, i) => (
          <div key={i} className="relative rounded-[12px] border border-[#E3E5E7] p-3 pr-10">
            <textarea value={r.quote} maxLength={400} rows={2} placeholder="What they said" aria-label="Review" onChange={(e) => onChange({ reviews: reviews.map((x, j) => (j === i ? { ...x, quote: e.target.value } : x)) })} className="w-full resize-y bg-transparent text-[14px] text-[#151619] outline-none placeholder:text-[#A2A6AC]" />
            <input value={r.name} maxLength={60} placeholder="Name" aria-label="Name" onChange={(e) => onChange({ reviews: reviews.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)) })} className="w-full bg-transparent text-[13px] text-[#5A5E65] outline-none placeholder:text-[#A2A6AC]" />
            <button type="button" onClick={() => onChange({ reviews: reviews.filter((_, j) => j !== i) })} aria-label="Remove review" className={`absolute right-2 top-2 ${removeBtn}`}><X className="h-3.5 w-3.5" /></button>
          </div>
        ))}
        {reviews.length < 10 && <button type="button" onClick={() => onChange({ reviews: [...reviews, { quote: "", name: "" }] })} className={addBtn}><Plus className="h-3.5 w-3.5" /> Add review</button>}
      </div>
    </div>
  );
}
