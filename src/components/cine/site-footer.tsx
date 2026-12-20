import Link from "next/link";
import { FOOTER, APP } from "./site-links";
import { SupportButton } from "./support-button";
import "./cine.css";

function FootLink({ label, href }: { label: string; href: string }) {
  return href.startsWith("http") ? <a href={href}>{label}</a> : <Link href={href}>{label}</Link>;
}

/** Lime closing band with one call to action. */
export function Finale({ line1 = "Your next connection", line2 = "starts", word = "here.", cta = "Create your free Card" }: { line1?: string; line2?: string; word?: string; cta?: string }) {
  return (
    <section className="cx cx-finale">
      <h2>{line1}<br />{line2} <span className="cx-word">{word}</span></h2>
      <a className="cx-btn" href={`${APP}/signup`}>{cta}</a>
    </section>
  );
}

/** The cinematic dark footer, shared by every marketing page. */
export function SiteFooter() {
  return (
    <>
      <footer className="cx cx-footer">
        <div className="cx-shell">
          <div className="cx-foot-grid">
            <div>
              <Link className="cx-brand" href="/"><img src="/customers-site/assets/mark.svg" width={42} height={46} alt="" />Kompi</Link>
              <p>Your links. Your shop.<br />One Card.</p>
            </div>
            {FOOTER.map(col => (
              <nav key={col.title} aria-label={col.title}>
                <h3>{col.title}</h3>
                {col.links.map(([label, href]) => <FootLink key={href + label} label={label} href={href} />)}
              </nav>
            ))}
          </div>
          <div className="cx-registered">Company no. 16573579 · 20 Wenlock Road, London, England, N1 7GU</div>
          <div className="cx-end">
            <span>© {new Date().getFullYear()} Kompi · WALL AND 5TH LTD</span>
            <Link href="/legal/privacy">Privacy</Link>
            <Link href="/legal/terms">Terms</Link>
            <Link href="/legal/acceptable-use">Acceptable use</Link>
          </div>
        </div>
      </footer>
      <SupportButton />
    </>
  );
}
