"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronsUpDown, Loader2, Users } from "lucide-react";
import { useWorkspaceSummary } from "./use-workspace-summary";
import { cn } from "@/lib/utils";

/** Lets people on more than one workspace move between them. Hidden for everyone else. */
export function WorkspaceSwitcher({ collapsed }: { collapsed: boolean }) {
  const summary = useWorkspaceSummary();
  const [open, setOpen] = useState(false);
  const [switching, setSwitching] = useState<string | null>(null);
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const list = summary?.workspaces ?? [];
  if (list.length < 2) return null;
  const current = list.find((w) => w.id === summary?.workspaceId);
  const initial = (current?.name ?? "W").slice(0, 1).toUpperCase();

  async function pick(id: string) {
    if (id === summary?.workspaceId) return setOpen(false);
    setSwitching(id);
    const res = await fetch("/api/workspaces/active", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ workspaceId: id }) });
    if (res.ok) window.location.assign("/dashboard");
    else setSwitching(null);
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        title={collapsed ? current?.name : undefined}
        onClick={() => setOpen((o) => !o)}
        className={cn("flex h-11 w-full items-center gap-2.5 rounded-[10px] border border-[#E3E5E7] bg-white text-left transition-colors hover:border-[#CDD1D7]", collapsed ? "justify-center px-0" : "px-2.5")}
      >
        <span className="grid size-6 shrink-0 place-items-center rounded-[7px] bg-[#151619] text-[12px] font-semibold text-white">{initial}</span>
        {!collapsed && (
          <>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[14px] font-medium text-[#151619]">{current?.name ?? "Workspace"}</span>
              <span className="block text-[11.5px] text-[#80858C]">{current?.own ? "Your workspace" : "Team workspace"}</span>
            </span>
            <ChevronsUpDown size={15} className="shrink-0 text-[#A2A6AC]" />
          </>
        )}
      </button>
      <AnimatePresence>
        {open && (
          <motion.ul
            role="listbox"
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.16 }}
            className={cn("absolute z-50 mt-1.5 grid gap-0.5 rounded-[12px] border border-[#E3E5E7] bg-white p-1.5", collapsed ? "left-0 w-[240px]" : "inset-x-0")}
          >
            {list.map((w) => (
              <li key={w.id}>
                <button type="button" role="option" aria-selected={w.id === summary?.workspaceId} onClick={() => pick(w.id)} className="flex w-full items-center gap-2.5 rounded-[9px] px-2 py-2 text-left transition-colors hover:bg-[#F3F4F5]">
                  <span className="grid size-6 shrink-0 place-items-center rounded-[7px] border border-[#E3E5E7] text-[12px] font-semibold text-[#3C4045]">{w.name.slice(0, 1).toUpperCase()}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13.5px] font-medium text-[#151619]">{w.name}</span>
                    <span className="flex items-center gap-1 text-[11.5px] text-[#80858C]">{w.own ? "Yours" : <><Users size={11} /> Team</>}</span>
                  </span>
                  {switching === w.id ? <Loader2 size={15} className="animate-spin text-[#80858C]" /> : w.id === summary?.workspaceId ? <Check size={15} className="text-[#151619]" /> : null}
                </button>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
