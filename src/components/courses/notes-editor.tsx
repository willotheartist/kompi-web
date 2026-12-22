"use client";

import { useEffect, useRef, useState } from "react";
import { Bold, Heading2, Italic, Link2, List, ListOrdered, type LucideIcon } from "lucide-react";
import { toast } from "sonner";
import { blocksToText, parseLesson, type Block, type Run } from "@/lib/lesson-text";
import { buttonStyles } from "@/components/dashboard/ui";
import { cn } from "@/lib/utils";
import { Modal, field } from "./course-ui";
import art from "./course-art.module.css";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function runsToHtml(runs: Run[]) {
  return runs
    .map((r) => {
      let h = esc(r.text).replace(/\n/g, "<br>");
      if (r.italic) h = `<em>${h}</em>`;
      if (r.bold) h = `<strong>${h}</strong>`;
      return r.href ? `<a href="${esc(r.href)}">${h}</a>` : h;
    })
    .join("");
}
function toHtml(text: string) {
  return parseLesson(text)
    .map((b) => (b.type === "p" ? `<p>${runsToHtml(b.runs)}</p>` : b.type === "h" ? `<h3>${runsToHtml(b.runs)}</h3>` : `<${b.type}>${b.items.map((i) => `<li>${runsToHtml(i)}</li>`).join("")}</${b.type}>`))
    .join("");
}

/** Reads what's in the editing area back into blocks. Anything unexpected becomes plain text. */
function readBlocks(root: HTMLElement): Block[] {
  const out: Block[] = [];
  let loose: Run[] = [];
  const add = (runs: Run[], r: Run) => {
    const last = runs[runs.length - 1];
    if (last && !last.bold === !r.bold && !last.italic === !r.italic && last.href === r.href) last.text += r.text;
    else runs.push(r);
  };
  const inline = (node: Node, runs: Run[], style: Omit<Run, "text">) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = (node.textContent ?? "").replace(/[\u00a0\n]/g, " ").replace(/\u200b/g, "");
      if (text) add(runs, { text, ...style });
      return;
    }
    if (!(node instanceof HTMLElement)) return;
    const tag = node.tagName;
    if (tag === "BR") return add(runs, { text: "\n", ...style });
    const next = { ...style };
    if (tag === "B" || tag === "STRONG") next.bold = true;
    if (tag === "I" || tag === "EM") next.italic = true;
    if (tag === "A" && /^https:\/\//.test(node.getAttribute("href") ?? "")) next.href = node.getAttribute("href")!;
    node.childNodes.forEach((n) => inline(n, runs, next));
  };
  const isBlock = (n: Node) => n instanceof HTMLElement && /^(P|DIV|H[1-6]|UL|OL|LI|BLOCKQUOTE)$/.test(n.tagName);
  const flush = () => {
    if (loose.length) out.push({ type: "p", runs: loose });
    loose = [];
  };
  const walk = (parent: Node) => {
    parent.childNodes.forEach((n) => {
      if (!isBlock(n)) return inline(n, loose, {});
      flush();
      const el = n as HTMLElement;
      if (el.tagName === "UL" || el.tagName === "OL") {
        const items = [...el.querySelectorAll("li")].map((li) => {
          const runs: Run[] = [];
          li.childNodes.forEach((c) => !(c instanceof HTMLElement && /^(UL|OL)$/.test(c.tagName)) && inline(c, runs, {}));
          return runs;
        });
        out.push({ type: el.tagName === "UL" ? "ul" : "ol", items });
      } else if (/^H[1-6]$/.test(el.tagName)) {
        const runs: Run[] = [];
        // A heading is already bold.
        el.childNodes.forEach((c) => inline(c, runs, {}));
        out.push({ type: "h", runs: runs.map((r) => ({ ...r, bold: undefined })) });
      } else {
        walk(el);
        flush();
      }
    });
  };
  walk(root);
  flush();
  return out;
}

const TOOLS: { cmd: string; icon: LucideIcon; label: string }[] = [
  { cmd: "bold", icon: Bold, label: "Bold" },
  { cmd: "italic", icon: Italic, label: "Italic" },
  { cmd: "heading", icon: Heading2, label: "Heading" },
  { cmd: "insertUnorderedList", icon: List, label: "Bullet list" },
  { cmd: "insertOrderedList", icon: ListOrdered, label: "Numbered list" },
  { cmd: "link", icon: Link2, label: "Add a link" },
];

