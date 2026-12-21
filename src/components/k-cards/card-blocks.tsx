"use client";

import type React from "react";

import { useEffect, useState, type CSSProperties, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown, Lock, MapPin, Music2, Navigation, Quote, ShieldAlert, Ticket, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { DROP_LABELS, embedFor, mapDirectionsHref, mapEmbedSrc, type CardBlock } from "@/lib/card-blocks";
import "./card-blocks.css";

/** Spotlight effect classes for a link button. */
export function spotlightClass(b: CardBlock) {
  return b.spotlight === "pulse" ? "kb-pulse" : b.spotlight === "shake" ? "kb-shake" : b.spotlight === "highlight" ? "kb-highlight" : undefined;
}

export function BlockHeader({ block, color, fullSize }: { block: CardBlock; color: string; fullSize: boolean }) {
  return (
    <h3 className={cn("px-2 text-center font-semibold tracking-[-0.01em]", fullSize ? "pt-3 text-[17px]" : "pt-1.5 text-[11px]")} style={{ color }}>
      {block.title || "Header"}
    </h3>
  );
}

export function BlockEmbed({ block, fullSize, interactive, color }: { block: CardBlock; fullSize: boolean; interactive: boolean; color: string }) {
  const info = embedFor(block.url);
  if (!info) {
    return interactive ? null : (
      <div className="flex items-center justify-center gap-2 rounded-[14px] border border-dashed border-current/30 px-3 py-4 text-center text-[11px] opacity-70" style={{ color }}>
        <Music2 className="h-3.5 w-3.5" /> Paste a YouTube, Spotify, SoundCloud, Vimeo, Apple Music or TikTok link
      </div>
    );
  }
  const style: CSSProperties = info.aspect ? { aspectRatio: info.aspect } : { height: fullSize ? info.height : Math.round((info.height ?? 152) * 0.55) };
  return (
    <div className={cn("overflow-hidden", fullSize ? "rounded-[16px]" : "rounded-[10px]", info.provider === "tiktok" && "mx-auto max-w-[325px]")}>
      {block.title && fullSize && <p className="mb-2 text-center text-[14px] font-medium" style={{ color }}>{block.title}</p>}
      <iframe
        src={info.src}
        title={block.title || info.label}
        loading="lazy"
        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
        className={cn("block w-full border-0", !interactive && "pointer-events-none")}
        style={style}
      />
    </div>
  );
}

export function BlockMap({ block, fullSize, interactive, button }: { block: CardBlock; fullSize: boolean; interactive: boolean; button: { className?: string; style: CSSProperties } }) {
  const address = block.address?.trim();
  if (!address) {
    return interactive ? null : (
      <div className={cn("flex items-center justify-center gap-2 px-4", fullSize ? "min-h-[58px] text-[15px]" : "py-2.5 text-[11px]", button.className)} style={button.style}>
        <MapPin className="h-3.5 w-3.5" /> Add an address
      </div>
    );
  }
  return (
    <div className={cn("overflow-hidden", fullSize ? "rounded-[18px]" : "rounded-[12px]")} style={{ background: button.style.background ?? button.style.backgroundColor }}>
      <iframe
        src={mapEmbedSrc(address)}
        title={block.title || `Map of ${address}`}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        className={cn("block w-full border-0", !interactive && "pointer-events-none")}
        style={{ height: fullSize ? 220 : 110 }}
      />
      <a
        href={interactive ? mapDirectionsHref(address) : undefined}
        target="_blank"
        rel="noreferrer"
        className={cn("flex items-center justify-center gap-2 font-medium", fullSize ? "py-3.5 text-[15px]" : "py-2 text-[10px]")}
        style={{ color: button.style.color }}
      >
        <Navigation className={fullSize ? "h-4 w-4" : "h-3 w-3"} /> {block.title || "Get directions"}
      </a>
    </div>
  );
}

export function BlockFaq({ block, fullSize, button }: { block: CardBlock; fullSize: boolean; button: { className?: string; style: CSSProperties } }) {
  const items = (block.faqs ?? []).filter((f) => f.q.trim());
  return (
    <div className={cn("space-y-2", !fullSize && "space-y-1.5")}>
      {block.title && <p className={cn("text-center font-semibold", fullSize ? "text-[15px]" : "text-[11px]")} style={{ color: button.style.color }}>{block.title}</p>}
      {(items.length ? items : [{ q: "Add your first question", a: "" }]).map((f, i) => (
        <details key={i} className={cn("kb-faq group overflow-hidden", button.className)} style={{ ...button.style, borderRadius: Math.min(Number(String(button.style.borderRadius ?? 16).replace("px", "")) || 16, 22) }}>
          <summary className={cn("flex cursor-pointer list-none items-center justify-between gap-3 font-medium", fullSize ? "px-5 py-4 text-[15px]" : "px-3 py-2.5 text-[11px]")}>
            <span className="text-left">{f.q}</span>
            <ChevronDown className={cn("shrink-0 transition-transform group-open:rotate-180", fullSize ? "h-4 w-4" : "h-3 w-3")} />
          </summary>
          {f.a && <p className={cn("whitespace-pre-line text-left opacity-80", fullSize ? "px-5 pb-4 text-[14px] leading-relaxed" : "px-3 pb-2.5 text-[10px]")}>{f.a}</p>}
        </details>
      ))}
    </div>
  );
}

/** Square image at the start of a link button. */
export function BlockThumb({ src, fullSize }: { src: string; fullSize: boolean }) {
  return <img src={src} alt="" className={cn("absolute left-2 top-1/2 -translate-y-1/2 object-cover", fullSize ? "size-[42px] rounded-[10px]" : "size-6 rounded-[6px]")} />;
}

/**
 * Visitor prompt for a locked link. Age checks confirm and open the link; code
 * locks ask the server, which returns the address only for the right code.
 */
export function LockPrompt({ block, slug, onClose, onOpened }: { block: CardBlock; slug?: string; onClose: () => void; onOpened: (url: string) => void }) {
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [url, setUrl] = useState<string | null>(block.lock?.kind === "age" ? block.url : null);
  const age = block.lock?.kind === "age";

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!slug) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/k-cards/unlock", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ slug, blockId: block.id, code }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.url) throw new Error(data.error || "That code isn't right.");
      setUrl(data.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "That code isn't right.");
    } finally {
      setBusy(false);
    }
  }

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-end justify-center p-4 sm:items-center" role="dialog" aria-modal="true" aria-label={block.title || "Locked link"}>
      <button type="button" aria-label="Close" className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative w-full max-w-[380px] rounded-[24px] border border-black/10 bg-white p-6 text-[#151619]">
        <button type="button" onClick={onClose} aria-label="Close" className="absolute right-4 top-4 grid size-8 place-items-center rounded-full text-[#80858C] hover:bg-[#F3F4F5]"><X className="h-4 w-4" /></button>
        <span className="grid size-11 place-items-center rounded-full bg-[#F3F4F5]">{age ? <ShieldAlert className="h-5 w-5" /> : <Lock className="h-5 w-5" />}</span>
        <h2 className="mt-4 text-[20px] font-semibold tracking-[-0.02em]">{age ? "Are you 18 or older?" : "This link is locked"}</h2>
        <p className="mt-1.5 text-[14px] leading-relaxed text-[#5A5E65]">
          {age ? `${block.title || "This link"} may contain content for adults only.` : `Enter the code to open ${block.title || "this link"}.`}
        </p>
        {url ? (
          <a href={url} target="_blank" rel="noreferrer" onClick={() => { onOpened(url); onClose(); }} className="mt-5 flex h-12 w-full items-center justify-center rounded-[12px] bg-[#151619] text-[15px] font-medium text-white">
            {age ? "Yes, open the link" : "Open link"}
          </a>
        ) : (
          <form onSubmit={submit} className="mt-5 space-y-3">
            <input autoFocus value={code} onChange={(e) => setCode(e.target.value)} maxLength={64} aria-label="Code" placeholder="Code" className="h-12 w-full rounded-[12px] border border-[#DCDEE2] bg-[#F7F8F9] px-4 text-[16px] outline-none focus:border-[#151619] focus:bg-white" />
            {error && <p role="alert" className="text-[13px] text-[#9B3E35]">{error}</p>}
            <button disabled={busy || !code.trim()} className="flex h-12 w-full items-center justify-center rounded-[12px] bg-[#151619] text-[15px] font-medium text-white disabled:opacity-40">{busy ? "Checking…" : "Unlock"}</button>
          </form>
        )}
        {age && <button type="button" onClick={onClose} className="mt-2 h-11 w-full rounded-[12px] text-[14px] font-medium text-[#5A5E65] hover:bg-[#F3F4F5]">No, go back</button>}
      </div>
    </div>,
    document.body,
  );
}

