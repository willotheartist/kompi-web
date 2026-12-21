"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Check,
  CircleAlert,
  ExternalLink,
  Eye,
  Gift,
  GraduationCap,
  Loader2,
  Lock,
  Plus,
  ShoppingBag,
  Trash2,
  Unlock,
  Video,
} from "lucide-react";
import { EASE, Panel, buttonStyles } from "@/components/dashboard/ui";
import { embedFor } from "@/lib/card-blocks";
import { formatMoney } from "@/lib/store";
import type { CourseOffer } from "@/lib/courses-server";
import { cn } from "@/lib/utils";

type Lesson = { key: string; id?: string; title: string; body: string; video: string; free: boolean };
type Props = {
  course: { id: string; title: string; description: string; lessons: { id: string; title: string; body: string; video: string; free: boolean }[] };
  offers: CourseOffer[];
  previewHref: string | null;
};

const field = "mt-1.5 block w-full rounded-[10px] border border-[#E3E5E7] bg-white px-3 text-[15px] font-normal text-[#151619] outline-none transition-colors placeholder:text-[#A2A6AC] focus:border-[#80858C]";
const label = "text-[13px] font-medium text-[#3C4045]";
let keySeq = 0;
const newKey = () => `l${++keySeq}`;

type SaveState = "saved" | "dirty" | "saving" | "error";

