"use client";

import { useState } from "react";
import { Play } from "lucide-react";
import type { EmbedInfo } from "@/lib/card-blocks";
import { cn } from "@/lib/utils";
import { CourseCover } from "./course-cover";

/**
 * A lesson's video or audio. YouTube and Vimeo wait behind the course cover until
 * someone presses play; audio players and TikTok show straight away.
 */
export function LessonVideo({ embed, cover, courseTitle, lessonTitle }: { embed: EmbedInfo; cover: string; courseTitle: string; lessonTitle: string }) {
  const [playing, setPlaying] = useState(false);
  const poster = embed.provider === "youtube" || embed.provider === "vimeo";
  if (poster && !playing)
    return (
      <button type="button" onClick={() => setPlaying(true)} aria-label={`Play ${lessonTitle || "lesson"}`} className="group relative block aspect-video w-full overflow-hidden rounded-[16px] text-left">
        <CourseCover cover={cover} title={courseTitle} />
        <span className="absolute left-1/2 top-1/2 z-[2] grid size-[clamp(48px,9%,76px)] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-[#151619] transition-transform duration-200 group-hover:scale-[1.08] group-active:scale-95" style={{ width: "clamp(48px, 9%, 76px)", height: "auto", aspectRatio: 1 }}>
          <Play className="ml-[6%] size-[34%]" fill="currentColor" strokeWidth={1.5} />
        </span>
      </button>
    );
  return (
    <div className={cn("overflow-hidden rounded-[16px] border border-[#EDEEF0] bg-[#F7F7F8]", embed.provider === "tiktok" && "mx-auto max-w-[325px]")}>
      <iframe
        src={poster ? `${embed.src}?autoplay=1` : embed.src}
        title={lessonTitle || embed.label}
        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
        className="block w-full border-0"
        style={embed.aspect ? { aspectRatio: embed.aspect } : { height: embed.height }}
      />
    </div>
  );
}