/** Email (and optional phone) sign-up on the Card. Sends to the owner's contacts list. */
export function BlockSignup({ block, slug, fullSize, interactive, button, color, accent, ownerName, header, buttonText, doneText }: { block: CardBlock; slug?: string; fullSize: boolean; interactive: boolean; button: { className?: string; style: CSSProperties }; color: string; accent: string; ownerName: string; header?: React.ReactNode; buttonText?: string; doneText?: string }) {
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  const [error, setError] = useState("");
  const withPhone = Boolean(block.signup?.phone);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!interactive || !slug) return;
    setState("busy");
    setError("");
    try {
      const res = await fetch("/api/k-cards/subscribe", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ slug, blockId: block.id, email, phone: withPhone ? phone : undefined }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Couldn't sign you up. Please try again.");
      setState("done");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't sign you up. Please try again.");
      setState("error");
    }
  }

  const field = cn("w-full rounded-[12px] border border-black/10 bg-white/95 text-[#151619] outline-none placeholder:text-[#8A9099] focus:border-black/40", fullSize ? "h-12 px-4 text-[15px]" : "h-8 px-3 text-[11px]");
  return (
    <div className={cn("rounded-[18px] p-4", !fullSize && "rounded-[12px] p-2.5", button.className)} style={button.style}>
      <p className={cn("text-center font-semibold", fullSize ? "mb-3 text-[16px]" : "mb-2 text-[11px]")}>{block.title || "Join my list"}</p>
      {header}
      {state === "done" ? (
        <p className={cn("flex items-center justify-center gap-2 py-2 text-center", fullSize ? "text-[15px]" : "text-[11px]")}><Check className="h-4 w-4" /> {doneText ?? "You\u2019re on the list."}</p>
      ) : (
        <form onSubmit={submit} className={fullSize ? "space-y-2" : "space-y-1.5"}>
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your email" aria-label="Your email" className={field} readOnly={!interactive} />
          {withPhone && <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone (optional)" aria-label="Phone" className={field} readOnly={!interactive} />}
          <button type={interactive ? "submit" : "button"} disabled={state === "busy"} className={cn("w-full rounded-[12px] font-medium transition-opacity hover:opacity-90 disabled:opacity-60", fullSize ? "h-12 text-[15px]" : "h-8 text-[11px]")} style={{ background: accent, color: String(button.style.background ?? button.style.backgroundColor ?? "#ffffff").startsWith("#") ? String(button.style.background ?? button.style.backgroundColor) : "#ffffff" }}>
            {state === "busy" ? "Joining…" : buttonText || block.signup?.button || "Sign up"}
          </button>
          {error && <p role="alert" className="text-center text-[12px]" style={{ color }}>{error}</p>}
          {fullSize && <p className="pt-1 text-center text-[11px] opacity-70">You&apos;ll get emails from {ownerName}. Unsubscribe any time.</p>}
        </form>
      )}
    </div>
  );
}

