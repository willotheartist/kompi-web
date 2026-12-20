import Link from "next/link";
import { getBlogRoutesIndex } from "@/lib/blog-route-index";
import { getAllPSEOPages } from "@/lib/pseo/dataset";
import { Icon } from "./icon";
import { Reveal } from "./reveal";

const CLUSTERS: Record<string, string> = { "qr-codes": "QR code ideas", utm: "UTM and campaign tracking", bio: "Link in bio" };

function title(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** Featured articles plus the full library of guides, grouped by topic. */
export function BlogIndex() {
  const posts = getBlogRoutesIndex().filter(p => p.slug && !p.slug.includes("["));
  const guides = getAllPSEOPages().filter(g => (g as { index?: boolean }).index !== false);
  const clusters = [...new Set(guides.map(g => g.cluster))];
  return (
    <>
      <section className="cx-section cx-posts" id="articles" aria-labelledby="articles-h">
        <div className="cx-shell">
          <div className="cx-head"><p className="cx-kicker">Articles</p><h2 id="articles-h">Latest from the Journal.</h2></div>
          <div className="cx-grid n3">
            {posts.map((p, i) => (
              <Reveal key={p.slug} delay={i % 3}>
                <Link className="cx-tile link cx-post" href={`/blog/${p.slug}`}>
                  {p.cover && <img className="cx-post-cover" src={p.cover} alt="" loading="lazy" />}
                  <h3>{p.title}</h3>
                  <p>{p.description}</p>
                  <span className="cx-more">Read article <Icon name="right" /></span>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
      <section className="cx-section cx-library" id="library" aria-labelledby="library-h">
        <div className="cx-shell">
          <div className="cx-head"><p className="cx-kicker">Guide library</p><h2 id="library-h">Every guide, by topic.</h2><p className="cx-lede">Step-by-step guides with ideas, templates and checklists you can copy.</p></div>
          <div className="cx-lib-grid">
            {clusters.map(c => (
              <div key={c} className="cx-lib-col">
                <h3>{CLUSTERS[c] ?? title(c.replace(/-/g, " "))}</h3>
                <ul>
                  {guides.filter(g => g.cluster === c).map(g => (
                    <li key={g.slug}><Link href={`/blog/${g.slug}`}>{title(g.primaryKeyword)}</Link></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