/** Formatted lesson notes. Give it a new `key` to load different notes. */
export function NotesEditor({ value, onChange, limit }: { value: string; onChange: (text: string) => void; limit: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const good = useRef("");
  const range = useRef<Range | null>(null);
  const [empty, setEmpty] = useState(!value.trim());
  const [active, setActive] = useState<Record<string, boolean>>({});
  const [linking, setLinking] = useState(false);
  const [url, setUrl] = useState("");

  useEffect(() => {
    const el = ref.current!;
    el.innerHTML = toHtml(value);
    good.current = el.innerHTML;
    document.execCommand("defaultParagraphSeparator", false, "p");
    const onSelect = () => {
      const s = window.getSelection();
      if (!s?.anchorNode || !el.contains(s.anchorNode)) return;
      setActive({
        bold: document.queryCommandState("bold"),
        italic: document.queryCommandState("italic"),
        insertUnorderedList: document.queryCommandState("insertUnorderedList"),
        insertOrderedList: document.queryCommandState("insertOrderedList"),
        heading: document.queryCommandValue("formatBlock") === "h3",
      });
    };
    document.addEventListener("selectionchange", onSelect);
    return () => document.removeEventListener("selectionchange", onSelect);
    // The notes are loaded once; after that this area owns its contents.
  }, []);

  function read() {
    const el = ref.current!;
    const text = blocksToText(readBlocks(el));
    if (text.length > limit) {
      el.innerHTML = good.current;
      toast.error(`Notes can be up to ${limit.toLocaleString("en-GB")} characters.`);
      return;
    }
    good.current = el.innerHTML;
    setEmpty(!text && !el.querySelector("li, h3"));
    onChange(text);
  }

  function run(cmd: string) {
    const el = ref.current!;
    if (cmd === "link") {
      const s = window.getSelection();
      range.current = s?.rangeCount && el.contains(s.anchorNode) ? s.getRangeAt(0).cloneRange() : null;
      setUrl("");
      setLinking(true);
      return;
    }
    el.focus();
    if (cmd === "heading") document.execCommand("formatBlock", false, active.heading ? "p" : "h3");
    else document.execCommand(cmd);
    read();
  }

  function addLink() {
    const href = /^https?:\/\//i.test(url.trim()) ? url.trim().replace(/^http:/i, "https:") : `https://${url.trim()}`;
    try {
      new URL(href);
    } catch {
      toast.error("That doesn't look like a web address.");
      return;
    }
    setLinking(false);
    // Wait for the dialog to hand focus back before touching the selection.
    window.setTimeout(() => {
      const el = ref.current;
      if (!el) return;
      el.focus();
      const s = window.getSelection()!;
      if (range.current) {
        s.removeAllRanges();
        s.addRange(range.current);
      }
      if (s.isCollapsed) document.execCommand("insertHTML", false, `<a href="${esc(href)}">${esc(href)}</a>&nbsp;`);
      else document.execCommand("createLink", false, href);
      read();
    }, 60);
  }

  return (
    <div>
      <div className="sticky top-16 z-10 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-[#E3E5E7] bg-white pb-2.5 pt-5">
        <h3 className="text-[19px] font-medium tracking-[-0.035em]">Lesson notes</h3>
        <div role="toolbar" aria-label="Formatting" className="-mr-1 flex items-center">
          {TOOLS.map((t) => (
            <button key={t.cmd} type="button" title={t.label} aria-label={t.label} aria-pressed={active[t.cmd] ?? false} onMouseDown={(e) => e.preventDefault()} onClick={() => run(t.cmd)} className={cn(buttonStyles.icon, active[t.cmd] && "bg-[#FBE4FA] text-[#151619] hover:bg-[#FBE4FA]")}>
              <t.icon size={17} strokeWidth={1.8} />
            </button>
          ))}
        </div>
      </div>
      <div
        ref={ref}
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-multiline
        aria-label="Lesson notes"
        data-empty={empty}
        data-placeholder="Write your lesson notes…"
        className={cn(art.notes, art.write, "relative min-h-[180px] cursor-text py-5 outline-none")}
        onInput={read}
        onPaste={(e) => {
          e.preventDefault();
          document.execCommand("insertText", false, e.clipboardData.getData("text/plain").slice(0, limit));
        }}
        onDrop={(e) => e.preventDefault()}
      />
      <p className="border-t border-[#E3E5E7] pt-3 text-right text-[13px] tabular-nums text-[#80858C]">
        {value.length.toLocaleString("en-GB")} / {limit.toLocaleString("en-GB")}
      </p>
      <Modal open={linking} onClose={() => setLinking(false)} title="Add a link" className="sm:max-w-[420px]">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            e.stopPropagation();
            if (url.trim()) addLink();
          }}
        >
          <label className="block text-[14px] font-medium">
            Web address
            <input autoFocus inputMode="url" className={cn(field, "mt-2 h-12")} value={url} placeholder="example.com" maxLength={500} onChange={(e) => setUrl(e.target.value)} />
          </label>
          <div className="mt-6 flex justify-end gap-2">
            <button type="button" onClick={() => setLinking(false)} className={buttonStyles.secondary}>
              Cancel
            </button>
            <button type="submit" disabled={!url.trim()} className={buttonStyles.primary}>
              Add link
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
