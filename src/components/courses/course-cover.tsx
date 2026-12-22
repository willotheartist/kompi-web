import { COURSE_COVERS, isPresetCover, readCover } from "@/lib/course-covers";
import { cn } from "@/lib/utils";
import art from "./course-art.module.css";

/** Course artwork filling its (positioned) parent, with the course name set into it if given. */
export function CourseCover({ cover, title, moving, className }: { cover: string; title?: string; moving?: boolean; className?: string }) {
  const c = readCover(cover);
  const preset = isPresetCover(c) ? COURSE_COVERS[c] : null;
  const kind = preset?.kind ?? "photo";
  const src = preset ? `/course-art/${moving && (c === "knot" || c === "scene") ? `${c}-loop` : c}.webp` : c;
  return (
    <div
      aria-hidden
      data-cover={preset ? c : "upload"}
      className={cn(art.cover, art[kind], (preset?.dark ?? true) && art.dark, title && art.titled, className)}
      style={{ background: preset?.bg ?? "#3C4045" }}
    >
      <img src={src} alt="" draggable={false} />
      {title && <span className={cn(art.title, title.length > 34 && art.long)}>{title}</span>}
    </div>
  );
}
