"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { upload } from "@vercel/blob/client";
import { toast } from "sonner";
import { CalendarDays, Check, ChevronLeft, ChevronRight, Copy, ExternalLink, ImagePlus, Link2, Loader2, Mail, Plus, Send, Trash2, X } from "lucide-react";
import { EASE, PageHeader, buttonStyles } from "@/components/dashboard/ui";
import { SOCIAL_ICON_MAP } from "@/components/k-cards/social-networks";
import { PLATFORMS, PLATFORM_IDS, composeUrl, postText, type PlannedPost, type PlatformId } from "@/lib/posts";
import { cn } from "@/lib/utils";

type Props = { initial: PlannedPost[]; uploadsEnabled: boolean; digestEmail: string | null };
type Draft = { id?: string; caption: string; platforms: PlatformId[]; date: string; time: string; link: string; mediaUrl: string; status: "planned" | "posted" };

const field = "mt-1.5 block w-full rounded-[10px] border border-[#E3E5E7] bg-white px-3 text-[15px] text-[#151619] outline-none transition-colors placeholder:text-[#A2A6AC] focus:border-[#80858C]";
const label = "block text-[13px] font-medium text-[#3C4045]";
const DAY = 864e5;

const noop = () => () => {};
const useMounted = () => useSyncExternalStore(noop, () => true, () => false);

const pad = (n: number) => String(n).padStart(2, "0");
const ymd = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const hm = (d: Date) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
function startOfWeek(d: Date) {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
  return x;
}
const fmtTime = (d: Date) => d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

function PlatformIcon({ id, className }: { id: PlatformId; className?: string }) {
  const Icon = SOCIAL_ICON_MAP[PLATFORMS[id].icon];
  return Icon ? <Icon className={className} aria-hidden /> : null;
}

function emptyDraft(day: Date): Draft {
  return { caption: "", platforms: ["instagram"], date: ymd(day), time: "10:00", link: "", mediaUrl: "", status: "planned" };
}

