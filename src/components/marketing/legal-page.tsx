import Link from "next/link";
import { SiteFooter } from "@/components/cine/site-footer";
import "@/components/cine/cine.css";
import "@/components/cine/page-kit.css";

/** Cinematic legal page: a light header, then readable long-form terms. */
export function LegalPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <>
      <main className="cx cx-page cx-legal-page">
        <section className="cx-hero light">
          <div className="cx-shell cx-hero-inner">
            <nav className="cx-crumbs" aria-label="Breadcrumb"><Link href="/">Kompi</Link><span aria-hidden="true">/</span><span>Legal</span><span aria-hidden="true">/</span><span aria-current="page">{title}</span></nav>
            <p className="cx-kicker">Legal</p>
            <h1>{title}</h1>
            <p className="cx-hero-intro">Last updated: 26 November 2026</p>
          </div>
        </section>
        <section className="cx-section cx-legal-body">
          <div className="cx-shell cx-legal-grid">
            <aside className="cx-legal-nav" aria-label="Legal pages">
              <Link href="/legal/terms">Terms of service</Link>
              <Link href="/legal/privacy">Privacy policy</Link>
              <Link href="/legal/acceptable-use">Acceptable use</Link>
              <Link href="/support">Support</Link>
            </aside>
            <article className="cx-legal-copy">{children}</article>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
