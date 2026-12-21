"use client";

import { useMemo, useSyncExternalStore, type CSSProperties } from "react";
import Link from "next/link";
import { ArrowRight, Check, ChevronDown, Eye, Lock, PlayCircle } from "lucide-react";
import { embedFor } from "@/lib/card-blocks";
import { cn } from "@/lib/utils";

export type PlayerLesson = { id: string; title: string; free: boolean; open: boolean; body: string; video: string | null };

type Props = {
  courseId: string;
  title: string;
  description: string | null;
  lessons: PlayerLesson[];
  currentId: string | null;
  access: "buyer" | "owner" | null;
  seller: { name: string; avatar: string | null; href: string };
  offer: { href: string; label: string } | null;
  button: CSSProperties;
  textColor: string;
};

// Progress lives in this browser only: a list of finished lesson IDs.
const EVENT = "kompi-course-progress";
const keyFor = (id: string) => `kompi-course-${id}`;
function readRaw(id: string) {
  try {
    return window.localStorage.getItem(keyFor(id)) ?? "";
  } catch {
    return "";
  }
}
function subscribe(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(EVENT, cb);
  };
}
function useDone(courseId: string) {
  const raw = useSyncExternalStore(subscribe, () => readRaw(courseId), () => "");
  const done = useMemo(() => {
    try {
      const v = JSON.parse(raw || "[]");
      return new Set<string>(Array.isArray(v) ? v.filter((x) => typeof x === "string") : []);
    } catch {
      return new Set<string>();
    }
  }, [raw]);
  function toggle(id: string) {
    const next = new Set(done);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    try {
      window.localStorage.setItem(keyFor(courseId), JSON.stringify([...next]));
    } catch {}
    window.dispatchEvent(new Event(EVENT));
  }
  return { done, toggle };
}

