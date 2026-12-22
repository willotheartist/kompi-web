"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import { CirclePlay, Copy, FileText, Layers, Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { EASE, buttonStyles } from "@/components/dashboard/ui";
import { COURSE_TEMPLATES, type CourseTemplate } from "@/lib/course-templates";
import { DEFAULT_COVER } from "@/lib/course-covers";
import { cn } from "@/lib/utils";
import { CourseCover } from "./course-cover";
import { CoverPicker, Modal, MoreMenu, field, plural } from "./course-ui";
import art from "./course-art.module.css";

type Course = { id: string; title: string; cover: string; lessons: number; students: number; live: boolean; price: string | null };
type NewCourseBody = { title: string; cover: string } | { template: string } | { copyOf: string };

const grid = "grid gap-x-5 gap-y-7 sm:grid-cols-2 xl:grid-cols-3";
const chip = "absolute z-[2] inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1.5 text-[13px] font-medium leading-none text-[#151619]";
const itemV = { hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE } } };
const listV = { hidden: {}, show: { transition: { staggerChildren: 0.06 } } };

/** Creates a course, then opens it in the editor. */
function useCreateCourse() {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  async function create(body: NewCourseBody, key: string) {
    if (busy) return;
    setBusy(key);
    try {
      const res = await fetch("/api/courses", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Couldn't create the course.");
      router.push(`/dashboard/earn/courses/${data.id}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Couldn't create the course.");
      setBusy(null);
    }
  }
  return { create, busy };
}

function Welcome({ onNew, onTry, trying }: { onNew: () => void; onTry: () => void; trying: boolean }) {
  const [loop, setLoop] = useState(false);
  return (
    <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE }} className={art.welcome} onMouseEnter={() => setLoop(true)}>
      <div className={art.intro}>
        <h1>
          Teach what
          <br />
          you know.
        </h1>
        <p>Turn your videos and notes into a course. Sell it or share it for free on your Kompi Card.</p>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <button type="button" onClick={onNew} className={cn(buttonStyles.primary, "min-h-12 px-5 text-[15px]")}>
            <Plus size={19} /> Create course
          </button>
          <button type="button" onClick={onTry} disabled={trying} className="inline-flex min-h-11 items-center gap-2 text-[15px] font-medium underline-offset-4 hover:underline disabled:opacity-60">
            {trying ? <Loader2 size={19} className="animate-spin" /> : <CirclePlay size={20} strokeWidth={1.7} />} Try the editor
          </button>
        </div>
      </div>
      <div className={art.artwrap} aria-hidden>
        <motion.div className={art.collage} initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.08, delayChildren: 0.1 } } }}>
          <motion.div variants={itemV} className={art.snapshot}>
            <img src="/course-art/tennis.webp" alt="" />
          </motion.div>
          <motion.div variants={itemV} className={art.board}>
            {/* The moving clapperboard only loads once someone points at the banner. */}
            <img src="/course-art/scene.webp" alt="" className={loop ? "motion-safe:opacity-0" : undefined} />
            {loop && <img src="/course-art/scene-loop.webp" alt="" className={cn(art.loop, "motion-reduce:hidden")} />}
          </motion.div>
          <img src="/course-art/key.webp" alt="" className={art.key} />
          <svg className={art.doodle} viewBox="0 0 550 340" fill="none" stroke="#151619" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M75 114l-23-7m39-11L66 66m47 18-4-24" />
            <path d="M439 232q1 36 37 42-35-1-40 39 0-36-36-41 35-2 39-40Z" fill="#fff" strokeWidth="3.4" />
            <path d="M465 215q1 16 17 18-16 1-18 18-1-16-17-18 16-1 18-18Z" fill="#151619" strokeWidth="2" />
          </svg>
        </motion.div>
      </div>
    </motion.section>
  );
}

function CourseTile({ c, onCopy, onDelete }: { c: Course; onCopy: () => void; onDelete: () => void }) {
  const router = useRouter();
  const href = `/dashboard/earn/courses/${c.id}`;
  return (
    <motion.article variants={itemV} exit={{ opacity: 0, scale: 0.97 }} layout="position" className="min-w-0">
      <Link href={href} className="group relative block aspect-[1.75] overflow-hidden rounded-[16px] outline-offset-[3px]" aria-label={`Open ${c.title}`}>
        <CourseCover cover={c.cover} title={c.title} />
        <span className={cn(chip, "left-3 top-3")}>
          <span className={cn("size-1.5 rounded-full", c.live ? "bg-[#21A35A]" : "bg-[#A2A6AC]")} />
          {c.live ? "Published" : "Draft"}
        </span>
      </Link>
      <div className="mt-3.5 flex items-start justify-between gap-3">
        <Link href={href} className="min-w-0" tabIndex={-1}>
          <h3 className="truncate text-[20px] font-medium leading-tight tracking-[-0.035em]">{c.title}</h3>
          <p className="mt-1 text-[14px] text-[#696C72]">{[plural(c.lessons, "lesson"), c.price, c.students > 0 && plural(c.students, "student")].filter(Boolean).join(" · ")}</p>
        </Link>
        <MoreMenu
          label={`Options for ${c.title}`}
          className="rounded-full border border-[#DADCE0] bg-white"
          items={[
            { label: "Edit course page", icon: Pencil, onSelect: () => router.push(`${href}?tab=page`) },
            { label: "Duplicate", icon: Copy, onSelect: onCopy },
            { label: "Delete course", icon: Trash2, danger: true, onSelect: onDelete },
          ]}
        />
      </div>
    </motion.article>
  );
}

function TemplateTile({ t, onOpen }: { t: CourseTemplate; onOpen: () => void }) {
  return (
    <motion.button type="button" layout="position" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.42, ease: EASE }} onClick={onOpen} aria-label={`Preview the ${t.title} template`} className="group min-w-0 text-left">
      <span className="relative block aspect-[1.75] overflow-hidden rounded-[16px]">
        <CourseCover cover={t.cover} />
        <span className={cn(chip, "bottom-3 left-3")}>
          <Layers size={15} strokeWidth={1.7} /> {plural(t.lessons.length, "lesson")}
        </span>
      </span>
      <span className="mt-3.5 flex items-center justify-between gap-3">
        <span className="min-w-0">
          <span className="block truncate text-[20px] font-medium leading-tight tracking-[-0.035em]">{t.title}</span>
          <span className="mt-1 block text-[14px] text-[#696C72]">{t.category}</span>
        </span>
        <span className="grid size-9 shrink-0 place-items-center rounded-full border border-[#DADCE0] bg-white transition-colors group-hover:border-[#151619] group-hover:bg-[#151619] group-hover:text-white">
          <Plus size={19} strokeWidth={1.7} />
        </span>
      </span>
    </motion.button>
  );
}

export function CoursesClient({ courses }: { courses: Course[] }) {
  const router = useRouter();
  const { create, busy } = useCreateCourse();
  const [naming, setNaming] = useState(false);
  const [title, setTitle] = useState("");
  const [cover, setCover] = useState<string>(DEFAULT_COVER);
  const [allTemplates, setAllTemplates] = useState(false);
  const [template, setTemplate] = useState<CourseTemplate | null>(null);
  const [removing, setRemoving] = useState<Course | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [gone, setGone] = useState<string[]>([]);
  const mine = courses.filter((c) => !gone.includes(c.id));

  async function remove(c: Course) {
    setDeleting(true);
    const res = await fetch(`/api/courses/${c.id}`, { method: "DELETE" }).catch(() => null);
    setDeleting(false);
    if (!res?.ok) {
      toast.error("Couldn't delete the course.");
      return;
    }
    setRemoving(null);
    setGone((g) => [...g, c.id]);
    toast.success("Course deleted");
    router.refresh();
  }

  return (
    <div className="pb-4">
      {mine.length === 0 ? (
        <Welcome onNew={() => setNaming(true)} onTry={() => create({ template: COURSE_TEMPLATES[0].id }, "try")} trying={busy === "try"} />
      ) : (
        <section>
          <div className="mb-5 flex items-center justify-between gap-4">
            <h1 className="text-[28px] font-medium leading-tight tracking-[-0.045em] sm:text-[31px]">Your courses</h1>
            <button type="button" onClick={() => setNaming(true)} className={buttonStyles.primary}>
              <Plus size={17} /> New course
            </button>
          </div>
          <motion.div variants={listV} initial="hidden" animate="show" className={grid}>
            <AnimatePresence>
              {mine.map((c) => (
                <CourseTile key={c.id} c={c} onCopy={() => create({ copyOf: c.id }, c.id)} onDelete={() => setRemoving(c)} />
              ))}
            </AnimatePresence>
            {mine.length < 3 && (
              <motion.button variants={itemV} layout="position" type="button" onClick={() => setNaming(true)} className="group flex min-h-[92px] items-center justify-center gap-3 self-start rounded-[16px] bg-[#FBE4FA] text-[16px] font-medium transition-colors hover:bg-[#F8D8F6] sm:aspect-[1.75] sm:flex-col">
                <span className="grid size-10 place-items-center rounded-full bg-[#151619] text-white transition-transform duration-300 group-hover:rotate-90">
                  <Plus size={20} />
                </span>
                New course
              </motion.button>
            )}
          </motion.div>
        </section>
      )}

      <section className={cn("mt-9", mine.length > 0 && "mt-11 border-t border-[#E3E5E7] pt-8")}>
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 className="text-[24px] font-medium leading-tight tracking-[-0.045em] sm:text-[27px]">Start with a template</h2>
          <button type="button" onClick={() => setAllTemplates((v) => !v)} aria-expanded={allTemplates} className="min-h-9 shrink-0 text-[14px] text-[#5A5E65] underline-offset-4 hover:text-[#151619] hover:underline">
            {allTemplates ? "Show fewer" : "View all"}
          </button>
        </div>
        <div className={grid}>
          <AnimatePresence initial={false}>
            {COURSE_TEMPLATES.slice(0, allTemplates ? undefined : 3).map((t) => (
              <TemplateTile key={t.id} t={t} onOpen={() => setTemplate(t)} />
            ))}
          </AnimatePresence>
        </div>
      </section>

      <Modal open={naming} onClose={() => setNaming(false)} title="Create a course">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (title.trim()) void create({ title: title.trim(), cover }, "new");
          }}
        >
          <div className="relative aspect-[1.9] overflow-hidden rounded-[14px]">
            <CourseCover cover={cover} title={title.trim() || "Your course"} />
          </div>
          <label className="mt-5 block text-[14px] font-medium">
            Course name
            <input autoFocus className={cn(field, "mt-2 h-12")} value={title} maxLength={100} placeholder="e.g. Photography for beginners" onChange={(e) => setTitle(e.target.value)} />
          </label>
          <p className="mb-2.5 mt-5 text-[14px] font-medium">Cover</p>
          <CoverPicker value={cover} onChange={setCover} />
          <div className="mt-7 flex justify-end gap-2">
            <button type="button" onClick={() => setNaming(false)} className={buttonStyles.secondary}>
              Cancel
            </button>
            <button type="submit" disabled={!title.trim() || busy !== null} className={buttonStyles.primary}>
              {busy === "new" && <Loader2 size={16} className="animate-spin" />} Create course
            </button>
          </div>
        </form>
      </Modal>

      <Modal open={template !== null} onClose={() => setTemplate(null)} title="Course template">
        {template && (
          <>
            <div className="relative aspect-[1.9] overflow-hidden rounded-[14px]">
              <CourseCover cover={template.cover} title={template.title} moving />
            </div>
            <h3 className="mt-5 text-[24px] font-medium tracking-[-0.04em]">{template.title}</h3>
            <p className="mt-1.5 text-[15px] leading-relaxed text-[#696C72]">{template.description}</p>
            <ol className="mt-4">
              {template.lessons.map((l, i) => (
                <li key={l.title} className="flex items-center gap-3 border-b border-[#EDEEF0] py-3 text-[15px]">
                  <span className="grid size-[26px] shrink-0 place-items-center rounded-full border border-[#E3E5E7] text-[13px] tabular-nums">{i + 1}</span>
                  <span className="min-w-0 flex-1">{l.title}</span>
                  <FileText size={16} strokeWidth={1.7} className="text-[#80858C]" />
                </li>
              ))}
            </ol>
            <div className="mt-6 flex justify-end gap-2">
              <button type="button" onClick={() => setTemplate(null)} className={buttonStyles.secondary}>
                Cancel
              </button>
              <button type="button" disabled={busy !== null} onClick={() => create({ template: template.id }, template.id)} className={buttonStyles.primary}>
                {busy === template.id && <Loader2 size={16} className="animate-spin" />} Use template
              </button>
            </div>
          </>
        )}
      </Modal>

      <Modal open={removing !== null} onClose={() => setRemoving(null)} title="Delete course?">
        {removing && (
          <>
            <p className="text-[15px] leading-relaxed text-[#5A5E65]">
              “{removing.title}” and its lessons will be deleted, and it comes off sale. {removing.students > 0 && `${plural(removing.students, "student")} will lose access. `}This can’t be undone.
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <button type="button" onClick={() => setRemoving(null)} className={buttonStyles.secondary}>
                Keep it
              </button>
              <button type="button" disabled={deleting} onClick={() => remove(removing)} className={cn(buttonStyles.primary, "bg-[#A5282F] hover:bg-[#8C2027]")}>
                {deleting && <Loader2 size={16} className="animate-spin" />} Delete course
              </button>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
}