export function CourseEditor({ course, offers, previewHref }: Props) {
  const router = useRouter();
  const [title, setTitle] = useState(course.title);
  const [description, setDescription] = useState(course.description);
  const [lessons, setLessons] = useState<Lesson[]>(() => course.lessons.map((l) => ({ ...l, key: newKey() })));
  const [selected, setSelected] = useState<string | null>(() => lessons[0]?.key ?? null);
  const [state, setState] = useState<SaveState>("saved");
  const [error, setError] = useState<string | null>(null);
  const [selling, setSelling] = useState<"paid" | "free" | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const savedKey = useRef<string | null>(null);

  const lesson = lessons.find((l) => l.key === selected) ?? null;
  const lessonIndex = lessons.findIndex((l) => l.key === selected);
  const embed = lesson?.video ? embedFor(lesson.video) : null;
  const videoBad = Boolean(lesson?.video.trim()) && (!embed || !/^https:\/\//i.test(lesson!.video.trim()));

  const payload = useMemo(
    () => ({ title, description, lessons: lessons.map((l) => ({ id: l.id, title: l.title.trim() || "Untitled lesson", body: l.body, video: l.video.trim(), free: l.free })) }),
    [title, description, lessons],
  );
  // What's already on the server, minus lesson IDs.
  const contentKey = useMemo(() => JSON.stringify({ ...payload, lessons: payload.lessons.map((l) => ({ ...l, id: undefined })) }), [payload]);
  const [loadedKey] = useState(contentKey);

  const save = useCallback(
    async (body: typeof payload, keys: string[]) => {
      setState("saving");
      try {
        const res = await fetch(`/api/courses/${course.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || "Couldn't save.");
        // New lessons get their database IDs back, matched by the keys that were sent.
        const ids: string[] = data.lessonIds ?? [];
        const byKey = new Map(keys.map((k, i) => [k, ids[i]]));
        setLessons((ls) => ls.map((l) => (l.id || !byKey.get(l.key) ? l : { ...l, id: byKey.get(l.key) })));
        setError(null);
        setState((s) => (s === "saving" ? "saved" : s));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Couldn't save.");
        setState("error");
      }
    },
    [course.id],
  );

  // Autosave a moment after the last real change. New lesson IDs coming back
  // from a save don't count as a change, so they never trigger another save.
  useEffect(() => {
    if (contentKey === (savedKey.current ?? loadedKey)) return;
    if (!title.trim()) return;
    const keys = lessons.map((l) => l.key);
    const t = window.setTimeout(() => {
      savedKey.current = contentKey;
      void save(payload, keys);
    }, 900);
    return () => window.clearTimeout(t);
  }, [contentKey]);

  function markDirty() {
    setState("dirty");
  }
  function patch(key: string, p: Partial<Lesson>) {
    markDirty();
    setLessons((ls) => ls.map((l) => (l.key === key ? { ...l, ...p } : l)));
  }
  function addLesson() {
    const key = newKey();
    markDirty();
    setLessons((ls) => [...ls, { key, title: `Lesson ${ls.length + 1}`, body: "", video: "", free: false }]);
    setSelected(key);
  }
  function move(key: string, dir: -1 | 1) {
    markDirty();
    setLessons((ls) => {
      const i = ls.findIndex((l) => l.key === key);
      const j = i + dir;
      if (i < 0 || j < 0 || j >= ls.length) return ls;
      const next = [...ls];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  }
  function removeLesson(key: string) {
    markDirty();
    const i = lessons.findIndex((l) => l.key === key);
    const rest = lessons.filter((l) => l.key !== key);
    setLessons(rest);
    setSelected(rest[Math.min(i, rest.length - 1)]?.key ?? null);
  }

  async function sell(free: boolean) {
    setSelling(free ? "free" : "paid");
    try {
      const res = await fetch(`/api/courses/${course.id}/sell`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ free }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Couldn't create the product.");
      router.push(`/dashboard/earn/products/${data.id}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Couldn't create the product.");
      setSelling(null);
    }
  }

  async function deleteCourse() {
    const res = await fetch(`/api/courses/${course.id}`, { method: "DELETE" });
    if (!res.ok) {
      toast.error("Couldn't delete the course.");
      return;
    }
    toast.success("Course deleted");
    router.push("/dashboard/earn/courses");
  }

  const live = offers.some((o) => o.status === "PUBLISHED");
  const students = offers.reduce((n, o) => n + o.buyers, 0);
  const freeCount = lessons.filter((l) => l.free).length;

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link href="/dashboard/earn/courses" className={buttonStyles.ghost}>
          <ArrowLeft size={16} /> All courses
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <span className="flex h-9 items-center gap-1.5 px-2 text-[13px] text-[#80858C]" aria-live="polite">
            {state === "saving" ? (
              <>
                <Loader2 size={14} className="animate-spin" /> Saving…
              </>
            ) : state === "dirty" ? (
              "Unsaved changes"
            ) : state === "error" ? (
              <span className="flex items-center gap-1.5 text-[#9B3E35]">
                <CircleAlert size={14} /> {error}
              </span>
            ) : (
              <>
                <Check size={14} /> Saved
              </>
            )}
          </span>
          {previewHref && (
            <a href={previewHref} target="_blank" rel="noreferrer" className={buttonStyles.secondary}>
              <Eye size={16} /> Preview
            </a>
          )}
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(300px,380px)_1fr]">
        <div className="min-w-0 space-y-5">
          <Panel>
            <div className="flex items-center gap-3">
              <span className="grid size-11 shrink-0 place-items-center rounded-[12px] border border-[#E9EBEE] bg-[#F8F9FA] text-[#5A5E65]">
                <GraduationCap size={21} strokeWidth={1.7} />
              </span>
              <div className="min-w-0 text-[13px] text-[#80858C]">
                {lessons.length} {lessons.length === 1 ? "lesson" : "lessons"} · {freeCount} free · {students} {students === 1 ? "student" : "students"}
              </div>
            </div>
            <label className={cn(label, "mt-5 block")}>
              Course name
              <input className={cn(field, "h-11")} value={title} maxLength={100} onChange={(e) => (markDirty(), setTitle(e.target.value))} />
            </label>
            <label className={cn(label, "mt-4 block")}>
              What students will learn
              <textarea className={cn(field, "min-h-[92px] resize-y py-2.5")} value={description} maxLength={2000} placeholder="A sentence or two for the course page." onChange={(e) => (markDirty(), setDescription(e.target.value))} />
            </label>
          </Panel>

          <Panel
            title="Lessons"
            bodyClassName="p-2 sm:p-2"
            action={
              <button type="button" onClick={addLesson} className={buttonStyles.ghost} disabled={lessons.length >= 200}>
                <Plus size={16} /> Add
              </button>
            }
          >
            {lessons.length === 0 ? (
              <p className="px-4 py-8 text-center text-[14px] text-[#80858C]">No lessons yet.</p>
            ) : (
              <ol className="grid gap-0.5">
                <AnimatePresence initial={false}>
                  {lessons.map((l, i) => {
                    const on = l.key === selected;
                    return (
                      <motion.li key={l.key} layout="position" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.22, ease: EASE }}>
                        <div className={cn("group flex items-center gap-1 rounded-[11px] pr-1 transition-colors", on ? "bg-[#F3F4F5]" : "hover:bg-[#F7F7F8]")}>
                          <button type="button" onClick={() => setSelected(l.key)} className="flex min-w-0 flex-1 items-center gap-3 px-3 py-2.5 text-left">
                            <span className={cn("grid size-6 shrink-0 place-items-center rounded-full border text-[11.5px] font-semibold tabular-nums", on ? "border-[#151619] text-[#151619]" : "border-[#DCDEE2] text-[#80858C]")}>{i + 1}</span>
                            <span className={cn("min-w-0 flex-1 truncate text-[14.5px]", on ? "font-medium text-[#151619]" : "text-[#3C4045]")}>{l.title || "Untitled lesson"}</span>
                            {l.free ? <Unlock size={14} className="shrink-0 text-[#21A35A]" aria-label="Free preview" /> : <Lock size={14} className="shrink-0 text-[#C2C5CA]" aria-label="Locked" />}
                          </button>
                          <span className="flex opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
                            <button type="button" aria-label="Move up" disabled={i === 0} onClick={() => move(l.key, -1)} className={cn(buttonStyles.icon, "size-8")}>
                              <ArrowUp size={15} />
                            </button>
                            <button type="button" aria-label="Move down" disabled={i === lessons.length - 1} onClick={() => move(l.key, 1)} className={cn(buttonStyles.icon, "size-8")}>
                              <ArrowDown size={15} />
                            </button>
                          </span>
                        </div>
                      </motion.li>
                    );
                  })}
                </AnimatePresence>
              </ol>
            )}
          </Panel>

          <Panel title="Selling" icon={ShoppingBag}>
            {offers.length === 0 ? (
              <>
                <p className="text-[14px] leading-relaxed text-[#696C72]">Put the course on sale, or give it away for an email address. Either way it becomes a product you can add to your Card.</p>
                <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                  <button type="button" disabled={selling !== null} onClick={() => sell(false)} className={buttonStyles.primary}>
                    {selling === "paid" ? <Loader2 size={16} className="animate-spin" /> : <ShoppingBag size={16} />} Sell it
                  </button>
                  <button type="button" disabled={selling !== null} onClick={() => sell(true)} className={buttonStyles.secondary}>
                    {selling === "free" ? <Loader2 size={16} className="animate-spin" /> : <Gift size={16} />} Give it free
                  </button>
                </div>
              </>
            ) : (
              <ul className="grid gap-2">
                {offers.map((o) => (
                  <li key={o.id}>
                    <Link href={`/dashboard/earn/products/${o.id}`} className="group flex items-center gap-3 rounded-[12px] border border-[#E3E5E7] p-3 transition-colors hover:border-[#CDD1D7]">
                      <span className={cn("size-2 shrink-0 rounded-full", o.status === "PUBLISHED" ? "bg-[#21A35A]" : "bg-[#C2C5CA]")} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[14.5px] font-medium text-[#151619]">{o.title}</span>
                        <span className="block text-[12.5px] text-[#80858C]">
                          {o.free ? "Free" : formatMoney(o.priceCents, o.currency)} · {o.status === "PUBLISHED" ? "On sale" : "Draft"} · {o.buyers} {o.buyers === 1 ? "student" : "students"}
                        </span>
                      </span>
                      <ExternalLink size={15} className="shrink-0 text-[#A2A6AC] group-hover:text-[#151619]" />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            {offers.length > 0 && !live && <p className="mt-3 text-[13px] text-[#80858C]">Publish the product to open the course page.</p>}
            {!previewHref && <p className="mt-3 text-[13px] text-[#9B6A1E]">Publish a Card first: the course page lives at your Card&apos;s address.</p>}
          </Panel>

          <div className="px-1">
            {confirmDelete ? (
              <div className="flex flex-wrap items-center gap-2 text-[13.5px] text-[#3C4045]">
                Delete this course? Its products come off sale.
                <button type="button" onClick={deleteCourse} className="rounded-[9px] bg-[#9B3E35] px-3 py-1.5 text-[13px] font-medium text-white">
                  Delete
                </button>
                <button type="button" onClick={() => setConfirmDelete(false)} className={buttonStyles.ghost}>
                  Keep it
                </button>
              </div>
            ) : (
              <button type="button" onClick={() => setConfirmDelete(true)} className={cn(buttonStyles.ghost, "text-[#9B3E35] hover:text-[#9B3E35]")}>
                <Trash2 size={15} /> Delete course
              </button>
            )}
          </div>
        </div>

        <AnimatePresence mode="wait" initial={false}>
          {lesson ? (
            <motion.div key={lesson.key} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.22, ease: EASE }} className="min-w-0">
              <Panel
                title={`Lesson ${lessonIndex + 1}`}
                action={
                  <button type="button" onClick={() => removeLesson(lesson.key)} className={cn(buttonStyles.ghost, "hover:text-[#9B3E35]")}>
                    <Trash2 size={15} /> Remove
                  </button>
                }
              >
                <label className={cn(label, "block")}>
                  Title
                  <input className={cn(field, "h-12 text-[17px] font-medium")} value={lesson.title} maxLength={120} onChange={(e) => patch(lesson.key, { title: e.target.value })} />
                </label>

                <label className={cn(label, "mt-5 block")}>
                  <span className="flex items-center gap-1.5">
                    <Video size={14} className="text-[#80858C]" /> Video
                  </span>
                  <input className={cn(field, "h-11", videoBad && "border-[#E3B5AF]")} value={lesson.video} placeholder="YouTube, Vimeo, Spotify, SoundCloud or TikTok link" onChange={(e) => patch(lesson.key, { video: e.target.value })} />
                </label>
                {videoBad && <p className="mt-1.5 text-[12.5px] text-[#9B3E35]">Use a full https:// link from YouTube, Vimeo, Spotify, SoundCloud, Apple Music or TikTok. Unlisted YouTube and private Vimeo links work.</p>}
                {embed && !videoBad && (
                  <div className={cn("mt-3 overflow-hidden rounded-[14px] border border-[#EDEEF0] bg-[#F7F7F8]", embed.provider === "tiktok" && "max-w-[325px]")}>
                    <iframe src={embed.src} title="Video preview" loading="lazy" allow="encrypted-media; fullscreen; picture-in-picture" allowFullScreen className="block w-full border-0" style={embed.aspect ? { aspectRatio: embed.aspect } : { height: embed.height }} />
                  </div>
                )}

                <label className={cn(label, "mt-5 block")}>
                  <span className="flex justify-between">
                    Lesson notes
                    <span className={cn("tabular-nums font-normal", lesson.body.length > 19000 ? "text-[#9B3E35]" : "text-[#A2A6AC]")}>{lesson.body.length.toLocaleString()}/20,000</span>
                  </span>
                  <textarea
                    className={cn(field, "min-h-[280px] resize-y py-3 leading-relaxed")}
                    value={lesson.body}
                    maxLength={20000}
                    placeholder={"Write the lesson here. Leave a blank line between paragraphs.\n\nLinks that start with https:// become clickable."}
                    onChange={(e) => patch(lesson.key, { body: e.target.value })}
                  />
                </label>

                <button
                  type="button"
                  role="switch"
                  aria-checked={lesson.free}
                  onClick={() => patch(lesson.key, { free: !lesson.free })}
                  className="mt-5 flex w-full items-center gap-3 rounded-[12px] border border-[#E3E5E7] p-4 text-left transition-colors hover:border-[#CDD1D7]"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block text-[14.5px] font-medium text-[#151619]">Free preview</span>
                    <span className="block text-[13px] text-[#80858C]">Anyone can watch this lesson before buying.</span>
                  </span>
                  <span className={cn("relative h-6 w-10 shrink-0 rounded-full transition-colors", lesson.free ? "bg-[#151619]" : "bg-[#DCDEE2]")}>
                    <span className={cn("absolute top-0.5 size-5 rounded-full bg-white transition-transform duration-200", lesson.free ? "translate-x-[18px]" : "translate-x-0.5")} />
                  </span>
                </button>
              </Panel>
            </motion.div>
          ) : (
            <motion.div key="none" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid min-h-[320px] place-items-center rounded-[16px] border border-dashed border-[#D6D9DE] bg-white p-8 text-center">
              <div>
                <p className="text-[15px] text-[#696C72]">Add a lesson to start writing.</p>
                <button type="button" onClick={addLesson} className={cn(buttonStyles.primary, "mt-4")}>
                  <Plus size={16} /> Add a lesson
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