export function PlannerClient({ initial, uploadsEnabled, digestEmail }: Props) {
  const mounted = useMounted();
  const [posts, setPosts] = useState<PlannedPost[]>(initial);
  const [week, setWeek] = useState(() => startOfWeek(new Date()));
  const [draft, setDraft] = useState<Draft | null>(null);
  const [busy, setBusy] = useState<"save" | "delete" | "upload" | null>(null);

  const days = useMemo(() => Array.from({ length: 7 }, (_, i) => new Date(week.getFullYear(), week.getMonth(), week.getDate() + i)), [week]);
  const byDay = useMemo(() => {
    const m = new Map<string, PlannedPost[]>();
    for (const p of [...posts].sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt))) {
      const k = ymd(new Date(p.scheduledAt));
      m.set(k, [...(m.get(k) ?? []), p]);
    }
    return m;
  }, [posts]);
  const weekCount = days.reduce((n, d) => n + (byDay.get(ymd(d))?.length ?? 0), 0);
  const today = mounted ? ymd(new Date()) : "";
  const range = `${days[0].toLocaleDateString("en-GB", { day: "numeric", month: "short" })} – ${days[6].toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}`;

  function open(p: PlannedPost) {
    const d = new Date(p.scheduledAt);
    setDraft({ id: p.id, caption: p.caption, platforms: p.platforms, date: ymd(d), time: hm(d), link: p.link, mediaUrl: p.mediaUrl, status: p.status });
  }

  async function save() {
    if (!draft) return;
    const when = new Date(`${draft.date}T${draft.time || "10:00"}`);
    if (Number.isNaN(when.getTime())) return toast.error("Pick a date and time.");
    setBusy("save");
    const body = { caption: draft.caption, platforms: draft.platforms, scheduledAt: when.toISOString(), link: draft.link.trim(), mediaUrl: draft.mediaUrl.trim(), status: draft.status };
    try {
      const res = await fetch(draft.id ? `/api/posts/${draft.id}` : "/api/posts", { method: draft.id ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Couldn't save the post.");
      const saved: PlannedPost = { id: draft.id ?? data.id, caption: body.caption.trim(), platforms: body.platforms, scheduledAt: body.scheduledAt, link: body.link, mediaUrl: body.mediaUrl, status: body.status };
      setPosts((ps) => [...ps.filter((p) => p.id !== saved.id), saved]);
      setWeek(startOfWeek(when));
      setDraft(null);
      toast.success(draft.id ? "Post updated" : "Post planned");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Couldn't save the post.");
    } finally {
      setBusy(null);
    }
  }

  async function remove() {
    if (!draft?.id) return;
    setBusy("delete");
    const res = await fetch(`/api/posts/${draft.id}`, { method: "DELETE" });
    setBusy(null);
    if (!res.ok) return toast.error("Couldn't delete the post.");
    setPosts((ps) => ps.filter((p) => p.id !== draft.id));
    setDraft(null);
  }

  async function markPosted(p: PlannedPost, status: "planned" | "posted") {
    setPosts((ps) => ps.map((x) => (x.id === p.id ? { ...x, status } : x)));
    setDraft((d) => (d && d.id === p.id ? { ...d, status } : d));
    const res = await fetch(`/api/posts/${p.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
    if (!res.ok) toast.error("Couldn't update the post.");
  }

  async function onFile(file?: File) {
    if (!file || !draft) return;
    setBusy("upload");
    try {
      const blob = await upload(`posts/${file.name}`, file, { access: "public", handleUploadUrl: "/api/store/upload", multipart: file.size > 20e6 });
      setDraft((d) => (d ? { ...d, mediaUrl: blob.url } : d));
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setBusy(null);
    }
  }

  const shortest = draft?.platforms.length ? Math.min(...draft.platforms.map((p) => PLATFORMS[p].limit)) : 5000;
  const textLen = draft ? postText(draft.caption, draft.link.trim() || null).length : 0;
  const editing = draft?.id ? posts.find((p) => p.id === draft.id) : undefined;

  return (
    <div>
      <PageHeader
        eyebrow="Create"
        icon={CalendarDays}
        title="Plan your posts."
        description={
          <>
            Write posts ahead and see your week at a glance. On the day, open each one straight in X, Threads, Bluesky or LinkedIn with the text filled in, or copy it for Instagram and TikTok.
            {digestEmail && (
              <span className="mt-1.5 flex items-center gap-1.5 text-[13.5px] text-[#80858C]">
                <Mail size={14} /> Each morning we email {digestEmail} the day&apos;s posts.
              </span>
            )}
          </>
        }
        actions={
          <button type="button" onClick={() => setDraft(emptyDraft(new Date(Math.max(week.getTime(), startOfWeek(new Date()).getTime()))))} className={buttonStyles.primary}>
            <Plus size={16} /> New post
          </button>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="flex items-center rounded-[10px] border border-[#E3E5E7] bg-white">
          <button type="button" aria-label="Previous week" onClick={() => setWeek((w) => startOfWeek(new Date(w.getTime() - 7 * DAY + 12 * 3600e3)))} className={cn(buttonStyles.icon, "size-10 rounded-r-none")}>
            <ChevronLeft size={18} />
          </button>
          <button type="button" onClick={() => setWeek(startOfWeek(new Date()))} className="h-10 border-x border-[#E3E5E7] px-3.5 text-[14px] font-medium text-[#151619] hover:bg-[#F7F8F9]">
            Today
          </button>
          <button type="button" aria-label="Next week" onClick={() => setWeek((w) => startOfWeek(new Date(w.getTime() + 7 * DAY + 12 * 3600e3)))} className={cn(buttonStyles.icon, "size-10 rounded-l-none")}>
            <ChevronRight size={18} />
          </button>
        </div>
        <p className="text-[15px] font-medium tracking-[-0.01em] text-[#151619]" suppressHydrationWarning>
          {mounted ? range : ""}
        </p>
        <p className="ml-auto text-[13px] text-[#80858C]">
          {weekCount} {weekCount === 1 ? "post" : "posts"} this week
        </p>
      </div>

      {!mounted ? (
        <div className="h-[420px] rounded-[16px] border border-[#E3E5E7] bg-white" />
      ) : (
        <motion.div key={week.getTime()} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease: EASE }} className="grid overflow-hidden rounded-[16px] border border-[#E3E5E7] bg-white lg:grid-cols-7">
          {days.map((d, i) => {
            const k = ymd(d);
            const list = byDay.get(k) ?? [];
            const isToday = k === today;
            const past = k < today;
            return (
              <section key={k} className={cn("group/day flex min-h-[60px] flex-col border-[#EDEEF0] lg:min-h-[440px]", i > 0 && "border-t lg:border-l lg:border-t-0", past && "bg-[#FAFAFA]")}>
                <header className="flex items-center justify-between px-3 pb-2 pt-3">
                  <span className="flex items-baseline gap-1.5">
                    <span className="text-[12px] font-medium uppercase tracking-[0.08em] text-[#80858C]">{d.toLocaleDateString("en-GB", { weekday: "short" })}</span>
                    <span className={cn("grid size-7 place-items-center rounded-full text-[14px] font-semibold tabular-nums", isToday ? "bg-[#151619] text-white" : "text-[#151619]")}>{d.getDate()}</span>
                  </span>
                  <button type="button" aria-label={`Plan a post on ${d.toDateString()}`} onClick={() => setDraft(emptyDraft(d))} className="grid size-7 place-items-center rounded-[8px] text-[#A2A6AC] opacity-100 transition-[opacity,colors] hover:bg-[#F3F4F5] hover:text-[#151619] lg:opacity-0 lg:group-hover/day:opacity-100 lg:focus:opacity-100">
                    <Plus size={16} />
                  </button>
                </header>
                <ul className="grid gap-1.5 px-2 pb-3">
                  {list.map((p) => (
                    <li key={p.id}>
                      <button type="button" onClick={() => open(p)} className={cn("w-full rounded-[11px] border p-2.5 text-left transition-colors", p.status === "posted" ? "border-[#E3E5E7] bg-[#F7F8F9] opacity-70" : "border-[#E3E5E7] bg-white hover:border-[#CDD1D7]")}>
                        <span className="flex items-center gap-1.5 text-[12px] font-medium text-[#5A5E65]">
                          {p.status === "posted" ? <Check size={13} className="text-[#21A35A]" /> : null}
                          {fmtTime(new Date(p.scheduledAt))}
                          <span className="ml-auto flex gap-1 text-[#3C4045]">
                            {p.platforms.slice(0, 4).map((id) => (
                              <PlatformIcon key={id} id={id} className="size-3.5" />
                            ))}
                            {p.platforms.length > 4 && <span className="text-[11px]">+{p.platforms.length - 4}</span>}
                          </span>
                        </span>
                        {p.mediaUrl && /\.(png|jpe?g|webp|gif)(\?|$)/i.test(p.mediaUrl) && <img src={p.mediaUrl} alt="" className="mt-2 aspect-[4/3] w-full rounded-[7px] object-cover" />}
                        <span className="mt-1.5 line-clamp-3 text-[13.5px] leading-snug text-[#151619]">{p.caption}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </motion.div>
      )}

      <AnimatePresence>
        {draft && (
          <>
            <motion.div key="scrim" className="fixed inset-0 z-40 bg-[#151619]/25" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => busy === null && setDraft(null)} />
            <motion.aside
              key="sheet"
              role="dialog"
              aria-modal="true"
              aria-label={draft.id ? "Edit post" : "New post"}
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.36, ease: EASE }}
              onKeyDown={(e) => e.key === "Escape" && busy === null && setDraft(null)}
              className="fixed inset-y-0 right-0 z-50 flex w-full max-w-[520px] flex-col border-l border-[#E3E5E7] bg-white"
            >
              <header className="flex items-center justify-between border-b border-[#EDEEF0] px-5 py-4">
                <h2 className="text-[17px] font-medium tracking-[-0.02em]">{draft.id ? "Edit post" : "New post"}</h2>
                <button type="button" aria-label="Close" onClick={() => setDraft(null)} className={buttonStyles.icon}>
                  <X size={18} />
                </button>
              </header>

              <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-5 py-5">
                <div>
                  <span className={label}>Where</span>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {PLATFORM_IDS.map((id) => {
                      const on = draft.platforms.includes(id);
                      return (
                        <button
                          key={id}
                          type="button"
                          aria-pressed={on}
                          onClick={() => setDraft({ ...draft, platforms: on ? draft.platforms.filter((x) => x !== id) : [...draft.platforms, id] })}
                          className={cn("inline-flex h-9 items-center gap-1.5 rounded-full border px-3 text-[13.5px] font-medium transition-colors", on ? "border-[#151619] bg-[#F3F4F5] text-[#151619]" : "border-[#E3E5E7] text-[#696C72] hover:border-[#CDD1D7]")}
                        >
                          <PlatformIcon id={id} className="size-3.5" /> {PLATFORMS[id].label}
                          {on && <Check size={13} strokeWidth={2.6} />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <label className={label}>
                  <span className="flex justify-between">
                    Caption
                    <span className={cn("font-normal tabular-nums", textLen > shortest ? "text-[#9B3E35]" : "text-[#A2A6AC]")}>
                      {textLen.toLocaleString()}/{shortest.toLocaleString()}
                    </span>
                  </span>
                  <textarea autoFocus className={cn(field, "min-h-[180px] resize-y py-3 leading-relaxed")} maxLength={5000} value={draft.caption} placeholder="What do you want to say?" onChange={(e) => setDraft({ ...draft, caption: e.target.value })} />
                </label>
                {textLen > shortest && (
                  <p className="-mt-3 text-[12.5px] text-[#9B3E35]">
                    Too long for {draft.platforms.filter((p) => PLATFORMS[p].limit < textLen).map((p) => PLATFORMS[p].label).join(", ")}. Shorten it or post a trimmed version there.
                  </p>
                )}

                <div className="grid grid-cols-2 gap-3">
                  <label className={label}>
                    Date
                    <input type="date" className={cn(field, "h-11")} value={draft.date} onChange={(e) => setDraft({ ...draft, date: e.target.value })} />
                  </label>
                  <label className={label}>
                    Time
                    <input type="time" className={cn(field, "h-11")} value={draft.time} onChange={(e) => setDraft({ ...draft, time: e.target.value })} />
                  </label>
                </div>

                <label className={label}>
                  <span className="flex items-center gap-1.5">
                    <Link2 size={14} className="text-[#80858C]" /> Link <span className="font-normal text-[#A2A6AC]">optional, added at the end</span>
                  </span>
                  <input className={cn(field, "h-11")} value={draft.link} placeholder="https://kompi.app/you" onChange={(e) => setDraft({ ...draft, link: e.target.value })} />
                </label>

                <div>
                  <span className={label}>Image or video</span>
                  {draft.mediaUrl ? (
                    <div className="mt-2 flex items-center gap-3 rounded-[12px] border border-[#E3E5E7] p-2">
                      {/\.(png|jpe?g|webp|gif)(\?|$)/i.test(draft.mediaUrl) ? <img src={draft.mediaUrl} alt="" className="size-16 rounded-[8px] object-cover" /> : <span className="grid size-16 place-items-center rounded-[8px] bg-[#F3F4F5] text-[12px] text-[#80858C]">Video</span>}
                      <a href={draft.mediaUrl} target="_blank" rel="noreferrer" className="min-w-0 flex-1 truncate text-[13px] text-[#5A5E65] underline decoration-[#C9CCD1] underline-offset-2">
                        Open file
                      </a>
                      <button type="button" aria-label="Remove file" onClick={() => setDraft({ ...draft, mediaUrl: "" })} className={buttonStyles.icon}>
                        <X size={16} />
                      </button>
                    </div>
                  ) : uploadsEnabled ? (
                    <label className="mt-2 flex cursor-pointer items-center justify-center gap-2 rounded-[12px] border border-dashed border-[#CDD1D7] px-4 py-5 text-[14px] text-[#696C72] transition-colors hover:border-[#151619] hover:text-[#151619]">
                      {busy === "upload" ? <Loader2 size={18} className="animate-spin" /> : <ImagePlus size={18} />} {busy === "upload" ? "Uploading…" : "Add an image or video"}
                      <input type="file" accept="image/*,video/mp4,video/quicktime" hidden onChange={(e) => onFile(e.target.files?.[0])} />
                    </label>
                  ) : (
                    <input className={cn(field, "h-11")} value={draft.mediaUrl} placeholder="https://… image address" onChange={(e) => setDraft({ ...draft, mediaUrl: e.target.value })} />
                  )}
                </div>

                {editing && (
                  <div className="rounded-[14px] border border-[#E3E5E7] p-4">
                    <p className="text-[14px] font-medium text-[#151619]">Post it</p>
                    <p className="mt-0.5 text-[12.5px] text-[#80858C]">Opens each app with your post filled in. For the others, copy the text and paste it in the app.</p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {editing.platforms.map((id) => {
                        const href = composeUrl(id, editing.caption, editing.link || null);
                        return href ? (
                          <a key={id} href={href} target="_blank" rel="noreferrer" className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#E3E5E7] px-3 text-[13.5px] font-medium text-[#151619] transition-colors hover:border-[#151619]">
                            <PlatformIcon id={id} className="size-3.5" /> {PLATFORMS[id].label} <ExternalLink size={12} className="text-[#A2A6AC]" />
                          </a>
                        ) : null;
                      })}
                      <button
                        type="button"
                        onClick={() => navigator.clipboard.writeText(postText(editing.caption, editing.link || null)).then(() => toast.success("Copied"), () => toast.error("Couldn't copy"))}
                        className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#E3E5E7] px-3 text-[13.5px] font-medium text-[#151619] transition-colors hover:border-[#151619]"
                      >
                        <Copy size={13} /> Copy text
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => markPosted(editing, editing.status === "posted" ? "planned" : "posted")}
                      className={cn("mt-3 inline-flex h-9 items-center gap-1.5 rounded-[9px] px-2.5 text-[13.5px] font-medium transition-colors", editing.status === "posted" ? "text-[#1E7A45] hover:bg-[#F1FAF4]" : "text-[#5A5E65] hover:bg-[#F3F4F5] hover:text-[#151619]")}
                    >
                      <Check size={15} /> {editing.status === "posted" ? "Posted. Undo" : "Mark as posted"}
                    </button>
                  </div>
                )}
              </div>

              <footer className="flex items-center gap-2 border-t border-[#EDEEF0] px-5 py-4">
                {draft.id && (
                  <button type="button" disabled={busy !== null} onClick={remove} className={cn(buttonStyles.ghost, "hover:text-[#9B3E35]")}>
                    {busy === "delete" ? <Loader2 size={15} className="animate-spin" /> : <Trash2 size={15} />} Delete
                  </button>
                )}
                <button type="button" onClick={() => setDraft(null)} className={cn(buttonStyles.secondary, "ml-auto")}>
                  Cancel
                </button>
                <button type="button" disabled={busy !== null || !draft.caption.trim() || !draft.platforms.length} onClick={save} className={buttonStyles.primary}>
                  {busy === "save" ? <Loader2 size={16} className="animate-spin" /> : <Send size={15} />} {draft.id ? "Save" : "Plan post"}
                </button>
              </footer>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
