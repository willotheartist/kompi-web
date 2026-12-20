import type { ReactNode } from "react";
import { TOOLS, type ToolData } from "@/content/tools/data";
import { MarketingPage, marketingMetadata } from "./page-kit";
import type { MarketingPageData } from "./page-types";

const APP = "https://app.kompi.app";

export function toolName(t: ToolData) {
  return t.title.split(" · ")[0].replace(/^Free /, "").replace(/^./, c => c.toUpperCase());
}

/** Lower-case a tool name for use mid-sentence, keeping acronyms and brands. */
function lower(name: string) {
  return /^(UTM|JSON|PDF|TikTok|YouTube|Instagram|WhatsApp)\b/.test(name) ? name : name[0].toLowerCase() + name.slice(1);
}

function toolPageData(slug: string): MarketingPageData {
  const t = TOOLS[slug];
  const name = toolName(t);
  const path = `/tools/${slug}`;
  return {
    path,
    title: t.title,
    description: t.desc,
    crumbs: [{ name: "Kompi", href: "/" }, { name: "Free tools", href: "/tools" }, { name, href: path }],
    product: { name: `Kompi ${name}`, category: "UtilitiesApplication" },
    updated: "2026-12-20",
    hero: {
      kicker: `Free tool · ${t.cat}`,
      title: t.h,
      intro: t.intro,
      primary: { label: `Use the ${lower(name)}`, href: "#tool" },
      secondary: { label: "Browse all tools", href: "/tools" },
      art: t.art,
      points: t.points,
    },
    sections: [
      { type: "prose", kicker: "About this tool", heading: `What the ${lower(name)} does.`, body: t.why },
      { type: "prose", kicker: "Good to know", heading: t.deep.heading, body: t.deep.body },
      { type: "steps", kicker: "How to use it", heading: `How to use the ${lower(name)}.`, steps: t.steps.map(([title, text]) => ({ title, text })) },
      { type: "features", kicker: "Use cases", heading: "Who it's for.", tone: "fog", items: t.uses.map(([icon, title, text]) => ({ icon, title, text })) },
      { type: "prose", kicker: "Tips", heading: "Get better results.", body: [`A few habits that help you get more from the ${lower(name)}.`], bullets: t.tips },
      {
        type: "split", kicker: "Part of Kompi", heading: "Keep your tools one click away.",
        body: ["Create a free Kompi account to pin this tool to your dashboard, next to your link in bio Card, QR codes and short links."],
        bullets: ["Free plan, no card needed", "23 free tools in one place", "Cards, QR codes and short links in the same dashboard"],
        art: "pass", tone: "lime", cta: { label: "Create a free account", href: `${APP}/signup` },
      },
      { type: "faq", heading: `${name} FAQs`, items: t.faqs },
      {
        type: "related", heading: "More free tools",
        links: t.related.filter(r => TOOLS[r]).map(r => ({ title: toolName(TOOLS[r]), text: TOOLS[r].desc.split(". ")[0] + ".", href: `/tools/${r}`, art: TOOLS[r].art })),
      },
    ],
    finale: { line1: "Small tools.", line2: "Useful every", word: "day.", cta: "Create a free account" },
  };
}

export function toolMetadata(slug: string) {
  return marketingMetadata(toolPageData(slug));
}

/** A cinematic tool page: hero, the working tool on a stage, then long-form help. */
export function ToolPage({ slug, children }: { slug: string; children: ReactNode }) {
  return (
    <MarketingPage page={toolPageData(slug)}>
      <section className="cx-tool-stage" id="tool" aria-label={`${toolName(TOOLS[slug])} tool`}>
        <div className="cx-shell"><div className="cx-tool-card">{children}</div></div>
      </section>
    </MarketingPage>
  );
}
