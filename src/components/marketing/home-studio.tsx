"use client";

import { useRef, useState, type ComponentProps, type FormEvent } from "react";
import Link from "next/link";
import { ArrowUpRight, Menu, ChevronDown, X } from "lucide-react";
import { appUrl } from "@/lib/urls";

// Keep fragment visits in Next's navigation history, including a second
// visit to the same section after the reader has scrolled away.
export function HomeAnchor({ href, onClick, ...props }: ComponentProps<"a"> & { href: string }) {
  return <Link {...props} href={href} prefetch={false} onClick={event => {
    onClick?.(event);
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.defaultPrevented) return;
    if (window.location.hash === href) {
      event.preventDefault();
      document.getElementById(href.slice(1))?.scrollIntoView();
    }
  }}/>;
}

function Mark() {
  return <svg width="34" height="32" viewBox="0 0 34 32" fill="none" aria-hidden="true">
    <path d="M4 4v24M26 4 14 16l12 12M16 4l-6 6m0 12 6 6" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>;
}

const products = [
  ["Kompi Cards", "#cards"],
  ["Sell products", "#store"],
  ["Analytics", "#analytics"],
  ["QR codes", "#codes"],
  ["Short links", "#links"],
];

export function StudioHeader() {
  const menu = useRef<HTMLDialogElement>(null);
  const dropdown = useRef<HTMLDetailsElement>(null);
  const close = () => {
    menu.current?.close();
    if (dropdown.current) dropdown.current.open = false;
  };
  const links = <>
    <HomeAnchor href="#examples" onClick={close}>Examples</HomeAnchor>
    <Link href="/tools" onClick={close}>Free tools</Link>
    <HomeAnchor href="#pricing" onClick={close}>Pricing</HomeAnchor>
    <Link href="/blog" onClick={close}>Learn</Link>
  </>;
  const productList = products.map(([label,url]) => <HomeAnchor href={url} onClick={close} key={url}>{label}<ArrowUpRight size={18}/></HomeAnchor>);
  return <header className="kh-header">
    <div className="kh-nav">
      <HomeAnchor href="#hero" className="kh-brand" aria-label="Kompi home" onClick={close}><Mark/>Kompi</HomeAnchor>
      <nav aria-label="Main" className="kh-quick">
        <details ref={dropdown} onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget as Node)) e.currentTarget.open = false; }}
          onKeyDown={e => { if (e.key === "Escape") { close(); e.currentTarget.querySelector("summary")?.focus(); } }}>
          <summary>Products <ChevronDown size={17}/></summary>
          <div>{productList}</div>
        </details>
        {links}
      </nav>
      <div className="kh-actions">
        <a className="kh-login" href={appUrl("/signin")}>Log in</a>
        <a className="kh-cta" href={appUrl("/signup")}>Sign up free</a>
        <button type="button" className="kh-menu-btn" aria-label="Open menu" aria-haspopup="dialog" aria-controls="kh-menu" onClick={() => menu.current?.showModal()}><Menu/></button>
      </div>
    </div>
    <dialog id="kh-menu" className="kh-menu" ref={menu} aria-label="Site menu" onClick={e => {
      if (e.currentTarget === e.target && e.clientY > e.currentTarget.getBoundingClientRect().bottom) close();
    }}>
      <div><span className="kh-brand"><Mark/>Kompi</span><button type="button" aria-label="Close menu" onClick={close}><X/></button></div>
      <nav aria-label="Mobile">{productList}{links}
        <HomeAnchor href="#faq" onClick={close}>FAQs</HomeAnchor>
        <Link href="/support" onClick={close}>Support</Link>
      </nav>
      <div><a href={appUrl("/signin")}>Log in</a><a className="kh-cta" href={appUrl("/signup")}>Sign up free</a></div>
    </dialog>
  </header>;
}

export function HandleForm({ id }: { id: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const input = useRef<HTMLInputElement>(null);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!input.current || busy) return;
    const handle = input.current.value.trim().replace(/^@/, "").toLowerCase();
    input.current.value = handle;
    setError("");
    if (!handle) { window.location.assign(appUrl("/signup")); return; }
    if (!/^[a-z0-9][a-z0-9-]{1,28}[a-z0-9]$/.test(handle)) {
      setError("Use 3–30 letters or numbers. Hyphens can go between them.");
      input.current.focus();
      return;
    }
    setBusy(true);
    const params = new URLSearchParams({ handle });
    let message = "";
    try {
      const res = await fetch("/api/handles/check?" + params, {
        cache: "no-store", signal: AbortSignal.timeout(3500)
      });
      const data = await res.json();
      if (data.available === false || res.status === 409) message = "That name is taken or reserved. Try another one.";
      if (res.status === 400) message = data.error || "Try another name.";
    } catch {
      // Signup checks availability again when the account is created.
    }
    setBusy(false);
    if (message) { setError(message); input.current?.select(); return; }
    window.location.assign(appUrl("/signup?" + params));
  }
  return <form className="kh-form" action={appUrl("/signup")} onSubmit={submit}>
    <div>
      <label><span>kompi.app/</span><input ref={input} name="handle" aria-label="Your Kompi username" placeholder="yourname" autoCapitalize="none" autoComplete="off" spellCheck={false} readOnly={busy}
          onChange={() => setError("")} aria-invalid={!!error} aria-describedby={id}/></label>
      <button type="submit" className="kh-cta" disabled={busy}>{busy ? "Checking…" : "Get started for free"}</button>
    </div>
    <small id={id} role="status">{error || "Free to start. No credit card needed."}</small>
  </form>;
}
