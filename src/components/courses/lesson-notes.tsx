import type { ReactNode } from "react";
import { parseLesson, type Run } from "@/lib/lesson-text";
import { cn } from "@/lib/utils";
import art from "./course-art.module.css";

function Runs({ runs }: { runs: Run[] }) {
  return runs.map((r, i) => {
    // A pasted address reads better without its https://.
    let node: ReactNode = r.href === r.text ? r.text.replace(/^https:\/\//, "").replace(/\/$/, "") : r.text;
    if (r.italic) node = <em>{node}</em>;
    if (r.bold) node = <strong>{node}</strong>;
    if (r.href)
      node = (
        <a href={r.href} target="_blank" rel="noreferrer nofollow">
          {node}
        </a>
      );
    return <span key={i} className="whitespace-pre-line">{node}</span>;
  });
}

/** Lesson notes as students see them. */
export function LessonNotes({ text, className }: { text: string; className?: string }) {
  return (
    <div className={cn(art.notes, className)}>
      {parseLesson(text).map((b, i) => {
        if (b.type === "p") return <p key={i}><Runs runs={b.runs} /></p>;
        if (b.type === "h") return <h3 key={i}><Runs runs={b.runs} /></h3>;
        const items = b.items.map((runs, j) => <li key={j}><Runs runs={runs} /></li>);
        return b.type === "ul" ? <ul key={i}>{items}</ul> : <ol key={i}>{items}</ol>;
      })}
    </div>
  );
}
