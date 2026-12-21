import Link from "next/link";
import type { ReactNode } from "react";
import { PUBLIC_SITE_URL } from "@/lib/urls";
import "@/components/cine/cine.css";
import "./auth.css";

const FILM = "/cinematic/film";

/** Sign-in, sign-up and account pages in the cinematic Kompi look. */
export function AuthFrame({ title, description, children, terms = true }: { title: string; description: string; children: ReactNode; terms?: boolean }) {
  return (
    <main className="ka">
      <section className="ka-side">
        <Link className="ka-brand" href={PUBLIC_SITE_URL} aria-label="Kompi home">
          <img src="/customers-site/assets/mark.svg" width={42} height={46} alt="" />Kompi
        </Link>
        <div className="ka-form">
          <h1>{title}</h1>
          <p className="ka-lede">{description}</p>
          <div className="ka-body">{children}</div>
          {terms && (
            <p className="ka-terms">
              By continuing, you agree to our <a href={`${PUBLIC_SITE_URL}/legal/terms`}>Terms</a> and <a href={`${PUBLIC_SITE_URL}/legal/privacy`}>Privacy Policy</a>.
            </p>
          )}
        </div>
        <nav className="ka-foot" aria-label="Kompi">
          <a href={PUBLIC_SITE_URL}>kompi.app</a>
          <a href={`${PUBLIC_SITE_URL}/pricing`}>Pricing</a>
          <a href={`${PUBLIC_SITE_URL}/support`}>Support</a>
        </nav>
      </section>
      <aside className="ka-film" aria-hidden="true">
        <video autoPlay muted loop playsInline preload="metadata" poster={`${FILM}/tall.webp`}>
          <source src={`${FILM}/tall.webm`} type="video/webm" />
          <source src={`${FILM}/tall.mp4`} type="video/mp4" />
        </video>
        <div className="ka-veil" />
        <span className="ka-kicker">Your next connection starts here</span>
        <div className="ka-film-copy">
          <p className="ka-big">A little link.<br />A bigger <span>world.</span></p>
          <p>Your Card, your QR codes, your links. One simple place to make the connection.</p>
        </div>
      </aside>
    </main>
  );
}

export const authInput = "ka-input";
export const authButton = "ka-btn";
