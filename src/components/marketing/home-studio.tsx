"use client";

import { useRef, useState, type ComponentProps, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight, Menu, ChevronDown, Check, X } from "lucide-react";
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
  ["Kompi Cards", "/features/kompi-cards"],
  ["QR codes", "/qr-code-generator"],
  ["Short links", "/features/url-shortener"],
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
  const productList = products.map(([label,url]) => <Link href={url} onClick={close} key={url}>{label}<ArrowUpRight size={18}/></Link>);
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

const people = [
  { name: "Theo Bennett", city: "Brooklyn", role: "Photographer", photo: "/solutions/solutions23.png",
    bio: "Portraits, studio sessions and the occasional roll of 35mm film.", links: ["Portrait series", "Shop prints", "Book a shoot"] },
  { name: "Nico Cruz", city: "London", role: "Stylist / Creative Director", photo: "/kompiimage18.png",
    bio: "Vintage finds and new looks from my studio in Hackney.", links: ["The summer edit", "Shop my looks", "Book a fitting"] },
  { name: "Maya Reed", city: "Los Angeles", role: "Producer / DJ", photo: "/kompiimage7.png",
    bio: "New tracks, late-night sets and all my upcoming shows.", links: ["Listen to the EP", "Tour dates", "Bookings"] },
  { name: "Jules Carter", city: "Melbourne", role: "Tennis Coach", photo: "/kompifour.png",
    bio: "Group lessons, one-to-one coaching and weekend club sessions.", links: ["Book a lesson", "Club calendar", "Find the courts"] },
  { name: "Olivia Park", city: "Seoul", role: "Art Director", photo: "/kompiimage8.png",
    bio: "Art direction for independent labels and new voices in fashion.", links: ["Campaigns", "Studio notes", "Work with me"] },
  { name: "Alex Rivera", city: "Austin", role: "Chef / Food Writer", photo: "/tips/one.png",
    bio: "A weekly recipe, supper club dates and news from my kitchen.", links: ["Friday recipes", "Supper club", "My cookbook"] },
  { name: "Isa Silva", city: "Lisbon", role: "Designer / Illustrator", photo: "/kompisix.png",
    bio: "Illustrated identities, objects and a growing collection of prints.", links: ["Selected work", "Print shop", "Commissions"] },
  { name: "Finn Hayes", city: "Berlin", role: "Artist / Musician", photo: "/kompiimage19.png",
    bio: "Field recordings, new releases and tickets for my next show.", links: ["Live sessions", "Tickets", "Merch"] },
];
const tones = ["Yellow", "Pink", "Blue", "Green"];

function Bio({ index, tone }: { index: number; tone: number }) {
  const person = people[index];
  return <div className={"kh-bio kh-tone-" + tone} aria-live="polite">
    <Image src={person.photo} alt="" width={112} height={112}/>
    <h3>{person.name}</h3>
    <p>{person.role} · {person.city}</p>
    <ul>{person.links.map(link => <li key={link}>{link}<ArrowUpRight size={18}/></li>)}</ul>
  </div>;
}

export function StyleDemo() {
  const [tone, setTone] = useState(0);
  return <div className="kh-demo">
    <Bio index={1} tone={tone}/>
    <div className="kh-palette" role="group" aria-label="Preview a card colour">
      {tones.map((label,i) => <button key={label} className={"kh-tone-" + i} type="button"
        aria-pressed={i === tone} aria-label={label} onClick={() => setTone(i)}>{tone === i && <Check size={20}/>}</button>)}
    </div>
  </div>;
}

export function CreatorGallery({ hero = false }: { hero?: boolean }) {
  const modal = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  const start = hero ? 0 : 4;
  const show = (i: number) => { setIndex(i); modal.current?.showModal(); };
  const cycle = (step: number) => setIndex(i => (i + step + people.length) % people.length);
  return <>
    <div className={hero ? "kh-gallery kh-reel" : "kh-gallery kh-examples"} aria-label="Sample Kompi Cards">
      {people.slice(start, start + 4).map((p, i) =>
        <button type="button" className={"kh-creator kh-tone-" + i} key={p.name} onClick={() => show(i + start)}
          aria-label={`View ${p.name}’s example profile`} aria-haspopup="dialog">
          <span className="kh-city">{p.city}</span>
          <span className="kh-name">{p.name}</span>
          <span className="kh-role">{p.role}</span>
          <span className="kh-photo"><Image src={p.photo} alt="" fill priority={hero && i < 2} loading={hero && i < 2 ? undefined : hero ? "eager" : "lazy"}
              sizes="(max-width: 760px) 270px, (max-width: 1200px) 24vw, 340px"/></span>
          <span className="kh-caption">{p.bio}</span>
          <span className="kh-view">View profile</span>
        </button>)}
    </div>
    <dialog ref={modal} className="kh-lightbox" aria-label="Sample Kompi Card"
      onClick={e => { if (e.target === e.currentTarget) modal.current?.close(); }}
      onKeyDown={e => { if (e.key === "ArrowLeft") cycle(-1); if (e.key === "ArrowRight") cycle(1); }}>
      <div className="kh-preview">
        <div className="kh-preview-head"><span>Example {index+1} of {people.length}</span>
          <button onClick={() => modal.current?.close()} aria-label="Close preview"><X/></button>
        </div>
        <Bio index={index} tone={index%4}/>
        <div className="kh-preview-bar">
          <button aria-label="Previous example" onClick={() => cycle(-1)}><ArrowLeft/></button>
          <a href={appUrl("/signup")}>Create your card <ArrowUpRight size={18}/></a>
          <button aria-label="Next example" onClick={() => cycle(1)}><ArrowRight/></button>
        </div>
      </div>
    </dialog>
  </>;
}
