"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, ArrowUpRight, ChevronDown, Menu, X } from "lucide-react";
import QRCode from "react-qr-code";
import { appUrl } from "@/lib/urls";
import { sections, type MenuSection } from "./marketing/menu-data";
import "./marketing/mega.css";

const portraits = ["/solutions/solutions23.png", "/kompiimage18.png", "/kompiimage7.png"];
function Preview({ kind }: { kind: string }) {
  if (kind === "code") return <div className="km-visual km-qr"><QRCode value="https://kompi.app/free-qr-code-generator" size={104} aria-hidden="true"/></div>;
  const photos = kind === "portraits" ? portraits : [portraits[kind === "nico" ? 1 : 0]];
  return <div className={"km-visual km-" + kind} aria-hidden="true">{photos.map(src =>
    <Image key={src} src={src} width={360} height={220} sizes="(max-width: 900px) 1px, 270px" alt=""/>
  )}</div>;
}

function Panel({ section, mobile = false }: { section: MenuSection; mobile?: boolean }) {
  const [title, description, href, action, kind] = section.feature;
  return <>
    {section.highlights && <div className="km-highlights">
      {section.highlights.map(([Icon,label,to,note]) =>
        <Link key={label} prefetch={false} href={to}><span><Icon strokeWidth={1.75}/></span>
          <div><strong>{label}</strong><small>{note}</small></div>
        </Link>
      )}
    </div>}
    <div className="km-columns">
      {section.groups.map(([heading,items]) =>
        <div key={heading} className="km-group">
          <p>{heading}</p>
          {items.map(([Icon,label,to]) =>
            <Link href={to} prefetch={false} key={label}><Icon size={20} strokeWidth={1.7}/>{label}</Link>
          )}
        </div>
      )}
      {!mobile && <Link className="km-feature" href={href} prefetch={false}>
        <Preview kind={kind}/>
        <strong>{title}</strong>
        <small>{description}</small>
        <span>{action} <ArrowUpRight size={16}/></span>
      </Link>}
    </div>
    <div className="km-foot"><Link href={section.all[1]} prefetch={false}>{section.all[0]} <ArrowRight size={18}/></Link></div>
  </>;
}

function Brand({ home }: { home: boolean }) {
  return <Link className="km-brand" href={home ? "#hero" : "/"} aria-label="Kompi home" prefetch={false}>
    <Image src="/brand/kompi-cloud-k.webp" alt="" width={161} height={192} loading="eager" unoptimized/>Kompi
  </Link>;
}

export function Navbar({ home = false }: { home?: boolean }) {
  const path = usePathname();
  const root = useRef<HTMLElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const active = useRef<HTMLButtonElement | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [open, setOpen] = useState("");
  const [expanded, setExpanded] = useState("");
  const [compact, setCompact] = useState(false);
  const pinned = useRef("");
  const close = () => {
    clearTimeout(timer.current);
    pinned.current = "";
    setOpen("");
  };
  useEffect(() => {
    close();
    dialog.current?.close();
    const outside = (e: Event) => {
      if (!root.current?.contains(e.target as Node)) close();
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && root.current?.querySelector(".km-desktop button[aria-expanded=true]")) {
        close();
        active.current?.focus();
      }
    };
    const resize = () => {
      if (window.innerWidth > 1000) dialog.current?.close();
      else close();
    };
    const scroll = () => setCompact(window.scrollY > 32);
    scroll();
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    window.addEventListener("resize",resize);
    window.addEventListener("scroll",scroll,{passive:true});
    return () => {
      clearTimeout(timer.current);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
      window.removeEventListener("resize",resize);
      window.removeEventListener("scroll",scroll);
    };
  }, [path]);

  return <header className={"km-head" + (home ? " km-home" : "") + (compact ? " km-compact" : "")} ref={root}
    onClick={e => {
      if ((e.target as Element).closest("a")) {
        close();
        dialog.current?.close();
      }
    }}>
    <div className="km-bar" onPointerEnter={() => clearTimeout(timer.current)}
      onPointerLeave={e => {
        if (e.pointerType === "mouse" && !root.current?.querySelector(".km-panel:focus-within")) {
          clearTimeout(timer.current);
          timer.current = setTimeout(close, 165);
        }
      }}>
      <div onPointerEnter={close} onFocus={close}><Brand home={home}/></div>
      <nav className="km-desktop" aria-label="Main">
        {sections.map((section,i) => {
          const visible = open === section.name;
          return <div key={section.name}>
            <button type="button" aria-expanded={visible} aria-controls={"km-panel-"+i}
              onPointerEnter={e => {
                if (e.pointerType !== "mouse" || !matchMedia("(hover: hover)").matches) return;
                clearTimeout(timer.current);
                active.current = e.currentTarget;
                pinned.current = "";
                setOpen(section.name);
              }}
              onFocus={()=>{ if (open && !visible) close(); }}
              onClick={e => {
                clearTimeout(timer.current);
                if (visible && (pinned.current === section.name || e.detail === 0)) return close();
                active.current = e.currentTarget;
                pinned.current = section.name;
                setOpen(section.name);
              }}>{section.name}</button>
            <div className="km-panel" id={"km-panel-"+i} hidden={!visible}
              onPointerEnter={()=>clearTimeout(timer.current)}>
              <div className="km-sheet"><Panel section={section}/></div>
            </div>
          </div>;
        })}
        <Link href="/pricing" onPointerEnter={close} onFocus={close}>Pricing</Link>
      </nav>
      <div className="km-actions" onPointerEnter={close} onFocus={close}>
        <a href={appUrl("/signin")}>Log in</a>
        <a href={appUrl("/signup")} className="km-join">Sign up free</a>
        <button type="button" aria-label="Open menu" aria-controls="km-menu" aria-haspopup="dialog"
          onClick={()=>{setExpanded("");dialog.current?.showModal();}}><Menu/></button>
      </div>
    </div>
    <dialog ref={dialog} id="km-menu" className="km-dialog" aria-label="Site menu" onClick={e=>{
      if (e.target===e.currentTarget && e.clientY>e.currentTarget.getBoundingClientRect().bottom) dialog.current?.close();
    }}>
      <div className="km-top"><Brand home={home}/><button aria-label="Close menu" type="button" onClick={()=>dialog.current?.close()}><X/></button></div>
      <nav aria-label="Mobile">
        {sections.map((section,i) => {
          const visible = section.name === expanded;
          return <div key={section.name}>
            <button type="button" className="km-toggle" aria-controls={"km-mobile-"+i} aria-expanded={visible}
              onClick={e=>{
                setExpanded(visible ? "" : section.name);
                const target=e.currentTarget;
                requestAnimationFrame(()=>{if (target.getBoundingClientRect().top<80) target.scrollIntoView({block:"start",behavior:"instant"});});
              }}>{section.name}<ChevronDown size={21}/></button>
            <div hidden={!visible} id={"km-mobile-"+i}><Panel section={section} mobile/></div>
          </div>;
        })}
        <Link href="/pricing" className="km-toggle">Pricing <ArrowUpRight size={21}/></Link>
      </nav>
      <div className="km-account"><a href={appUrl("/signin")}>Log in</a><a className="km-join" href={appUrl("/signup")}>Sign up free</a></div>
    </dialog>
  </header>;
}
