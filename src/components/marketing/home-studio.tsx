"use client";

import { useRef, useState, type ComponentProps } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight, Menu, Sparkles, UserRound, X } from "lucide-react";
import { appUrl } from "@/lib/urls";

const navigation = [
  ["Kompi Cards", "/features/kompi-cards"],
  ["QR codes", "/qr-code-generator"],
  ["Short links", "/features/url-shortener"],
  ["All tools", "/tools"],
  ["Pricing", "#pricing"],
  ["Journal", "/blog"],
  ["Support", "/support"],
];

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

export function StudioHeader() {
  const menu = useRef<HTMLDialogElement>(null);
  const close = () => menu.current?.close();
  const brand = <HomeAnchor href="#hero" className="kh-brand" aria-label="Kompi home" onClick={close}><Mark/>Kompi</HomeAnchor>;
  return <header className="kh-header">
    <div className="kh-nav">
      {brand}
      <nav aria-label="Main" className="kh-quick">
        <HomeAnchor href="#products">Products</HomeAnchor><span>/</span>
        <Link href="/tools">Tools</Link><span>/</span>
        <HomeAnchor href="#pricing">Pricing</HomeAnchor>
        <a href={appUrl("/signin")}><UserRound size={17} strokeWidth={1.7}/> Sign in</a>
      </nav>
      <div className="kh-actions">
        <a className="kh-cta" href={appUrl("/signup")}><ArrowRight/><span>Create account</span></a>
        <button type="button" className="kh-menu-btn" aria-haspopup="dialog" aria-controls="kh-menu" onClick={() => menu.current?.showModal()}>Menu <Menu size={20}/></button>
      </div>
    </div>
    <dialog onClick={e => { if (e.currentTarget === e.target && e.clientY > e.currentTarget.getBoundingClientRect().bottom) close(); }} id="kh-menu" className="kh-menu" ref={menu} aria-label="Site menu">
      <div className="kh-nav">{brand}<button type="button" className="kh-menu-btn" onClick={close}>Close <X size={20}/></button></div>
      <div className="kh-menu-body">
        <nav aria-label="Full menu">
          {navigation.map(([label, url], i) => {
            const content = <><span className="kh-meta">0{i+1}</span>{label}<ArrowUpRight/></>;
            return url.startsWith("#")
              ? <HomeAnchor key={url} href={url} onClick={close}>{content}</HomeAnchor>
              : <Link key={url} href={url} onClick={close} prefetch={false}>{content}</Link>;
          })}
        </nav>
        <aside>
          <Image src="/kompifive.png" width={480} height={330} alt="" loading="lazy"/>
          <div className="kh-actions">
            <a className="kh-cta" href={appUrl("/signup")}><ArrowRight/><span>Start for free</span></a>
            <a href={appUrl("/signin")}>Sign in <ArrowUpRight size={16}/></a>
          </div>
          <div className="kh-menu-more">
            <Link href="/customers" onClick={close}>Use cases</Link>
            <Link href="/creator-tools" onClick={close}>Creator tools</Link>
            <Link href="/qr-code/dynamic" onClick={close}>Dynamic QR</Link>
            <HomeAnchor href="#faq" onClick={close}>FAQs</HomeAnchor>
          </div>
        </aside>
      </div>
    </dialog>
  </header>;
}

const examples = [
  { name: "Ari James", role: "Music producer", photo: "/kompiimage7.png", tone: "#9cd2ed", items: ["Listen to the EP", "Live dates", "Bookings"] },
  { name: "Lou Belle", role: "Art director", photo: "/kompiimage8.png", tone: "#f0dd8d", items: ["Selected work", "Studio diary", "New projects"] },
  { name: "Nico Cruz", role: "Stylist", photo: "/kompiimage18.png", tone: "#fab9fa", items: ["Summer edit", "Shop the looks", "Book a fitting"] },
  { name: "Mia Chen", role: "Tennis coach", photo: "/faces/face84.png", tone: "#ffa372", items: ["Private lessons", "Club sessions", "Court locations"] },
  { name: "Joel Ray", role: "Photographer", photo: "/faces/face85.png", tone: "#bde4b6", items: ["Portraits", "Print shop", "Book a shoot"] },
];

export function CardFan() {
  const modal = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(2);
  const item = examples[index];
  const show = (i: number) => { setIndex(i); modal.current?.showModal(); };
  const cycle = (step: number) => setIndex(i => (i + step + examples.length) % examples.length);

  return <div className="kh-fan">
    <button className="kh-tag kh-meta" onClick={() => show(2)} aria-haspopup="dialog">
      <Sparkles size={15} strokeWidth={1.7}/> Sample cards
    </button>
    <div className="kh-spread">
      {examples.map((example, i) => <button key={example.name} type="button" className="kh-portrait"
        aria-label={`Preview ${example.name}’s Kompi Card`} aria-haspopup="dialog" onClick={() => show(i)}>
        <Image src={example.photo} alt="" fill sizes="(max-width: 680px) 130px, 210px" priority={i === 2} loading={i === 2 ? undefined : "eager"}/>
        <span><ArrowUpRight size={18}/>{example.name}</span>
      </button>)}
    </div>
    <dialog ref={modal} className="kh-lightbox" aria-label="Kompi Card examples"
      onClick={e => { if (e.target === e.currentTarget) modal.current?.close(); }}
      onKeyDown={e => { if (e.key === "ArrowLeft") cycle(-1); if (e.key === "ArrowRight") cycle(1); }}>
      <div className="kh-preview">
        <div className="kh-preview-head"><span className="kh-meta">Sample card / 0{index + 1} of 05</span>
          <button onClick={() => modal.current?.close()} aria-label="Close preview"><X/></button>
        </div>
        <div className="kh-profile" style={{backgroundColor:item.tone}} aria-live="polite">
          <Image src={item.photo} alt="" width={108} height={108}/>
          <h2>{item.name}</h2><p>{item.role}</p>
          <ul>{item.items.map(link => <li key={link}>{link}<ArrowUpRight size={17}/></li>)}</ul>
        </div>
        <div className="kh-preview-bar">
          <button aria-label="Previous example" onClick={() => cycle(-1)}><ArrowLeft/></button>
          <a href={appUrl("/signup")}>Create your card <ArrowUpRight size={18}/></a>
          <button aria-label="Next example" onClick={() => cycle(1)}><ArrowRight/></button>
        </div>
      </div>
    </dialog>
  </div>;
}
