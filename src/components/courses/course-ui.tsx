"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { AnimatePresence, motion } from "framer-motion";
import { Ellipsis, Upload, X, type LucideIcon } from "lucide-react";
import { EASE, buttonStyles } from "@/components/dashboard/ui";
import { COURSE_COVERS, COVER_IDS, isPresetCover } from "@/lib/course-covers";
import { cn } from "@/lib/utils";
import { CourseCover } from "./course-cover";

export const field =
  "block w-full rounded-[10px] border border-[#DADCE0] bg-white px-3.5 text-[16px] font-normal text-[#151619] outline-none transition-colors placeholder:text-[#8A9099] hover:border-[#C2C5CA] focus:border-[#151619]";

export const plural = (n: number, word: string) => `${n.toLocaleString("en-GB")} ${word}${n === 1 ? "" : "s"}`;

export function Modal({ open, onClose, title, children, className, bodyClassName, header }: { open: boolean; onClose: () => void; title: string; children: ReactNode; className?: string; bodyClassName?: string; header?: ReactNode }) {
  return (
    <Dialog.Root open={open} onOpenChange={(v) => !v && onClose()}>
      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild forceMount>
              <motion.div className="fixed inset-0 z-[70] bg-[#151619]/40" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }} />
            </Dialog.Overlay>
            <div className="pointer-events-none fixed inset-0 z-[71] grid place-items-end sm:place-items-center sm:p-5">
              <Dialog.Content asChild forceMount aria-describedby={undefined}>
                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  transition={{ duration: 0.28, ease: EASE }}
                  className={cn("pointer-events-auto flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-[20px] border border-[#E3E5E7] bg-white text-[#151619] outline-none sm:max-w-[500px] sm:rounded-[20px]", className)}
                >
                  <div className="flex shrink-0 items-center justify-between gap-4 border-b border-[#EDEEF0] py-3 pl-5 pr-3">
                    <Dialog.Title className="truncate text-[17px] font-medium tracking-[-0.02em]">{title}</Dialog.Title>
                    <div className="flex items-center gap-1">
                      {header}
                      <Dialog.Close aria-label="Close" className={buttonStyles.icon}>
                        <X size={18} />
                      </Dialog.Close>
                    </div>
                  </div>
                  <div className={cn("min-h-0 overflow-y-auto overscroll-contain p-5", bodyClassName)}>{children}</div>
                </motion.div>
              </Dialog.Content>
            </div>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}

export type MenuItem = { label: string; icon: LucideIcon; onSelect: () => void; danger?: boolean; disabled?: boolean };

/** A "more options" button with a small list under it. */
export function MoreMenu({ label, items, className }: { label: string; items: MenuItem[]; className?: string }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    root.current?.querySelector<HTMLButtonElement>("[role=menuitem]:not(:disabled)")?.focus();
    const away = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);
  function onKey(e: React.KeyboardEvent) {
    if (!open) return;
    if (e.key === "Escape") {
      setOpen(false);
      root.current?.querySelector<HTMLButtonElement>("[aria-haspopup]")?.focus();
    }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const all = [...(root.current?.querySelectorAll<HTMLButtonElement>("[role=menuitem]:not(:disabled)") ?? [])];
      const i = all.indexOf(document.activeElement as HTMLButtonElement);
      all[(i + (e.key === "ArrowDown" ? 1 : -1) + all.length) % all.length]?.focus();
    }
  }
  return (
    <div ref={root} className="relative" onKeyDown={onKey}>
      <button type="button" aria-label={label} title={label} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((v) => !v)} className={cn(buttonStyles.icon, className)}>
        <Ellipsis size={18} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            aria-label={label}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: EASE }}
            className="absolute right-0 top-full z-20 mt-1.5 w-max min-w-[200px] rounded-[13px] border border-[#DADCE0] bg-white p-1.5"
          >
            {items.map((it) => (
              <button
                key={it.label}
                type="button"
                role="menuitem"
                disabled={it.disabled}
                onClick={() => {
                  setOpen(false);
                  it.onSelect();
                }}
                className={cn("flex h-10 w-full items-center gap-2.5 rounded-[9px] px-2.5 text-left text-[14.5px] outline-none transition-colors hover:bg-[#F3F4F5] focus-visible:bg-[#F3F4F5] disabled:opacity-40", it.danger ? "text-[#A5282F]" : "text-[#3C4045]")}
              >
                <it.icon size={16} strokeWidth={1.8} /> {it.label}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function Switch({ checked, onChange, children, className }: { checked: boolean; onChange: (v: boolean) => void; children: ReactNode; className?: string }) {
  return (
    <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className={cn("flex items-center gap-2.5 text-left text-[14px] text-[#151619]", className)}>
      {children}
      <span className={cn("flex h-[22px] w-9 shrink-0 items-center rounded-full p-[3px] transition-colors duration-200", checked ? "bg-[#151619]" : "bg-[#C6C8CC]")}>
        <span className={cn("size-4 rounded-full bg-white transition-transform duration-200", checked && "translate-x-[14px]")} />
      </span>
    </button>
  );
}

/** Shrinks an uploaded cover in the browser so it stays light. */
async function readCoverFile(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1200 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d")!;
  // Transparent images would otherwise turn black as a JPEG.
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.8);
}

export function CoverPicker({ value, onChange, onError }: { value: string; onChange: (cover: string) => void; onError?: (message: string) => void }) {
  const swatch = "group relative aspect-[1.48] overflow-hidden rounded-[9px] outline-2 outline-offset-2 transition-[outline-color]";
  return (
    <div className="grid grid-cols-5 gap-2.5">
      {COVER_IDS.map((id) => (
        <button key={id} type="button" aria-label={`${COURSE_COVERS[id].label} cover`} title={COURSE_COVERS[id].label} aria-pressed={value === id} onClick={() => onChange(id)} className={cn(swatch, value === id ? "outline-[#151619]" : "outline-transparent hover:outline-[#C2C5CA]")}>
          <CourseCover cover={id} />
        </button>
      ))}
      {onError && (
        <label className={cn(swatch, "grid cursor-pointer place-items-center border border-dashed border-[#C2C5CA] bg-white text-[#5A5E65] focus-within:outline-[#151619] hover:border-[#80858C] hover:text-[#151619]", !isPresetCover(value) ? "outline-[#151619]" : "outline-transparent")} title="Upload your own">
          {!isPresetCover(value) && <CourseCover cover={value} />}
          <span className={cn("relative grid size-8 place-items-center rounded-full", isPresetCover(value) ? "sm:-translate-y-2" : "bg-white")}>
            <Upload size={16} />
          </span>
          {isPresetCover(value) && <span className="absolute inset-x-0 bottom-[9%] hidden text-center text-[12px] font-medium sm:block">Upload</span>}
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            aria-label="Upload your own cover"
            className="sr-only"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (!file) return;
              try {
                if (!/^image\/(png|jpeg|webp)$/.test(file.type)) throw new Error();
                onChange(await readCoverFile(file));
              } catch {
                onError("Choose a JPG, PNG or WebP image.");
              }
            }}
          />
        </label>
      )}
    </div>
  );
}