/** Plain text with paragraphs and clickable web addresses. */
function LessonText({ text }: { text: string }) {
  const paras = text.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  return (
    <div className="space-y-4 text-[16px] leading-[1.7] text-[#3C4045]">
      {paras.map((p, i) => (
        <p key={i} className="whitespace-pre-line break-words">
          {p.split(/(https:\/\/[^\s<>"]+)/g).map((part, j) =>
            /^https:\/\//.test(part) ? (
              <a key={j} href={part} target="_blank" rel="noreferrer nofollow" className="font-medium text-[#151619] underline decoration-[#C9CCD1] underline-offset-[3px] hover:decoration-[#151619]">
                {part.replace(/^https:\/\//, "").replace(/\/$/, "")}
              </a>
            ) : (
              part
            ),
          )}
        </p>
      ))}
    </div>
  );
}

function LessonList({ lessons, currentId, done }: { lessons: PlayerLesson[]; currentId: string | null; done: Set<string> }) {
  return (
    <ol className="grid gap-1">
      {lessons.map((l, i) => {
        const on = l.id === currentId;
        const finished = done.has(l.id);
        return (
          <li key={l.id}>
            <Link
              href={`?lesson=${l.id}`}
              scroll={false}
              aria-current={on ? "page" : undefined}
              className={cn("flex items-center gap-3 rounded-[12px] px-3 py-2.5 text-[14.5px] transition-colors", on ? "bg-[#F3F4F5] text-[#151619]" : "text-[#5A5E65] hover:bg-[#F7F7F8] hover:text-[#151619]")}
            >
              <span className={cn("grid size-6 shrink-0 place-items-center rounded-full border text-[11.5px] font-semibold tabular-nums", finished ? "border-[#151619] bg-[#151619] text-white" : "border-[#DCDEE2] text-[#80858C]")}>
                {finished ? <Check size={13} strokeWidth={3} /> : i + 1}
              </span>
              <span className="min-w-0 flex-1 truncate font-medium">{l.title}</span>
              {!l.open ? <Lock size={14} className="shrink-0 text-[#A2A6AC]" /> : l.free ? <span className="shrink-0 rounded-full border border-[#E3E5E7] px-2 py-0.5 text-[11px] font-medium text-[#696C72]">Free</span> : null}
            </Link>
          </li>
        );
      })}
    </ol>
  );
}

export function CoursePlayer({ courseId, title, description, lessons, currentId, access, seller, offer, button, textColor }: Props) {
  const { done, toggle } = useDone(courseId);
  const index = lessons.findIndex((l) => l.id === currentId);
  const lesson = index >= 0 ? lessons[index] : null;
  const next = index >= 0 ? lessons[index + 1] : undefined;
  const embed = lesson?.video ? embedFor(lesson.video) : null;
  const finished = lessons.filter((l) => done.has(l.id)).length;
  const pct = lessons.length ? Math.round((finished / lessons.length) * 100) : 0;
  const btn = "inline-flex min-h-[48px] items-center justify-center gap-2 rounded-[14px] px-5 text-[15px] font-semibold transition-transform active:scale-[0.99]";

  return (
    <div className="mx-auto w-full max-w-[1120px] px-4 py-8 sm:px-6 sm:py-10" style={{ fontFamily: "var(--font-primary), system-ui, sans-serif" }}>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <a href={seller.href} className="inline-flex h-11 w-fit items-center gap-2 rounded-full bg-white/90 pl-1.5 pr-4 text-[14px] font-medium text-[#151619]">
          {seller.avatar ? <img src={seller.avatar} alt="" className="size-8 rounded-full object-cover" /> : <span className="ml-2" />}
          {seller.name}
        </a>
        {access === "owner" && (
          <span className="inline-flex h-9 items-center gap-1.5 rounded-full bg-white/90 px-3.5 text-[13px] font-medium text-[#151619]">
            <Eye size={15} /> Preview: only you can see locked lessons
          </span>
        )}
      </div>

      <div className="overflow-hidden rounded-[24px] border border-black/5 bg-white text-[#151619] lg:grid lg:grid-cols-[320px_1fr]">
        <aside className="border-b border-[#EDEEF0] p-5 lg:border-b-0 lg:border-r lg:p-6">
          <p className="text-[12px] font-medium uppercase tracking-[0.08em] text-[#A2A6AC]">Course</p>
          <h1 className="mt-1.5 text-[22px] font-semibold leading-tight tracking-[-0.02em]">{title}</h1>
          {access && (
            <div className="mt-4">
              <div className="flex justify-between text-[12.5px] text-[#80858C]">
                <span>
                  {finished} of {lessons.length} done
                </span>
                <span className="tabular-nums">{pct}%</span>
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#EDEEF0]">
                <div className="h-full rounded-full bg-[#151619] transition-[width] duration-500" style={{ width: `${pct}%` }} />
              </div>
            </div>
          )}
          {!access && offer && (
            <Link href={offer.href} className={cn(btn, "mt-4 w-full")} style={button}>
              {offer.label}
            </Link>
          )}
          {/* On phones the lesson list folds away under the course title. */}
          <details className="group mt-4 lg:hidden">
            <summary className="flex h-11 cursor-pointer list-none items-center justify-between rounded-[12px] border border-[#E3E5E7] px-3.5 text-[14px] font-medium [&::-webkit-details-marker]:hidden">
              {lessons.length} lessons
              <ChevronDown size={18} className="text-[#80858C] transition-transform group-open:rotate-180" />
            </summary>
            <div className="mt-2">
              <LessonList lessons={lessons} currentId={currentId} done={done} />
            </div>
          </details>
          <div className="mt-5 hidden lg:block">
            <LessonList lessons={lessons} currentId={currentId} done={done} />
          </div>
        </aside>

        <section className="min-w-0 p-5 sm:p-8 lg:p-10">
          {!lesson ? (
            <div className="py-16 text-center">
              <PlayCircle size={32} className="mx-auto text-[#A2A6AC]" />
              <p className="mt-3 text-[15px] text-[#696C72]">Lessons are on their way.</p>
              {description && <p className="mx-auto mt-4 max-w-[52ch] text-[15px] text-[#696C72]">{description}</p>}
            </div>
          ) : (
            <article key={lesson.id}>
              <p className="text-[13px] font-medium text-[#80858C]">
                Lesson {index + 1} of {lessons.length}
              </p>
              <h2 className="mt-1 text-[clamp(24px,3vw,32px)] font-semibold leading-tight tracking-[-0.03em]">{lesson.title}</h2>

              {!lesson.open ? (
                <div className="mt-8 rounded-[18px] border border-[#E3E5E7] p-8 text-center">
                  <span className="mx-auto grid size-12 place-items-center rounded-full border border-[#E3E5E7]">
                    <Lock size={20} className="text-[#5A5E65]" />
                  </span>
                  <p className="mt-4 text-[17px] font-semibold tracking-[-0.01em]">This lesson is part of the full course</p>
                  <p className="mx-auto mt-1.5 max-w-[42ch] text-[14.5px] text-[#696C72]">Get access to unlock every lesson. Already bought it? Open the link in your order email.</p>
                  {offer && (
                    <Link href={offer.href} className={cn(btn, "mt-6")} style={button}>
                      {offer.label} <ArrowRight size={17} />
                    </Link>
                  )}
                </div>
              ) : (
                <>
                  {embed && (
                    <div className={cn("mt-6 overflow-hidden rounded-[16px] border border-[#EDEEF0] bg-[#F7F7F8]", embed.provider === "tiktok" && "mx-auto max-w-[325px]")}>
                      <iframe
                        src={embed.src}
                        title={lesson.title}
                        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                        allowFullScreen
                        referrerPolicy="strict-origin-when-cross-origin"
                        className="block w-full border-0"
                        style={embed.aspect ? { aspectRatio: embed.aspect } : { height: embed.height }}
                      />
                    </div>
                  )}
                  {lesson.body.trim() ? (
                    <div className="mt-7 max-w-[68ch]">
                      <LessonText text={lesson.body} />
                    </div>
                  ) : (
                    !embed && <p className="mt-6 text-[15px] text-[#A2A6AC]">This lesson has no content yet.</p>
                  )}

                  {access && (
                    <div className="mt-10 flex flex-wrap items-center gap-3 border-t border-[#EDEEF0] pt-6">
                      <button
                        type="button"
                        onClick={() => toggle(lesson.id)}
                        aria-pressed={done.has(lesson.id)}
                        className={cn(btn, "border", done.has(lesson.id) ? "border-[#151619] bg-[#151619] text-white" : "border-[#E3E5E7] bg-white text-[#151619] hover:border-[#151619]")}
                      >
                        <Check size={17} strokeWidth={2.6} /> {done.has(lesson.id) ? "Completed" : "Mark as complete"}
                      </button>
                      {next && (
                        <Link
                          href={`?lesson=${next.id}`}
                          scroll={false}
                          onClick={() => {
                            if (!done.has(lesson.id)) toggle(lesson.id);
                          }}
                          className={btn}
                          style={button}
                        >
                          Next: {next.title.length > 28 ? `${next.title.slice(0, 27)}…` : next.title} <ArrowRight size={17} />
                        </Link>
                      )}
                    </div>
                  )}
                  {!access && offer && next && (
                    <div className="mt-10 border-t border-[#EDEEF0] pt-6">
                      <Link href={offer.href} className={btn} style={button}>
                        {offer.label} <ArrowRight size={17} />
                      </Link>
                    </div>
                  )}
                </>
              )}
            </article>
          )}
        </section>
      </div>
      <a href="https://kompi.app" className="mx-auto mt-8 block w-fit text-[12.5px] font-medium opacity-70" style={{ color: textColor }}>
        Powered by Kompi
      </a>
    </div>
  );
}
