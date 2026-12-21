"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import { ArrowUpRight, BookOpen, GraduationCap, Loader2, Plus, ShoppingBag, Users } from "lucide-react";
import { EASE, EmptyState, PageHeader, buttonStyles } from "@/components/dashboard/ui";
import { cn } from "@/lib/utils";

type Course = { id: string; title: string; description: string | null; lessons: number; students: number; live: boolean; updatedAt: string };

const field = "block h-11 w-full rounded-[10px] border border-[#E3E5E7] bg-white px-3 text-[15px] text-[#151619] outline-none transition-colors placeholder:text-[#A2A6AC] focus:border-[#80858C]";

function NewCourse({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [busy, setBusy] = useState(false);
  async function create(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setBusy(true);
    try {
      const res = await fetch("/api/courses", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Couldn't create the course.");
      router.push(`/dashboard/earn/courses/${data.id}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Couldn't create the course.");
      setBusy(false);
    }
  }
  return (
    <motion.form
      onSubmit={create}
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: 0.3, ease: EASE }}
      className="overflow-hidden"
    >
      <div className="mb-6 flex flex-col gap-3 rounded-[16px] border border-[#E3E5E7] bg-white p-5 sm:flex-row sm:items-end">
        <label className="min-w-0 flex-1 text-[13px] font-medium text-[#3C4045]">
          Course name
          <input autoFocus className={cn(field, "mt-1.5")} value={title} maxLength={100} placeholder="e.g. Photography for beginners" onChange={(e) => setTitle(e.target.value)} />
        </label>
        <div className="flex gap-2">
          <button type="button" onClick={onClose} className={buttonStyles.secondary}>
            Cancel
          </button>
          <button type="submit" disabled={!title.trim() || busy} className={buttonStyles.primary}>
            {busy ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />} Create course
          </button>
        </div>
      </div>
    </motion.form>
  );
}

export function CoursesClient({ courses }: { courses: Course[] }) {
  const [adding, setAdding] = useState(false);
  return (
    <div>
      <PageHeader
        eyebrow="Earn"
        icon={GraduationCap}
        title="Teach what you know."
        description="Build a course from video and written lessons, then sell it or give it away from your Card. Buyers get in with the link in their order email."
        actions={
          courses.length > 0 && !adding ? (
            <button type="button" onClick={() => setAdding(true)} className={buttonStyles.primary}>
              <Plus size={16} /> New course
            </button>
          ) : null
        }
      />

      <AnimatePresence initial={false}>{adding && <NewCourse onClose={() => setAdding(false)} />}</AnimatePresence>

      {courses.length === 0 && !adding ? (
        <EmptyState
          icon={GraduationCap}
          title="Create your first course"
          action={
            <button type="button" onClick={() => setAdding(true)} className={buttonStyles.primary}>
              <Plus size={16} /> New course
            </button>
          }
        >
          Add lessons with a video and notes, mark a few as free previews, then put it on sale. Kompi handles payment and access.
        </EmptyState>
      ) : (
        <motion.ul initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.05 } } }} className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {courses.map((c) => (
            <motion.li key={c.id} variants={{ hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: EASE } } }}>
              <Link href={`/dashboard/earn/courses/${c.id}`} className="group flex h-full flex-col rounded-[16px] border border-[#E3E5E7] bg-white p-5 transition-colors hover:border-[#CDD1D7]">
                <div className="flex items-start justify-between gap-3">
                  <span className="grid size-11 place-items-center rounded-[12px] border border-[#E9EBEE] bg-[#F8F9FA] text-[#5A5E65] transition-transform duration-300 group-hover:-rotate-6">
                    <GraduationCap size={21} strokeWidth={1.7} />
                  </span>
                  <span className={cn("inline-flex h-7 items-center gap-1.5 rounded-full border px-2.5 text-[12px] font-medium", c.live ? "border-[#CDEBD8] bg-[#F1FAF4] text-[#1E7A45]" : "border-[#E3E5E7] text-[#696C72]")}>
                    <span className={cn("size-1.5 rounded-full", c.live ? "bg-[#21A35A]" : "bg-[#A2A6AC]")} />
                    {c.live ? "On sale" : "Not on sale"}
                  </span>
                </div>
                <h2 className="mt-4 text-[17px] font-medium tracking-[-0.02em] text-[#151619]">{c.title}</h2>
                <p className="mt-1 line-clamp-2 min-h-[2.6em] text-[14px] leading-snug text-[#80858C]">{c.description || "No description yet."}</p>
                <div className="mt-5 flex items-center gap-4 border-t border-[#EDEEF0] pt-4 text-[13px] text-[#5A5E65]">
                  <span className="flex items-center gap-1.5">
                    <BookOpen size={15} className="text-[#A2A6AC]" /> {c.lessons} {c.lessons === 1 ? "lesson" : "lessons"}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Users size={15} className="text-[#A2A6AC]" /> {c.students} {c.students === 1 ? "student" : "students"}
                  </span>
                  <ArrowUpRight size={17} className="ml-auto text-[#A2A6AC] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#151619]" />
                </div>
              </Link>
            </motion.li>
          ))}
        </motion.ul>
      )}

      {courses.length > 0 && (
        <p className="mt-6 flex items-center gap-2 text-[13px] text-[#80858C]">
          <ShoppingBag size={15} /> Courses are sold as products, so sales show in{" "}
          <Link href="/dashboard/earn/orders" className="font-medium text-[#151619] underline decoration-[#C9CCD1] underline-offset-2">
            Orders
          </Link>
          .
        </p>
      )}
    </div>
  );
}
