"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Reorder, motion, useDragControls } from "framer-motion";
import { toast } from "sonner";
import {
  AudioLines,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Circle,
  CircleAlert,
  CircleCheck,
  CloudCheck,
  Copy,
  ExternalLink,
  Eye,
  FileText,
  Gift,
  GripVertical,
  LayoutGrid,
  Link2,
  ListVideo,
  Loader2,
  LockKeyholeOpen,
  Monitor,
  PanelsTopLeft,
  Pencil,
  Plus,
  ShoppingBag,
  Smartphone,
  SquarePlay,
  Tag,
  Trash2,
  type LucideIcon,
} from "lucide-react";
import { EASE, buttonStyles } from "@/components/dashboard/ui";
import { SHELL_HEADER_ID } from "@/components/dashboard/shell/nav";
import { embedFor } from "@/lib/card-blocks";
import { COURSE_LIMITS, courseContentIssues } from "@/lib/courses";
import type { CourseOffer } from "@/lib/courses-server";
import { COURSE_COVERS, isPresetCover } from "@/lib/course-covers";
import { MIN_CHARGE_CENTS, formatMoney } from "@/lib/store";
import { cn } from "@/lib/utils";
import { CourseCover } from "./course-cover";
import { LessonVideo } from "./lesson-video";
import { NotesEditor } from "./notes-editor";
import { CoverPicker, Modal, MoreMenu, Switch, field, plural } from "./course-ui";
import art from "./course-art.module.css";

type Lesson = { key: string; title: string; body: string; video: string; textOnly: boolean; free: boolean };
type Draft = { title: string; description: string; cover: string; lessons: Lesson[] };
type Props = {
  course: { id: string; title: string; description: string; cover: string; lessons: { id: string; title: string; body: string; video: string; textOnly: boolean; free: boolean }[] };
  offers: CourseOffer[];
  previewPath: string | null;
  publicUrl: string | null;
  seller: { name: string; avatar: string | null };
  connectReady: boolean;
  currency: string;
};
type Tab = "lessons" | "page" | "pricing";
type SaveState = "saved" | "dirty" | "saving" | "error";

const TABS: { id: Tab; label: string; icon: LucideIcon }[] = [
  { id: "lessons", label: "Lessons", icon: ListVideo },
  { id: "page", label: "Course page", icon: PanelsTopLeft },
  { id: "pricing", label: "Pricing", icon: Tag },
];

let keySeq = 0;
const newKey = () => `new-${++keySeq}`;
const mainOffer = (offers: CourseOffer[]) => offers.find((o) => o.status === "PUBLISHED") ?? offers[0];
const toCents = (v: string) => (/^\d{1,6}([.,]\d{1,2})?$/.test(v.trim()) ? Math.round(Number(v.trim().replace(",", ".")) * 100) : NaN);