/** Upcoming dates with a ticket button each. Past dates drop off by themselves. */
export function BlockEvents({ block, fullSize, button, accent }: { block: CardBlock; fullSize: boolean; button: { className?: string; style: CSSProperties }; accent: string }) {
  const [now] = useState(() => Date.now());
  const events = (block.events ?? [])
    .filter((e) => e.title.trim() && e.date)
    .filter((e) => Date.parse(e.date) >= now - 864e5)
    .sort((a, b) => a.date.localeCompare(b.date));
  const list = events.length ? events : [{ date: new Date(now + 7 * 864e5).toISOString().slice(0, 10), title: "Add your first date", venue: "" }];
  const bg = String(button.style.background ?? button.style.backgroundColor ?? "#ffffff");
  return (
    <div className={cn("overflow-hidden", fullSize ? "rounded-[18px]" : "rounded-[12px]", button.className)} style={button.style}>
      {block.title && <p className={cn("border-b border-current/10 text-center font-semibold", fullSize ? "px-4 py-3 text-[15px]" : "px-2 py-1.5 text-[11px]")}>{block.title}</p>}
      <ul>
        {list.slice(0, fullSize ? 30 : 3).map((e, i) => {
          const d = new Date(`${e.date.slice(0, 10)}T12:00:00Z`);
          return (
            <li key={i} className={cn("flex items-center gap-3 text-left", fullSize ? "px-4 py-3" : "px-2.5 py-1.5", i > 0 && "border-t border-current/10")}>
              <span className={cn("grid shrink-0 place-items-center rounded-[10px] text-center leading-none", fullSize ? "size-12" : "size-7")} style={{ background: accent, color: bg.startsWith("#") ? bg : "#fff" }}>
                <span>
                  <span className={cn("block font-semibold uppercase", fullSize ? "text-[10px]" : "text-[6px]")}>{d.toLocaleDateString("en-GB", { month: "short", timeZone: "UTC" })}</span>
                  <span className={cn("block font-semibold", fullSize ? "text-[18px]" : "text-[10px]")}>{d.getUTCDate()}</span>
                </span>
              </span>
              <span className="min-w-0 flex-1">
                <span className={cn("block truncate font-medium", fullSize ? "text-[15px]" : "text-[10px]")}>{e.title}</span>
                {e.venue && <span className={cn("block truncate opacity-70", fullSize ? "text-[13px]" : "text-[8px]")}>{e.venue}</span>}
              </span>
              {"url" in e && e.url && (
                <a href={e.url} target="_blank" rel="noreferrer" className={cn("inline-flex shrink-0 items-center gap-1.5 rounded-full font-medium", fullSize ? "h-9 px-3.5 text-[13px]" : "h-5 px-2 text-[8px]")} style={{ background: accent, color: bg.startsWith("#") ? bg : "#fff" }}>
                  <Ticket className={fullSize ? "h-3.5 w-3.5" : "h-2.5 w-2.5"} /> Tickets
                </a>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function useCountdown(at?: string | null) {
  const target = at ? Date.parse(at) : NaN;
  // Starts after mount, so the server and browser render the same first frame.
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    if (Number.isNaN(target)) return;
    const tick = () => setNow(Date.now());
    const first = window.setTimeout(tick, 0);
    const t = window.setInterval(tick, 1000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(t);
    };
  }, [target]);
  if (Number.isNaN(target)) return null;
  if (now === null) return { pending: true as const, done: false, d: 0, h: 0, m: 0, s: 0 };
  const left = Math.max(0, target - now);
  return { pending: false as const, done: left === 0, d: Math.floor(left / 864e5), h: Math.floor(left / 36e5) % 24, m: Math.floor(left / 6e4) % 60, s: Math.floor(left / 1000) % 60 };
}

/** RSVP, giveaway, pre-save or early access: a countdown and an entry form that feeds Contacts. */
export function BlockDrop(props: { block: CardBlock; slug?: string; fullSize: boolean; interactive: boolean; button: { className?: string; style: CSSProperties }; color: string; accent: string; ownerName: string }) {
  const { block, fullSize } = props;
  const type = block.drop?.type ?? "rsvp";
  const cd = useCountdown(block.drop?.at);
  const unit = (n: number, l: string) => (
    <span className={cn("rounded-[10px] bg-current/10 text-center", fullSize ? "min-w-[56px] px-2 py-1.5" : "min-w-[30px] px-1 py-0.5")}>
      <span className={cn("block font-semibold tabular-nums", fullSize ? "text-[20px]" : "text-[11px]")}>{cd?.pending ? "--" : String(n).padStart(2, "0")}</span>
      <span className={cn("block opacity-70", fullSize ? "text-[10px]" : "text-[6px]")}>{l}</span>
    </span>
  );
  const header = (
    <div className={cn("flex flex-col items-center", fullSize ? "mb-3 gap-2" : "mb-1.5 gap-1")}>
      <span className={cn("rounded-full border border-current/25 font-medium uppercase tracking-[0.08em]", fullSize ? "px-2.5 py-0.5 text-[10px]" : "px-1.5 text-[6px]")}>{DROP_LABELS[type].name}</span>
      {cd && !cd.done && <div className="flex gap-1.5">{unit(cd.d, "days")}{unit(cd.h, "hrs")}{unit(cd.m, "min")}{unit(cd.s, "sec")}</div>}
      {cd?.done && <span className={cn("font-semibold", fullSize ? "text-[14px]" : "text-[9px]")}>{type === "presave" ? "Out now" : "Live now"}</span>}
    </div>
  );
  return (
    <BlockSignup
      {...props}
      header={header}
      buttonText={block.drop?.button || DROP_LABELS[type].button}
      doneText={type === "giveaway" ? "You\u2019re in. Good luck!" : type === "presave" ? "We\u2019ll tell you when it\u2019s out." : "You\u2019re in."}
    />
  );
}

/** Key numbers and short reviews. */
export function BlockProof({ block, fullSize, button }: { block: CardBlock; fullSize: boolean; button: { className?: string; style: CSSProperties } }) {
  const stats = (block.stats ?? []).filter((s) => s.value.trim());
  const reviews = (block.reviews ?? []).filter((r) => r.quote.trim());
  const empty = !stats.length && !reviews.length;
  return (
    <div className={fullSize ? "space-y-2.5" : "space-y-1.5"}>
      {block.title && <p className={cn("text-center font-semibold", fullSize ? "text-[15px]" : "text-[11px]")} style={{ color: button.style.color }}>{block.title}</p>}
      {(stats.length > 0 || empty) && (
        <div className={cn("grid gap-2", (stats.length || 3) >= 3 ? "grid-cols-3" : "grid-cols-2")}>
          {(stats.length ? stats : [{ value: "10k", label: "Followers" }, { value: "4.9", label: "Rating" }, { value: "300+", label: "Clients" }]).map((st, i) => (
            <div key={i} className={cn("text-center", fullSize ? "rounded-[16px] px-2 py-3.5" : "rounded-[10px] px-1 py-1.5", empty && "opacity-50", button.className)} style={button.style}>
              <span className={cn("block font-semibold tracking-[-0.02em]", fullSize ? "text-[22px]" : "text-[12px]")}>{st.value}</span>
              <span className={cn("block opacity-70", fullSize ? "text-[12px]" : "text-[7px]")}>{st.label}</span>
            </div>
          ))}
        </div>
      )}
      {reviews.slice(0, fullSize ? 10 : 2).map((r, i) => (
        <figure key={i} className={cn("text-left", fullSize ? "rounded-[16px] p-4" : "rounded-[10px] p-2", button.className)} style={button.style}>
          <Quote className={cn("opacity-50", fullSize ? "mb-1.5 h-4 w-4" : "mb-0.5 h-2.5 w-2.5")} />
          <blockquote className={cn("leading-snug", fullSize ? "text-[14px]" : "text-[9px]")}>{r.quote}</blockquote>
          {r.name && <figcaption className={cn("mt-1.5 font-medium opacity-70", fullSize ? "text-[12px]" : "text-[7px]")}>{r.name}</figcaption>}
        </figure>
      ))}
    </div>
  );
}
