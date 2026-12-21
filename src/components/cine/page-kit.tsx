import type { Metadata } from "next";
import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { getPlanLimits, PLANS } from "@/lib/plan-limits";
import { Icon } from "./icon";
import { Reveal } from "./reveal";
import { Finale, SiteFooter } from "./site-footer";
import { APP } from "./site-links";
import type { Cta, MarketingPageData, Section } from "./page-types";
import "./cine.css";
import "./page-kit.css";

const SITE = "https://kompi.app";
const LOOPS = ["camera", "chain", "key", "mic", "pass", "qr", "scene", "shop", "stats", "vinyl"];
const PHOTOS = ["theo", "nico", "maya", "jules", "friends", "red", "muse", "look", "party", "lights", "serve", "cover"];

/** Inline [label](href) links and **bold** inside copy strings. */
export function rich(text: string): ReactNode {
  const parts = text.split(/(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link) return link[2].startsWith("/") ? <Link key={i} href={link[2]}>{link[1]}</Link> : <a key={i} href={link[2]}>{link[1]}</a>;
    const bold = part.match(/^\*\*([^*]+)\*\*$/);
    if (bold) return <strong key={i}>{bold[1]}</strong>;
    return <Fragment key={i}>{part}</Fragment>;
  });
}

function plain(text: string) {
  return text.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/\*\*/g, "");
}

function CtaLink({ cta, className }: { cta: Cta; className: string }) {
  return cta.href.startsWith("/") && !cta.href.startsWith("//")
    ? <Link className={className} href={cta.href}>{cta.label}<Icon name="right" /></Link>
    : <a className={className} href={cta.href}>{cta.label}<Icon name="right" /></a>;
}

/** An asset name from public/customers-site/assets, or a full path. */
function Art({ name, alt = "", className }: { name: string; alt?: string; className?: string }) {
  const src = name.startsWith("/") ? name : `/customers-site/assets/${LOOPS.includes(name) ? `${name}-loop` : name}.webp`;
  const photo = name.startsWith("/") || PHOTOS.includes(name) || name.startsWith("still-");
  return <img className={`${className ?? ""} ${photo ? "photo" : "object"}`} src={src} alt={alt} loading="lazy" decoding="async" />;
}

export function marketingMetadata(page: MarketingPageData): Metadata {
  const url = SITE + page.path;
  const image = page.hero.film ? `${SITE}${page.hero.film}/wide.webp` : `${SITE}/kompicollage.png`;
  return {
    title: { absolute: page.title },
    description: page.description,
    alternates: { canonical: url },
    openGraph: { type: "website", siteName: "Kompi", url, title: page.title, description: page.description, images: [image] },
    twitter: { card: "summary_large_image", title: page.title, description: page.description, images: [image] },
  };
}

function schema(page: MarketingPageData) {
  const url = SITE + page.path;
  const graph: Record<string, unknown>[] = [
    { "@type": "WebPage", "@id": url, url, name: page.title, description: page.description, isPartOf: { "@id": `${SITE}/#website` }, ...(page.updated ? { dateModified: page.updated } : {}) },
    { "@type": "WebSite", "@id": `${SITE}/#website`, url: SITE, name: "Kompi", publisher: { "@id": `${SITE}/#org` } },
    { "@type": "Organization", "@id": `${SITE}/#org`, name: "Kompi", url: SITE, logo: `${SITE}/customers-site/assets/mark.svg`, legalName: "WALL AND 5TH LTD" },
    { "@type": "BreadcrumbList", itemListElement: page.crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: SITE + c.href })) },
  ];
  const faq = page.sections.find(s => s.type === "faq");
  if (faq && faq.type === "faq") graph.push({ "@type": "FAQPage", mainEntity: faq.items.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: plain(a) } })) });
  const steps = page.sections.find(s => s.type === "steps");
  if (steps && steps.type === "steps") graph.push({ "@type": "HowTo", name: plain(steps.heading), step: steps.steps.map((s, i) => ({ "@type": "HowToStep", position: i + 1, name: s.title, text: plain(s.text) })) });
  if (page.product) graph.push({ "@type": "SoftwareApplication", name: page.product.name, applicationCategory: page.product.category, operatingSystem: "Web", url, offers: { "@type": "Offer", price: "0", priceCurrency: "GBP" }, publisher: { "@id": `${SITE}/#org` } });
  return { "@context": "https://schema.org", "@graph": graph };
}