type OfferBody = { free: boolean; priceCents: number; status?: "DRAFT" | "PUBLISHED" };
/** Saves the price and sale status. Gives back the course's products, or what went wrong. */
async function putOffer(courseId: string, body: OfferBody): Promise<CourseOffer[] | string> {
  try {
    const res = await fetch(`/api/courses/${courseId}/offer`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const data = await res.json().catch(() => ({}));
    return res.ok ? data.offers : data.error || "Couldn't save the price.";
  } catch {
    return "Couldn't save the price. Check your connection.";
  }
}

/** Saves the course a moment after each change, one request at a time. */
function useAutosave(courseId: string, draft: Draft) {
  const [state, setState] = useState<SaveState>("saved");
  const [error, setError] = useState<string | null>(null);
  const latest = useRef(draft);
  const saved = useRef(draft);
  // Lessons are tracked by a local key; new ones get a database ID after their first save.
  const ids = useRef(new Map(draft.lessons.map((l) => [l.key, l.key])));
  const inflight = useRef<Promise<boolean> | null>(null);

  const flush = useCallback((): Promise<boolean> => {
    async function run() {
      while (latest.current !== saved.current) {
        const d = latest.current;
        if (!d.title.trim()) {
          setError("Give your course a name");
          setState("error");
          return false;
        }
        setState("saving");
        try {
          const res = await fetch(`/api/courses/${courseId}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              title: d.title,
              description: d.description,
              ...(d.cover !== saved.current.cover ? { cover: d.cover } : {}),
              lessons: d.lessons.map((l) => ({ id: ids.current.get(l.key), title: l.title.trim() || "Untitled lesson", body: l.body, video: l.video, textOnly: l.textOnly, free: l.free })),
            }),
          });
          const data = await res.json().catch(() => ({}));
          if (!res.ok) throw new Error(data.error || "Couldn't save");
          (data.lessonIds as string[]).forEach((id, i) => ids.current.set(d.lessons[i].key, id));
          saved.current = d;
        } catch (err) {
          setError(err instanceof Error && !(err instanceof TypeError) ? err.message : "Couldn't save. Check your connection.");
          setState("error");
          return false;
        }
      }
      setError(null);
      setState("saved");
      return true;
    }
    inflight.current ??= run().finally(() => {
      inflight.current = null;
    });
    return inflight.current;
  }, [courseId]);

  useEffect(() => {
    latest.current = draft;
    if (draft === saved.current) return;
    setState((s) => (s === "saving" ? s : "dirty"));
    const t = window.setTimeout(flush, 800);
    return () => window.clearTimeout(t);
  }, [draft, flush]);

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (latest.current !== saved.current) e.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => {
      window.removeEventListener("beforeunload", warn);
      // Leaving for another page saves whatever the timer hadn't got to.
      if (latest.current !== saved.current) void flush();
    };
  }, [flush]);

  return { state, error, flush };
}

function mediaLabel(l: Lesson): { icon: LucideIcon; label: string } {
  const e = l.video ? embedFor(l.video) : null;
  if (!e) return { icon: FileText, label: l.body.trim() ? "Text" : "Empty" };
  const names = { youtube: "YouTube", vimeo: "Vimeo", spotify: "Spotify", soundcloud: "SoundCloud", applemusic: "Apple Music", tiktok: "TikTok" } as Record<string, string>;
  const audio = ["spotify", "soundcloud", "applemusic"].includes(e.provider);
  return { icon: audio ? AudioLines : SquarePlay, label: names[e.provider] ?? "Video" };
}

function LessonRow({ l, index, on, onSelect }: { l: Lesson; index: number; on: boolean; onSelect: () => void }) {
  const drag = useDragControls();
  const m = mediaLabel(l);
  return (
    <Reorder.Item value={l} dragListener={false} dragControls={drag} initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.22, ease: EASE }} whileDrag={{ scale: 1.02 }} className="relative list-none">
      <div className={cn("group flex min-h-[66px] items-center rounded-[12px] pr-3 transition-colors", on ? "bg-[#FBE4FA]" : "bg-[#FAFAFA] hover:bg-[#EFEFF1]")}>
        <span onPointerDown={(e) => (e.preventDefault(), drag.start(e))} title="Drag to reorder" className={cn("grid h-11 w-7 shrink-0 cursor-grab touch-none place-items-center active:cursor-grabbing", on ? "text-[#A98AA6]" : "text-[#B0B4BA]")}>
          <GripVertical size={16} />
        </span>
        <button type="button" onClick={onSelect} aria-current={on ? "true" : undefined} className="flex min-w-0 flex-1 items-center gap-3 self-stretch text-left">
          <span className={cn("grid size-[26px] shrink-0 place-items-center rounded-full border text-[13px] font-medium tabular-nums transition-colors", on ? "border-[#151619] bg-[#151619] text-white" : "border-[#E3E5E7] bg-white")}>{index + 1}</span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[15px] font-medium tracking-[-0.015em]">{l.title.trim() || "Untitled lesson"}</span>
            <span className="mt-0.5 flex items-center gap-1.5 text-[13px] text-[#696C72]">
              <m.icon size={14} strokeWidth={1.7} /> {m.label}
            </span>
          </span>
          {l.free && <LockKeyholeOpen size={15} strokeWidth={1.8} aria-label="Free preview" className="shrink-0" />}
        </button>
      </div>
    </Reorder.Item>
  );
}

function PreviewCard({ d, seller, price, onPreview }: { d: Draft; seller: Props["seller"]; price: string; onPreview: () => void }) {
  return (
    <article className="rounded-[20px] border border-[#E3E5E7] bg-white p-3">
      <div className="relative aspect-[1.96] overflow-hidden rounded-[13px]">
        <CourseCover cover={d.cover} title={d.title.trim() || "Untitled course"} />
      </div>
      <div className="px-2.5 pb-3 pt-5">
        <p className="flex items-center gap-2 text-[14px] text-[#5A5E65]">
          {seller.avatar ? <img src={seller.avatar} alt="" className="size-6 rounded-full object-cover" /> : <span className="grid size-6 place-items-center rounded-full bg-[#FFDF32] text-[12px] font-semibold text-[#151619]">{seller.name[0]?.toUpperCase()}</span>}
          <span className="truncate">{seller.name}</span> · <span className="shrink-0">{plural(d.lessons.length, "lesson")}</span>
        </p>
        <h3 className="mt-4 text-[28px] font-medium leading-[1.08] tracking-[-0.045em] [overflow-wrap:anywhere]">{d.title.trim() || "Untitled course"}</h3>
        {d.description.trim() && <p className="mt-2.5 line-clamp-5 whitespace-pre-line text-[16px] leading-normal text-[#696C72] [overflow-wrap:anywhere]">{d.description}</p>}
        <button type="button" onClick={onPreview} className={cn(buttonStyles.primary, "mt-5 min-h-12 w-full text-[15px]")}>
          Preview course · {price}
        </button>
      </div>
    </article>
  );
}

export function CourseEditor({ course, offers: initialOffers, previewPath, publicUrl, seller, connectReady, currency }: Props) {
  const router = useRouter();
  const [draft, setDraft] = useState<Draft>(() => ({ title: course.title, description: course.description, cover: course.cover, lessons: course.lessons.map(({ id, ...l }) => ({ ...l, key: id })) }));
  const { state, error, flush } = useAutosave(course.id, draft);
  const [selected, setSelected] = useState<string | null>(draft.lessons[0]?.key ?? null);
  const [tab, setTab] = useState<Tab>("lessons");
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  const [offers, setOffers] = useState(initialOffers);
  const main = mainOffer(offers);
  const live = offers.some((o) => o.status === "PUBLISHED");
  const students = offers.reduce((n, o) => n + o.buyers, 0);
  const money = main?.currency ?? currency;
  const [free, setFree] = useState(main?.free ?? false);
  const [price, setPrice] = useState(main && !main.free ? String(main.priceCents / 100) : "29");
  const [offerBusy, setOfferBusy] = useState(false);
  const [dialog, setDialog] = useState<"publish" | "preview" | "delete" | "outline" | "media" | null>(null);
  const [phone, setPhone] = useState(false);
  const [mediaUrl, setMediaUrl] = useState("");
  const [mediaError, setMediaError] = useState(false);
  const [copied, setCopied] = useState(false);
  const titleInput = useRef<HTMLInputElement>(null);
  const selectTitle = useRef(false);

  const { lessons } = draft;
  const index = lessons.findIndex((l) => l.key === selected);
  const lesson = index >= 0 ? lessons[index] : null;
  const embed = lesson?.video ? embedFor(lesson.video) : null;
  const cents = toCents(price);
  const priceOk = free || (cents >= MIN_CHARGE_CENTS && cents <= 10_000_000);
  const priceLabel = free ? "Free" : priceOk ? formatMoney(cents, money) : "Set a price";
  const priceChanged = main ? main.free !== free || (!free && main.priceCents !== cents) : true;

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the header slot only exists in the browser.
    setSlot(document.getElementById(SHELL_HEADER_ID));
    const t = new URLSearchParams(window.location.search).get("tab");
    if (t === "page" || t === "pricing") setTab(t);
  }, []);
  useEffect(() => {
    if (!selectTitle.current) return;
    selectTitle.current = false;
    titleInput.current?.select();
  }, [selected]);

  const edit = (p: Partial<Draft>) => setDraft((d) => ({ ...d, ...p }));
  const patch = (key: string, p: Partial<Lesson>) => setDraft((d) => ({ ...d, lessons: d.lessons.map((l) => (l.key === key ? { ...l, ...p } : l)) }));

  function openTab(t: Tab) {
    setTab(t);
    setDialog(null);
    window.history.replaceState(null, "", t === "lessons" ? window.location.pathname : `?tab=${t}`);
    window.scrollTo({ top: 0 });
  }
  function selectLesson(key: string) {
    setSelected(key);
    setDialog(null);
    window.scrollTo({ top: 0 });
  }
  function addLesson() {
    const key = newKey();
    edit({ lessons: [...lessons, { key, title: "Untitled lesson", body: "", video: "", textOnly: false, free: lessons.length === 0 }] });
    selectTitle.current = true;
    selectLesson(key);
  }
  function copyLesson(l: Lesson) {
    const key = newKey();
    const next = [...lessons];
    next.splice(index + 1, 0, { ...l, key, title: `${l.title.slice(0, 113)} (copy)` });
    edit({ lessons: next });
    selectLesson(key);
  }
  function moveLesson(dir: -1 | 1) {
    const next = [...lessons];
    [next[index], next[index + dir]] = [next[index + dir], next[index]];
    edit({ lessons: next });
  }
  function removeLesson(l: Lesson) {
    const before = lessons;
    const rest = lessons.filter((x) => x.key !== l.key);
    edit({ lessons: rest });
    setSelected(rest[Math.min(index, rest.length - 1)]?.key ?? null);
    toast(`“${l.title || "Untitled lesson"}” removed`, {
      action: {
        label: "Undo",
        onClick: () => {
          setDraft((d) => {
            const next = [...d.lessons];
            next.splice(Math.min(before.indexOf(l), next.length), 0, l);
            return { ...d, lessons: next };
          });
          setSelected(l.key);
        },
      },
    });
  }

  async function saveOffer(body: OfferBody) {
    setOfferBusy(true);
    const result = await putOffer(course.id, body);
    setOfferBusy(false);
    if (typeof result === "string") toast.error(result);
    else setOffers(result);
    return typeof result !== "string";
  }

  // Draft prices save themselves. Once the course is on sale, a new price waits for a click.
  const touchedPrice = useRef(false);
  useEffect(() => {
    if (!touchedPrice.current || live || !priceOk || !priceChanged) return;
    const t = window.setTimeout(async () => {
      if (!touchedPrice.current) return;
      setOfferBusy(true);
      const result = await putOffer(course.id, { free, priceCents: free ? 0 : cents });
      setOfferBusy(false);
      if (typeof result === "string") toast.error(result);
      else setOffers(result);
    }, 900);
    return () => window.clearTimeout(t);
  }, [live, priceOk, priceChanged, free, cents, course.id]);

  async function publish() {
    if (!(await flush())) {
      toast.error("Your latest changes haven't saved yet. Try again in a moment.");
      return;
    }
    touchedPrice.current = false;
    if (await saveOffer({ free, priceCents: free ? 0 : cents, status: "PUBLISHED" })) router.refresh();
  }
  async function unpublish() {
    // Goes back to drafts at the price it was selling for, whatever is typed in the price box.
    if (await saveOffer({ free: main!.free, priceCents: main!.priceCents, status: "DRAFT" })) {
      setDialog(null);
      toast.success("Moved to drafts");
      router.refresh();
    }
  }
  async function preview() {
    await flush();
    setPhone(false);
    setDialog("preview");
  }
  async function duplicate() {
    await flush();
    const res = await fetch("/api/courses", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ copyOf: course.id }) }).catch(() => null);
    const data = await res?.json().catch(() => ({}));
    if (!res?.ok) return void toast.error(data?.error || "Couldn't duplicate the course.");
    toast.success("Course duplicated");
    router.push(`/dashboard/earn/courses/${data.id}`);
  }
  async function deleteCourse() {
    setOfferBusy(true);
    const res = await fetch(`/api/courses/${course.id}`, { method: "DELETE" }).catch(() => null);
    setOfferBusy(false);
    if (!res?.ok) return void toast.error("Couldn't delete the course.");
    toast.success("Course deleted");
    router.push("/dashboard/earn/courses");
    router.refresh();
  }
  function saveMedia(e: React.FormEvent) {
    e.preventDefault();
    const raw = mediaUrl.trim();
    const url = /^https?:\/\//i.test(raw) ? raw.replace(/^http:/i, "https:") : `https://${raw}`;
    if (!lesson || !embedFor(url)) return setMediaError(true);
    patch(lesson.key, { video: url, textOnly: false });
    setDialog(null);
  }
  function openMedia() {
    setMediaUrl(lesson?.video ?? "");
    setMediaError(false);
    setDialog("media");
  }

  // Everything standing between this course and its first student.
  const checks = useMemo(() => {
    const content = courseContentIssues(draft);
    return [
      { ok: content.length === 0, label: content[0] ?? `${plural(lessons.length, "lesson")} ready`, fix: { label: "Edit lessons", go: () => openTab(draft.title.trim() ? "lessons" : "page") } },
      { ok: priceOk, label: priceOk ? (free ? "Free for an email address" : `${priceLabel}, paid once`) : "Set a price of at least 50p", fix: { label: "Set a price", go: () => openTab("pricing") } },
      { ok: Boolean(previewPath), label: previewPath ? "Your Card is published" : "Publish a Card for the course to live on", fix: { label: "Open Cards", href: "/dashboard/cards" } },
      ...(free ? [] : [{ ok: connectReady, label: connectReady ? "Stripe is connected" : "Connect Stripe to get paid", fix: { label: "Set up payouts", href: "/dashboard/earn/payouts" } }]),
    ] as { ok: boolean; label: string; fix: { label: string; go?: () => void; href?: string } }[];
  }, [draft, lessons.length, priceOk, free, priceLabel, previewPath, connectReady]);
  const ready = checks.every((c) => c.ok);

  const outline = (
    <>
      <p className="px-2.5 text-[14px] text-[#696C72]">
        {plural(lessons.length, "lesson")} · {plural(lessons.filter((l) => l.free).length, "free preview")}
      </p>
      <Reorder.Group axis="y" values={lessons} onReorder={(next) => edit({ lessons: next })} className="mt-4 grid gap-1">
        {lessons.map((l, i) => (
          <LessonRow key={l.key} l={l} index={i} on={l.key === selected} onSelect={() => selectLesson(l.key)} />
        ))}
      </Reorder.Group>
      <button type="button" onClick={addLesson} disabled={lessons.length >= COURSE_LIMITS.lessons} className="mt-3 flex min-h-11 w-full items-center justify-center gap-2 rounded-[11px] border border-dashed border-[#C2C5CA] text-[15px] font-medium transition-colors hover:border-[#80858C] hover:bg-white disabled:opacity-50">
        <Plus size={17} /> Add lesson
      </button>
    </>
  );

  const header = (
    <>
      <nav aria-label="Breadcrumb" className="flex min-w-0 flex-1 items-center gap-1.5 text-[15px]">
        <Link href="/dashboard/earn/courses" className="shrink-0 text-[#80858C] transition-colors hover:text-[#151619]">
          Courses
        </Link>
        <ChevronRight size={15} className="hidden shrink-0 text-[#B0B4BA] sm:block" />
        <button type="button" onClick={() => openTab("page")} title="Edit course page" className="hidden min-w-0 truncate font-medium sm:block">
          {draft.title.trim() || "Untitled course"}
        </button>
        <span className="ml-1.5 hidden shrink-0 items-center gap-1.5 text-[13px] text-[#5A5E65] md:inline-flex">
          <span className={cn("size-1.5 rounded-full", live ? "bg-[#21A35A]" : "bg-[#A2A6AC]")} /> {live ? "Published" : "Draft"}
        </span>
      </nav>
      <div className="flex shrink-0 items-center gap-2">
        <span aria-live="polite" title={error ?? undefined} className={cn("mr-1 flex max-w-[260px] items-center gap-1.5 text-[14px]", state === "error" ? "text-[#A5282F]" : "text-[#80858C]")}>
          {state === "error" ? <CircleAlert size={16} className="shrink-0" /> : state === "saved" ? <CloudCheck size={17} strokeWidth={1.7} className="shrink-0" /> : <Loader2 size={15} className="shrink-0 animate-spin" />}
          <span className="hidden truncate lg:block">{state === "error" ? error : state === "saved" ? "Saved" : "Saving…"}</span>
          {state === "error" && (
            <button type="button" onClick={() => void flush()} className="shrink-0 font-medium underline underline-offset-2">
              Retry
            </button>
          )}
        </span>
        <button type="button" onClick={preview} aria-label="Preview" className={cn(buttonStyles.secondary, "min-h-10 px-3 sm:px-4")}>
          <Eye size={17} strokeWidth={1.8} /> <span className="hidden sm:block">Preview</span>
        </button>
        <button type="button" onClick={() => setDialog("publish")} className={cn(buttonStyles.primary, "min-h-10")}>
          {live ? "Manage" : "Publish"}
        </button>
        <MoreMenu
          label="Course options"
          items={[
            { label: "Edit course page", icon: Pencil, onSelect: () => openTab("page") },
            { label: "Duplicate course", icon: Copy, onSelect: () => void duplicate() },
            { label: "Delete course", icon: Trash2, danger: true, onSelect: () => setDialog("delete") },
          ]}
        />
      </div>
    </>
  );

  return (
    <div>
      {slot && createPortal(header, slot)}

      <div className="flex items-center justify-between gap-4 border-b border-[#E3E5E7] px-4 py-3 sm:px-6">
        <div role="tablist" aria-label="Course editor" className="flex w-full max-w-[430px] gap-0.5 rounded-full bg-[#F0F0F2] p-1 sm:w-auto sm:max-w-none">
          {TABS.map((t) => (
            <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} onClick={() => openTab(t.id)} className={cn("relative flex h-9 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full px-2 text-[14px] transition-colors sm:px-[18px] sm:text-[15px]", tab === t.id ? "font-medium text-[#151619]" : "text-[#5A5E65] hover:text-[#151619]")}>
              {tab === t.id && <motion.span layoutId="course-tab" className="absolute inset-0 rounded-full border border-[#DADCE0] bg-white" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
              <t.icon size={17} strokeWidth={1.7} className="relative hidden min-[400px]:block" />
              <span className="relative">{t.label}</span>
            </button>
          ))}
        </div>
        <Link href="/dashboard/earn/courses" className={cn(buttonStyles.ghost, "hidden md:inline-flex")}>
          <LayoutGrid size={16} strokeWidth={1.7} /> All courses
        </Link>
      </div>

      {tab === "lessons" ? (
        <div className="lg:grid lg:min-h-[calc(100dvh-125px)] lg:grid-cols-[clamp(280px,23vw,352px)_minmax(0,1fr)]">
          <aside className="hidden border-r border-[#E3E5E7] bg-[#FAFAFA] lg:block">
            <div className="sticky top-16 max-h-[calc(100dvh-64px)] overflow-y-auto px-4 py-6">
              <div className="mb-1 flex items-center justify-between pl-2.5">
                <h2 className="text-[22px] font-medium tracking-[-0.035em]">Course outline</h2>
                <button type="button" aria-label="Add lesson" title="Add lesson" onClick={addLesson} className={cn(buttonStyles.icon, "hover:bg-[#EFEFF1]")}>
                  <Plus size={20} strokeWidth={1.7} />
                </button>
              </div>
              {outline}
            </div>
          </aside>

          {lesson ? (
            <section key={lesson.key} className="mx-auto w-full max-w-[908px] px-5 pb-14 pt-5 sm:px-6 lg:pt-7">
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease: EASE }}>
                <div className="flex items-center gap-4">
                  <button type="button" onClick={() => setDialog("outline")} className={cn(buttonStyles.ghost, "-ml-2 lg:hidden")}>
                    <ListVideo size={17} /> Lesson {index + 1} of {lessons.length} <ChevronDown size={15} />
                  </button>
                  <span className="hidden text-[14px] text-[#5A5E65] lg:block">Lesson {String(index + 1).padStart(2, "0")}</span>
                  <Switch checked={lesson.free} onChange={(v) => patch(lesson.key, { free: v })} className="ml-auto min-h-9">
                    <span title="Anyone can open this lesson before they enrol">Free preview</span>
                  </Switch>
                  <MoreMenu
                    label="Lesson options"
                    items={[
                      { label: "Duplicate lesson", icon: Copy, onSelect: () => copyLesson(lesson) },
                      { label: "Move up", icon: ChevronUp, disabled: index === 0, onSelect: () => moveLesson(-1) },
                      { label: "Move down", icon: ChevronDown, disabled: index === lessons.length - 1, onSelect: () => moveLesson(1) },
                      { label: "Remove lesson", icon: Trash2, danger: true, onSelect: () => removeLesson(lesson) },
                    ]}
                  />
                </div>
                <input
                  ref={titleInput}
                  value={lesson.title}
                  maxLength={120}
                  aria-label="Lesson title"
                  placeholder="Untitled lesson"
                  onChange={(e) => patch(lesson.key, { title: e.target.value })}
                  className="mb-4 mt-1 w-full border-b border-transparent bg-transparent pb-1 text-[clamp(31px,2.65vw,43px)] font-medium leading-[1.2] tracking-[-0.05em] outline-none transition-colors placeholder:text-[#B0B4BA] hover:border-[#DADCE0] focus:border-[#DADCE0]"
                />

                {embed ? (
                  <div className="relative">
                    <LessonVideo key={embed.src} embed={embed} cover={draft.cover} courseTitle={draft.title} lessonTitle={lesson.title} />
                    <div className="mt-2.5 flex items-center justify-between gap-3 text-[14px]">
                      <a href={lesson.video} target="_blank" rel="noreferrer" className="flex min-w-0 items-center gap-1.5 text-[#696C72] hover:text-[#151619]">
                        <Link2 size={15} className="shrink-0" /> <span className="truncate">{lesson.video.replace(/^https:\/\/(www\.)?/, "")}</span>
                      </a>
                      <button type="button" onClick={openMedia} className={cn(buttonStyles.ghost, "-mr-2")}>
                        <Pencil size={14} /> Edit media
                      </button>
                    </div>
                  </div>
                ) : lesson.textOnly ? (
                  <button type="button" onClick={openMedia} className="inline-flex min-h-10 items-center gap-2 rounded-[10px] bg-[#F3F4F5] px-3.5 text-[14px] text-[#3C4045] transition-colors hover:bg-[#EAEBED]">
                    <Plus size={16} /> Add a video or audio clip
                  </button>
                ) : (
                  <MediaPrompt cover={draft.cover} onAdd={openMedia} onSkip={() => patch(lesson.key, { textOnly: true })} />
                )}

                <NotesEditor value={lesson.body} onChange={(body) => patch(lesson.key, { body })} limit={COURSE_LIMITS.body} />
              </motion.div>
            </section>
          ) : (
            <section className="grid min-h-[420px] place-items-center p-8 text-center">
              <div>
                <h2 className="text-[26px] font-medium tracking-[-0.04em]">Start your first lesson</h2>
                <button type="button" onClick={addLesson} className={cn(buttonStyles.primary, "mt-4")}>
                  <Plus size={17} /> Add lesson
                </button>
              </div>
            </section>
          )}
        </div>
      ) : (
        <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease: EASE }} className="mx-auto grid max-w-[1180px] gap-x-[clamp(36px,6vw,96px)] gap-y-12 px-5 pb-20 pt-8 sm:px-8 lg:grid-cols-[minmax(0,1.14fr)_minmax(0,1fr)] lg:pt-10">
          <section className="min-w-0">
            {tab === "page" ? (
              <>
                <h2 className="text-[32px] font-medium leading-tight tracking-[-0.045em]">Course page</h2>
                <label className="mt-6 block text-[15px] font-medium">
                  Course name
                  <input className={cn(field, "mt-2.5 h-[50px]")} value={draft.title} maxLength={100} onChange={(e) => edit({ title: e.target.value })} onBlur={() => !draft.title.trim() && edit({ title: "Untitled course" })} />
                </label>
                <label className="mt-6 block text-[15px] font-medium">
                  What students will learn
                  <textarea rows={4} className={cn(field, "mt-2.5 min-h-[112px] resize-y py-3 leading-normal")} value={draft.description} maxLength={2000} placeholder="Describe what students will be able to do." onChange={(e) => edit({ description: e.target.value })} />
                </label>
                <p className="mb-3 mt-6 text-[15px] font-medium">Course cover</p>
                <CoverPicker value={draft.cover} onChange={(cover) => edit({ cover })} onError={(m) => toast.error(m)} />
                <div className="mt-8 flex items-center justify-between gap-3">
                  <button type="button" onClick={() => openTab("lessons")} className={cn(buttonStyles.ghost, "-ml-2.5")}>
                    Back to lessons
                  </button>
                  <button type="button" onClick={() => openTab("pricing")} className={buttonStyles.primary}>
                    Set pricing
                  </button>
                </div>
              </>
            ) : (
              <>
                <h2 className="text-[32px] font-medium leading-tight tracking-[-0.045em]">Pricing & access</h2>
                <p className="mt-2 text-[15px] text-[#696C72]">Choose how students get access to your course.</p>
                <div role="radiogroup" aria-label="Access" className="mt-5 grid gap-2.5">
                  {[
                    { free: false, icon: ShoppingBag, title: "One-time payment", text: "Charge once for the entire course." },
                    { free: true, icon: Gift, title: "Free for email", text: "Collect an email address to enrol." },
                  ].map((o) => {
                    const on = o.free === free;
                    return (
                      <button
                        key={o.title}
                        type="button"
                        role="radio"
                        aria-checked={on}
                        onClick={() => {
                          touchedPrice.current = true;
                          setFree(o.free);
                        }}
                        className={cn("flex items-center gap-4 rounded-[14px] border p-[18px] text-left transition-colors", on ? "border-[#151619] bg-[#FFF5FF]" : "border-[#E3E5E7] hover:border-[#B0B4BA]")}
                      >
                        <o.icon size={22} strokeWidth={1.7} className="shrink-0" />
                        <span className="min-w-0 flex-1">
                          <span className="block text-[16px] font-medium">{o.title}</span>
                          <span className="mt-0.5 block text-[14px] text-[#696C72]">{o.text}</span>
                        </span>
                        {on ? <CircleCheck size={20} strokeWidth={1.8} /> : <Circle size={20} strokeWidth={1.6} className="text-[#A2A6AC]" />}
                      </button>
                    );
                  })}
                </div>
                {!free && (
                  <label className="mt-6 block text-[15px] font-medium">
                    {main?.payWhatYouWant ? "Suggested price" : "Price"} in {money.toUpperCase()}
                    <span className="relative mt-2.5 block">
                      <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[16px] font-normal">{formatMoney(0, money).replace(/[\d.,\s]/g, "")}</span>
                      <input
                        inputMode="decimal"
                        className={cn(field, "h-[50px]", formatMoney(0, money).length > 2 ? "pl-[52px]" : "pl-[34px]", !priceOk && "border-[#C9665C] focus:border-[#A5282F]")}
                        value={price}
                        maxLength={9}
                        aria-invalid={!priceOk}
                        onChange={(e) => {
                          touchedPrice.current = true;
                          setPrice(e.target.value);
                        }}
                      />
                    </span>
                    {!priceOk && <span className="mt-2 block text-[14px] font-normal text-[#A5282F]">Set a price between {formatMoney(MIN_CHARGE_CENTS, money)} and {formatMoney(10_000_000, money)}.</span>}
                  </label>
                )}
                {live && priceChanged && (
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-[14px] bg-[#FBE4FA] p-4 text-[14.5px]">
                    <span>
                      Published {main!.free ? "for free" : `at ${formatMoney(main!.priceCents, main!.currency)}`} until you update it.
                    </span>
                    <button type="button" disabled={!priceOk || offerBusy} onClick={async () => (await saveOffer({ free, priceCents: free ? 0 : cents })) && toast.success("Price updated")} className={cn(buttonStyles.primary, "min-h-10")}>
                      {offerBusy && <Loader2 size={15} className="animate-spin" />} Update price
                    </button>
                  </div>
                )}

                <h3 className="mt-9 text-[20px] font-medium tracking-[-0.035em]">Free previews</h3>
                <p className="mt-1.5 text-[15px] text-[#696C72]">Anyone can open these lessons before they enrol.</p>
                <div className="mt-2">
                  {lessons.map((l) => (
                    <Switch key={l.key} checked={l.free} onChange={(v) => patch(l.key, { free: v })} className="w-full justify-between gap-4 border-b border-[#EDEEF0] py-3.5 text-[16px]">
                      <span className="min-w-0 [overflow-wrap:anywhere]">{l.title.trim() || "Untitled lesson"}</span>
                    </Switch>
                  ))}
                </div>

                {main && (
                  <Link href={`/dashboard/earn/products/${main.id}`} className="group mt-6 flex items-center justify-between gap-3 text-[14.5px] text-[#5A5E65] hover:text-[#151619]">
                    Change the button text, thank-you note or web address in the product
                    <ExternalLink size={15} className="shrink-0" />
                  </Link>
                )}
                <div className="mt-8 flex items-center justify-between gap-3">
                  <button type="button" onClick={() => openTab("lessons")} className={cn(buttonStyles.ghost, "-ml-2.5")}>
                    Back to lessons
                  </button>
                  <button type="button" onClick={() => setDialog("publish")} className={buttonStyles.primary}>
                    {live ? "Manage course" : "Review and publish"}
                  </button>
                </div>
              </>
            )}
          </section>
          <aside className="w-full max-w-[460px] lg:sticky lg:top-[88px] lg:self-start">
            <p className="mb-4 flex items-center gap-2 text-[15px] font-medium">
              <Eye size={17} strokeWidth={1.7} /> Student preview
            </p>
            <PreviewCard d={draft} seller={seller} price={priceLabel} onPreview={preview} />
          </aside>
        </motion.div>
      )}

      {/* Lesson list on phones and tablets */}
      <Modal open={dialog === "outline"} onClose={() => setDialog(null)} title="Course outline" bodyClassName="px-3 py-4">
        {outline}
      </Modal>

      <Modal open={dialog === "media"} onClose={() => setDialog(null)} title={lesson?.video ? "Edit media" : "Add media"}>
        <form onSubmit={saveMedia}>
          <p className="text-[15px] leading-relaxed text-[#5A5E65]">Paste a link from YouTube, Vimeo, Spotify, SoundCloud, Apple Music or TikTok. It plays inside the lesson, and unlisted YouTube videos work too.</p>
          <label className="mt-5 block text-[14px] font-medium">
            Link
            <input autoFocus inputMode="url" className={cn(field, "mt-2 h-12", mediaError && "border-[#C9665C]")} value={mediaUrl} maxLength={500} placeholder="https://youtube.com/watch?v=…" onChange={(e) => (setMediaUrl(e.target.value), setMediaError(false))} />
          </label>
          {mediaError && <p className="mt-2 text-[14px] text-[#A5282F]">That link can’t play in a lesson. Copy the address of the video, track or episode itself.</p>}
          <div className="mt-6 flex items-center gap-2">
            {lesson?.video && (
              <button
                type="button"
                onClick={() => {
                  patch(lesson.key, { video: "" });
                  setDialog(null);
                }}
                className={cn(buttonStyles.ghost, "-ml-2.5 text-[#A5282F] hover:text-[#A5282F]")}
              >
                Remove
              </button>
            )}
            <button type="button" onClick={() => setDialog(null)} className={cn(buttonStyles.secondary, "ml-auto")}>
              Cancel
            </button>
            <button type="submit" disabled={!mediaUrl.trim()} className={buttonStyles.primary}>
              {lesson?.video ? "Save" : "Add media"}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={dialog === "preview"}
        onClose={() => setDialog(null)}
        title="Student preview"
        className={cn("transition-[max-width] duration-300", previewPath ? (phone ? "h-[92dvh] sm:max-w-[430px]" : "h-[92dvh] sm:max-w-[1240px]") : "")}
        bodyClassName={previewPath ? "flex-1 p-0 overflow-hidden" : undefined}
        header={
          previewPath && (
            <>
              {[
                { on: !phone, set: false, icon: Monitor, label: "Desktop" },
                { on: phone, set: true, icon: Smartphone, label: "Phone" },
              ].map((b) => (
                <button key={b.label} type="button" title={b.label} aria-label={b.label} aria-pressed={b.on} onClick={() => setPhone(b.set)} className={cn(buttonStyles.icon, "hidden sm:inline-grid", b.on && "bg-[#FBE4FA] text-[#151619] hover:bg-[#FBE4FA]")}>
                  <b.icon size={17} strokeWidth={1.8} />
                </button>
              ))}
              <a href={previewPath} target="_blank" rel="noreferrer" title="Open in a new tab" aria-label="Open in a new tab" className={buttonStyles.icon}>
                <ExternalLink size={16} />
              </a>
            </>
          )
        }
      >
        {previewPath ? (
          <iframe src={`${previewPath}${lesson && !lesson.key.startsWith("new-") && tab === "lessons" ? `?lesson=${lesson.key}` : ""}`} title="Course as students see it" className="block size-full border-0 bg-[#FAFAFA]" />
        ) : (
          <>
            <PreviewCard d={draft} seller={seller} price={priceLabel} onPreview={() => router.push("/dashboard/cards")} />
            <p className="mt-4 text-[15px] leading-relaxed text-[#5A5E65]">
              The full course page lives at your Card’s address.{" "}
              <Link href="/dashboard/cards" className="font-medium text-[#151619] underline underline-offset-2">
                Publish a Card
              </Link>{" "}
              to open it here.
            </p>
          </>
        )}
      </Modal>

      <Modal open={dialog === "publish"} onClose={() => setDialog(null)} title={live ? "Your course is live" : "Publish course"}>
        <div className="relative aspect-[1.96] overflow-hidden rounded-[14px]">
          <CourseCover cover={draft.cover} title={draft.title.trim() || "Untitled course"} moving={live} />
        </div>
        {live ? (
          <>
            <p className="mt-4 text-[15px] text-[#5A5E65]">
              {[plural(lessons.length, "lesson"), main!.free ? "Free" : formatMoney(main!.priceCents, main!.currency), plural(students, "student")].join(" · ")}
            </p>
            {publicUrl && (
              <div className="mt-4 flex items-center gap-2 rounded-[12px] border border-[#E3E5E7] py-1.5 pl-3.5 pr-1.5">
                <a href={publicUrl} target="_blank" rel="noreferrer" className="min-w-0 flex-1 truncate text-[14.5px] hover:underline">
                  {publicUrl.replace(/^https?:\/\//, "")}
                </a>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(publicUrl);
                      setCopied(true);
                      window.setTimeout(() => setCopied(false), 1600);
                    } catch {
                      toast.error("Couldn't copy the link.");
                    }
                  }}
                  className={cn(buttonStyles.secondary, "min-h-9 px-3")}
                >
                  {copied ? <Check size={15} /> : <Copy size={15} />} {copied ? "Copied" : "Copy"}
                </button>
              </div>
            )}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-2">
              <button type="button" disabled={offerBusy} onClick={unpublish} title="Existing students keep their access" className={cn(buttonStyles.ghost, "-ml-2.5")}>
                {offerBusy && <Loader2 size={15} className="animate-spin" />} Move to drafts
              </button>
              <Link href="/dashboard/cards" className={buttonStyles.primary}>
                Add it to your Card
              </Link>
            </div>
          </>
        ) : (
          <>
            <ul className="mt-3">
              {checks.map((c) => (
                <li key={c.label} className="flex min-h-[52px] items-center gap-3 border-b border-[#EDEEF0] text-[15px]">
                  {c.ok ? <CircleCheck size={19} strokeWidth={1.8} className="shrink-0 text-[#21A35A]" /> : <Circle size={19} strokeWidth={1.7} className="shrink-0 text-[#A2A6AC]" />}
                  <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">{c.label}</span>
                  {!c.ok &&
                    (c.fix.href ? (
                      <Link href={c.fix.href} className="shrink-0 text-[14px] font-medium underline underline-offset-[3px]">
                        {c.fix.label}
                      </Link>
                    ) : (
                      <button type="button" onClick={c.fix.go} className="shrink-0 text-[14px] font-medium underline underline-offset-[3px]">
                        {c.fix.label}
                      </button>
                    ))}
                </li>
              ))}
            </ul>
            <div className="mt-6 flex justify-end gap-2">
              <button type="button" onClick={() => setDialog(null)} className={buttonStyles.secondary}>
                Not yet
              </button>
              <button type="button" disabled={!ready || offerBusy} onClick={publish} className={buttonStyles.primary}>
                {offerBusy && <Loader2 size={16} className="animate-spin" />} Publish
              </button>
            </div>
          </>
        )}
      </Modal>

      <Modal open={dialog === "delete"} onClose={() => setDialog(null)} title="Delete course?">
        <p className="text-[15px] leading-relaxed text-[#5A5E65]">
          “{draft.title}” and its lessons will be deleted, and it comes off sale. {students > 0 && `${plural(students, "student")} will lose access. `}This can’t be undone.
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" onClick={() => setDialog(null)} className={buttonStyles.secondary}>
            Keep it
          </button>
          <button type="button" disabled={offerBusy} onClick={deleteCourse} className={cn(buttonStyles.primary, "bg-[#A5282F] hover:bg-[#8C2027]")}>
            {offerBusy && <Loader2 size={16} className="animate-spin" />} Delete course
          </button>
        </div>
      </Modal>
    </div>
  );
}

/** The empty space in a new lesson: invites a video, or gets out of the way. */
function MediaPrompt({ cover, onAdd, onSkip }: { cover: string; onAdd: () => void; onSkip: () => void }) {
  // Photo covers sit on pink here, so only dark flat covers need white text.
  const dark = isPresetCover(cover) && COURSE_COVERS[cover].kind === "object" && COURSE_COVERS[cover].dark;
  return (
    <div className={cn(art.prompt, "relative isolate flex min-h-[clamp(210px,21vw,300px)] flex-col justify-center gap-5 overflow-hidden rounded-[16px] p-[5%]", dark && "text-white")}>
      <CourseCover cover={cover} className="-z-10" />
      <div className="w-[54%] max-w-[330px]">
        <h3 className="text-[clamp(22px,2.3vw,34px)] font-medium leading-[1.05] tracking-[-0.047em]">Add a video or audio clip</h3>
        <p className="mt-2.5 hidden text-[16px] leading-[1.42] sm:block">Link a lesson from YouTube, Vimeo, Spotify, SoundCloud or TikTok.</p>
      </div>
      <div className="flex flex-col items-start gap-x-4 gap-y-1 sm:flex-row sm:items-center">
        <button type="button" onClick={onAdd} className={cn(buttonStyles.primary, dark && "bg-white text-[#151619] hover:bg-[#EDEEF0]")}>
          <Link2 size={17} /> Add media
        </button>
        <button type="button" onClick={onSkip} className="min-h-9 text-[14px] font-medium underline-offset-4 hover:underline">
          Text only
        </button>
      </div>
    </div>
  );
}
