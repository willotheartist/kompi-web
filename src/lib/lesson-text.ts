// Lesson notes are stored as plain text with light formatting, so nothing a
// creator types is ever treated as HTML:
//   ## Heading      - bullet      1. numbered      **bold**      _italic_
//   [label](https://…)      a blank line starts a new paragraph
// Older notes are plain paragraphs, which this reads unchanged.

export type Run = { text: string; bold?: boolean; italic?: boolean; href?: string };
type TextBlock<T> = { type: T; runs: Run[] };
type ListBlock<T> = { type: T; items: Run[][] };
export type Block = TextBlock<"p"> | TextBlock<"h"> | ListBlock<"ul"> | ListBlock<"ol">;

const URL_RE = /https:\/\/[^\s<>"]+/g;
const TOKEN = new RegExp(
  [
    /\\([\\*_[\]#\-\d])/.source, // 1: escaped character
    /\[((?:\\.|[^\]\\\n])+)\]\((https:\/\/[^\s)]+)\)/.source, // 2, 3: link
    /(https:\/\/[^\s<>"]+)/.source, // 4: bare address
    /\*\*((?:\\.|[^\\\n])+?)\*\*/.source, // 5: bold
    /(?<![A-Za-z0-9])_((?:\\.|[^\\_\n])+?)_(?![A-Za-z0-9])/.source, // 6: italic
  ].join("|"),
  "g",
);

export function parseRuns(text: string, style: Omit<Run, "text"> = {}): Run[] {
  const out: Run[] = [];
  const push = (t: string, extra: Omit<Run, "text"> = {}) => {
    if (!t) return;
    const run: Run = { text: t, ...style, ...extra };
    const last = out[out.length - 1];
    if (last && !last.bold === !run.bold && !last.italic === !run.italic && last.href === run.href) last.text += t;
    else out.push(run);
  };
  let at = 0;
  for (const m of text.matchAll(TOKEN)) {
    push(text.slice(at, m.index));
    at = m.index + m[0].length;
    if (m[1] !== undefined) push(m[1]);
    else if (m[2] !== undefined) for (const r of parseRuns(m[2], { ...style, href: m[3] })) out.push(r);
    else if (m[4] !== undefined) {
      // Closing punctuation belongs to the sentence, not the address.
      const url = m[4].replace(/[.,;:!?)\]*_]+$/, "");
      if (style.href) push(m[4]);
      else {
        push(url, { href: url });
        push(m[4].slice(url.length));
      }
    } else if (m[5] !== undefined) for (const r of parseRuns(m[5], { ...style, bold: true })) out.push(r);
    else if (m[6] !== undefined) for (const r of parseRuns(m[6], { ...style, italic: true })) out.push(r);
  }
  push(text.slice(at));
  return out;
}

export function parseLesson(text: string): Block[] {
  const out: Block[] = [];
  let para: string[] = [];
  const flush = () => {
    const t = para.join("\n").trim();
    if (t) out.push({ type: "p", runs: parseRuns(t) });
    para = [];
  };
  let gap = true;
  for (const raw of text.replace(/\r\n?/g, "\n").split("\n")) {
    const line = raw.trimEnd();
    const h = line.match(/^#{1,3} +(.+)$/);
    const li = line.match(/^(?:([-•])|\d{1,3}\.) +(.+)$/);
    if (!line.trim()) {
      flush();
      gap = true;
      continue;
    }
    if (h) {
      flush();
      out.push({ type: "h", runs: parseRuns(h[1]) });
    } else if (li) {
      flush();
      const type = li[1] ? "ul" : "ol";
      const last = out[out.length - 1];
      if (last?.type === type && !gap) last.items.push(parseRuns(li[2]));
      else out.push({ type, items: [parseRuns(li[2])] });
    } else para.push(line);
    gap = false;
  }
  flush();
  return out;
}

const escapeRun = (t: string) => {
  // Addresses keep their underscores; everything else is escaped.
  let out = "";
  let at = 0;
  const esc = (s: string) => s.replace(/[\\*[\]]/g, "\\$&").replace(/(?<![A-Za-z0-9])_|_(?![A-Za-z0-9])/g, "\\_");
  for (const m of t.matchAll(URL_RE)) {
    out += esc(t.slice(at, m.index)) + m[0];
    at = m.index + m[0].length;
  }
  return out + esc(t.slice(at));
};

export function runsToText(runs: Run[]): string {
  return runs
    .map((r, i) => {
      if (!r.text) return "";
      const lead = r.text.match(/^\s*/)![0];
      const core = r.text.trim();
      if (!core) return r.text;
      const tail = r.text.slice(lead.length + core.length);
      if (r.href && core === r.href && !r.bold && !r.italic) return r.text;
      // Italic marks only work at word edges, so part-word italics are left plain.
      const before = lead ? "" : (runs[i - 1]?.text.slice(-1) ?? "");
      const after = tail ? "" : (runs[i + 1]?.text[0] ?? "");
      const word = /[A-Za-z0-9]/;
      const wrap = (s: string) => {
        // Marks can't span lines.
        let t = escapeRun(s);
        if (r.italic && (r.bold || r.href || (!word.test(before) && !word.test(after)))) t = `_${t}_`;
        if (r.bold) t = `**${t}**`;
        if (r.href && /^https:\/\//.test(r.href)) t = `[${t}](${r.href.replace(/\)/g, "%29").replace(/\s/g, "%20")})`;
        return t;
      };
      return lead + core.split("\n").map((s) => (s.trim() ? wrap(s) : s)).join("\n") + tail;
    })
    .join("");
}

const oneLine = (runs: Run[]) => runsToText(runs.map((r) => ({ ...r, text: r.text.replace(/\n+/g, " ") }))).trim();
/** Stops ordinary lines that happen to look like a list or heading from becoming one. */
const guard = (line: string) => line.replace(/^(#{1,3} |- )/, "\\$1").replace(/^(\d{1,3}\. )/, "\\$1");

export function blocksToText(blocks: Block[]): string {
  return blocks
    .map((b) => {
      if (b.type === "p") return runsToText(b.runs).split("\n").map((l) => guard(l.trimEnd())).filter(Boolean).join("\n").trim();
      if (b.type === "h") return oneLine(b.runs) && `## ${oneLine(b.runs)}`;
      return b.items.map(oneLine).filter(Boolean).map((t, i) => (b.type === "ul" ? `- ${t}` : `${i + 1}. ${t}`)).join("\n");
    })
    .filter(Boolean)
    .join("\n\n");
}