function Heading({ kicker, heading, intro, id }: { kicker?: string; heading: string; intro?: string; id: string }) {
  return (
    <div className="cx-head">
      {kicker && <p className="cx-kicker">{kicker}</p>}
      <h2 id={id}>{rich(heading)}</h2>
      {intro && <p className="cx-lede">{rich(intro)}</p>}
    </div>
  );
}

function SectionView({ s, i }: { s: Section; i: number }) {
  const id = ("id" in s && s.id) || `s${i}`;
  switch (s.type) {
    case "prose":
      return (
        <section className="cx-section cx-prose" aria-labelledby={id}>
          <div className="cx-shell cx-prose-grid">
            <Reveal><div>{s.kicker && <p className="cx-kicker">{s.kicker}</p>}<h2 id={id}>{rich(s.heading)}</h2></div></Reveal>
            <Reveal delay={1}>
              <div className="cx-copy">
                {s.body.map((p, j) => <p key={j}>{rich(p)}</p>)}
                {s.bullets && <ul className="cx-ticks">{s.bullets.map((b, j) => <li key={j}><Icon name="check" /><span>{rich(b)}</span></li>)}</ul>}
                {s.aside && <aside className="cx-aside"><h3>{s.aside.title}</h3><ul>{s.aside.items.map((b, j) => <li key={j}>{rich(b)}</li>)}</ul></aside>}
              </div>
            </Reveal>
          </div>
        </section>
      );
    case "features":
      return (
        <section className={`cx-section cx-features tone-${s.tone ?? "fog"}`} aria-labelledby={id}>
          <div className="cx-shell">
            <Reveal><Heading kicker={s.kicker} heading={s.heading} intro={s.intro} id={id} /></Reveal>
            <div className={`cx-grid n${Math.min(s.items.length, 4)}`}>
              {s.items.map((f, j) => {
                const inner = (
                  <>
                    {f.art ? <Art name={f.art} className="cx-tile-art" /> : f.icon && <span className="cx-tile-icon"><Icon name={f.icon} /></span>}
                    <h3>{f.title}</h3>
                    <p>{rich(f.text)}</p>
                    {f.href && <span className="cx-more">Learn more <Icon name="right" /></span>}
                  </>
                );
                return (
                  <Reveal key={j} delay={j % 4}>
                    {f.href ? <Link className="cx-tile link" href={f.href}>{inner}</Link> : <div className="cx-tile">{inner}</div>}
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>
      );
    case "steps":
      return (
        <section className="cx-section cx-steps" aria-labelledby={id}>
          <div className="cx-shell">
            <Reveal><Heading kicker={s.kicker} heading={s.heading} intro={s.intro} id={id} /></Reveal>
            <ol>
              {s.steps.map((st, j) => (
                <Reveal key={j} delay={j % 4}><li><span className="cx-num">{String(j + 1).padStart(2, "0")}</span><h3>{st.title}</h3><p>{rich(st.text)}</p></li></Reveal>
              ))}
            </ol>
          </div>
        </section>
      );
    case "split":
      return (
        <section className={`cx-section cx-split tone-${s.tone ?? "white"}${s.reverse ? " reverse" : ""}`} aria-labelledby={id}>
          <div className="cx-shell cx-split-grid">
            <Reveal className="cx-split-art"><Art name={s.art} /></Reveal>
            <Reveal delay={1}>
              <div className="cx-split-copy">
                {s.kicker && <p className="cx-kicker">{s.kicker}</p>}
                <h2 id={id}>{rich(s.heading)}</h2>
                {s.body.map((p, j) => <p key={j}>{rich(p)}</p>)}
                {s.bullets && <ul className="cx-ticks">{s.bullets.map((b, j) => <li key={j}><Icon name="check" /><span>{rich(b)}</span></li>)}</ul>}
                {s.cta && <CtaLink cta={s.cta} className="cx-btn" />}
              </div>
            </Reveal>
          </div>
        </section>
      );
    case "compare":
      return (
        <section className="cx-section cx-compare" aria-labelledby={id}>
          <div className="cx-shell">
            <Reveal><Heading kicker={s.kicker} heading={s.heading} intro={s.intro} id={id} /></Reveal>
            <Reveal delay={1}>
              <div className="cx-table-wrap">
                <table>
                  <thead><tr>{s.columns.map((c, j) => <th key={j} scope="col">{c}</th>)}</tr></thead>
                  <tbody>{s.rows.map((r, j) => <tr key={j}>{r.map((c, k) => k === 0 ? <th key={k} scope="row">{rich(c)}</th> : <td key={k}>{c === "yes" ? <Icon name="check" /> : c === "no" ? <span className="cx-no">–</span> : rich(c)}</td>)}</tr>)}</tbody>
                </table>
              </div>
              {s.note && <p className="cx-note">{rich(s.note)}</p>}
            </Reveal>
          </div>
        </section>
      );
    case "stats":
      return (
        <section className="cx-section cx-stats">
          <div className="cx-shell cx-stat-row">
            {s.items.map((st, j) => <Reveal key={j} delay={j}><div><strong>{st.value}</strong><span>{st.label}</span></div></Reveal>)}
          </div>
        </section>
      );
    case "plans":
      return (
        <section className="cx-section cx-plans" aria-labelledby={id}>
          <div className="cx-shell">
            {s.hideHeading
              ? <h2 id={id} className="cx-sr">{s.heading}</h2>
              : <Reveal><Heading heading={s.heading} intro={s.intro} id={id} /></Reveal>}
            <div className="cx-plan-grid">
              {PLANS.map((p, j) => {
                const l = getPlanLimits(p.id);
                const items = [
                  `${l.kCards} Kompi Card${l.kCards > 1 ? "s" : ""}`,
                  `${l.krCodes.toLocaleString("en-GB")} saved QR codes`,
                  `${l.links.toLocaleString("en-GB")} short links`,
                  p.id === "FREE" ? "5% fee on store sales" : "0% Kompi fee on store sales",
                  p.id === "FREE" ? "Kompi credit on your Card" : "Remove the Kompi credit",
                  "Card views and link analytics",
                  "PNG, SVG and PDF QR downloads",
                ];
                return (
                  <Reveal key={p.id} delay={j}>
                    <article className={`cx-plan${p.id === "CREATOR" ? " featured" : ""}`}>
                      <h3>{p.name}</h3>
                      <div className="cx-price">{p.price ? `£${p.price}` : "£0"}<span> / month</span></div>
                      <p>{p.description}</p>
                      <a className={`cx-btn${p.id === "CREATOR" ? " lime" : ""}`} href={p.id === "FREE" ? `${APP}/signup` : `${APP}/signup?callbackUrl=${encodeURIComponent("/dashboard/settings/billing")}`}>{p.id === "FREE" ? "Start free" : `Choose ${p.name}`}</a>
                      <ul>{items.map(it => <li key={it}><Icon name="check" />{it}</li>)}</ul>
                    </article>
                  </Reveal>
                );
              })}
            </div>
            {s.hideHeading && s.intro && <p className="cx-plan-note">{rich(s.intro)}</p>}
          </div>
        </section>
      );
    case "faq":
      return (
        <section className="cx-section cx-faq" aria-labelledby={id} id="faq">
          <div className="cx-shell cx-faq-grid">
            <div><h2 id={id}>{s.heading}</h2><Link className="cx-minor" href="/support">Get support</Link></div>
            <div className="cx-answers">
              {s.items.map(([q, a], j) => <details key={j}><summary>{q}<Icon name="plus" /></summary><p>{rich(a)}</p></details>)}
            </div>
          </div>
        </section>
      );
    case "related":
      return (
        <section className="cx-section cx-related" aria-labelledby={id}>
          <div className="cx-shell">
            <Reveal><Heading heading={s.heading} id={id} /></Reveal>
            <div className="cx-grid n3">
              {s.links.map((l, j) => (
                <Reveal key={j} delay={j % 3}>
                  <Link className="cx-tile link" href={l.href}>
                    {l.art && <Art name={l.art} className="cx-tile-art" />}
                    <h3>{l.title}</h3><p>{l.text}</p><span className="cx-more">Read more <Icon name="right" /></span>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      );
  }
}

/** A full cinematic marketing page from structured content. */
export function MarketingPage({ page, children }: { page: MarketingPageData; children?: ReactNode }) {
  const h = page.hero;
  const [l1, l2, word] = h.title;
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema(page)).replace(/</g, "\\u003c") }} />
      <main className="cx cx-page" id="top">
        {h.compact ? (
          <section className="cx-hero light compact">
            <div className="cx-shell cx-hero-inner">
              <nav className="cx-crumbs" aria-label="Breadcrumb">
                {page.crumbs.map((c, i) => i < page.crumbs.length - 1
                  ? <Fragment key={c.href}><Link href={c.href}>{c.name}</Link><span aria-hidden="true">/</span></Fragment>
                  : <span key={c.href} aria-current="page">{c.name}</span>)}
              </nav>
              <div className="cx-compact-row">
                <h1>{[l1, l2, word].filter(Boolean).join(" ")}</h1>
                <p className="cx-hero-intro">{rich(h.intro)}</p>
              </div>
            </div>
          </section>
        ) : (
          <section className={`cx-hero${h.film ? " film" : " light"}`}>
            {h.film && (
              <div className="cx-hero-film" aria-hidden="true">
                <video autoPlay muted loop playsInline preload="metadata" poster={`${h.film}/wide.webp`}>
                  <source src={`${h.film}/tall.mp4`} media="(max-aspect-ratio: 4/5)" type="video/mp4" />
                  <source src={`${h.film}/wide.mp4`} type="video/mp4" />
                </video>
                <div className="cx-veil" />
              </div>
            )}
            <div className="cx-shell cx-hero-inner">
              <nav className="cx-crumbs" aria-label="Breadcrumb">
                {page.crumbs.map((c, i) => i < page.crumbs.length - 1
                  ? <Fragment key={c.href}><Link href={c.href}>{c.name}</Link><span aria-hidden="true">/</span></Fragment>
                  : <span key={c.href} aria-current="page">{c.name}</span>)}
              </nav>
              <p className="cx-kicker">{h.kicker}</p>
              <h1>{l1}<br />{l2} <span className="cx-word">{word}</span></h1>
              <p className="cx-hero-intro">{rich(h.intro)}</p>
              <div className="cx-hero-actions">
                <CtaLink cta={h.primary} className={`cx-btn${h.film ? " lime" : ""}`} />
                {h.secondary && <CtaLink cta={h.secondary} className={`cx-btn ${h.film ? "white" : "ghost"}`} />}
              </div>
              {h.points && <ul className="cx-points">{h.points.map(p => <li key={p}><Icon name="check" />{p}</li>)}</ul>}
              {!h.film && h.art && <Art name={h.art} className="cx-hero-art" />}
            </div>
          </section>
        )}
        {children}
        {page.sections.map((s, i) => <SectionView key={i} s={s} i={i} />)}
      </main>
      <Finale {...(page.finale ?? {})} />
      <SiteFooter />
    </>
  );
}
