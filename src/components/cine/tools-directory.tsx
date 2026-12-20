import Link from "next/link";
import { TOOL_DEFINITIONS } from "@/lib/tools-config";
import { Icon, type IconName } from "./icon";

const ICONS: Record<string, IconName> = { Text: "text", Creator: "spark", Business: "calc", Images: "picture", PDF: "file", Marketing: "link", Developer: "screen", Security: "lock" };

/** Every available Kompi tool, grouped by category, in cinematic tiles. */
export function CineToolsDirectory({ only }: { only?: string[] } = {}) {
  const tools = TOOL_DEFINITIONS.filter(t => t.status === "available" && t.publicPath && (!only || only.includes(t.category)));
  const categories = [...new Set(tools.map(t => t.category))];
  return (
    <section className="cx-section cx-directory" id="directory" aria-label="All free tools">
      <div className="cx-shell">
        <nav className="cx-chips" aria-label="Tool categories">
          {categories.map(c => <a key={c} href={`#cat-${c.toLowerCase()}`}><Icon name={ICONS[c] ?? "key"} />{c}</a>)}
        </nav>
        {categories.map(c => (
          <div key={c} id={`cat-${c.toLowerCase()}`} className="cx-dir-group">
            <h2>{c}</h2>
            <div className="cx-grid n3">
              {tools.filter(t => t.category === c).map(t => (
                <Link key={t.id} className="cx-tile link" href={t.publicPath}>
                  <span className="cx-tile-icon"><Icon name={ICONS[c] ?? "key"} /></span>
                  <h3>{t.name}</h3>
                  <p>{t.shortDescription}</p>
                  <span className="cx-more">Open tool <Icon name="right" /></span>
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
