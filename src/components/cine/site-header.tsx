"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Icon } from "./icon";
import { APP, MENUS, type MenuLink } from "./site-links";
import "./cine.css";

type MenuKey = keyof typeof MENUS;
const LABELS: Record<MenuKey, string> = { products: "Products", solutions: "Solutions", help: "Help" };
const PHOTOS = ["theo", "nico", "maya", "jules", "friends", "red"];

function NavLink({ link, className, onPick }: { link: MenuLink; className: string; onPick?: () => void }) {
  const body = <>{link.title}<small>{link.note}</small></>;
  return link.href.startsWith("http")
    ? <a className={className} href={link.href} onFocus={onPick} onPointerEnter={onPick}>{body}</a>
    : <Link className={className} href={link.href} onFocus={onPick} onPointerEnter={onPick}>{body}</Link>;
}

/** The cinematic Kompi header: pill menu with previews, mobile sheet, hides while reading. */
export function SiteHeader({ dark = false }: { dark?: boolean }) {
  const [menu, setMenu] = useState<MenuKey | null>(null);
  const [pick, setPick] = useState(0);
  const [mobile, setMobile] = useState(false);
  const [away, setAway] = useState(false);
  const [past, setPast] = useState(false);
  const head = useRef<HTMLElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hovered = useRef<MenuKey | null>(null);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY, travel = y - last;
      setPast(y > 24);
      if (y < 95 || travel < -16) setAway(false);
      else if (travel > 24) setAway(true);
      if (Math.abs(travel) > 16) last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const down = (e: PointerEvent) => { if (!head.current?.contains(e.target as Node)) { setMenu(null); setMobile(false); } };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setMenu(null); setMobile(false); } };
    document.addEventListener("pointerdown", down);
    document.addEventListener("keydown", key);
    return () => { document.removeEventListener("pointerdown", down); document.removeEventListener("keydown", key); };
  }, []);

  const open = (k: MenuKey | null) => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setMenu(k);
    setPick(0);
  };
  const paper = !dark || past || !!menu || mobile;
  const flat = (k: MenuKey) => MENUS[k].flatMap(g => g.links);
  const preview = menu && menu !== "help" ? flat(menu)[pick] : null;

  return (
    <>
      <header
        ref={head}
        className={`cx-header${paper ? " paper" : ""}${menu || mobile ? " open" : ""}${past ? " past" : ""}${away && !menu && !mobile ? " away" : ""}`}
        onClick={e => { if ((e.target as HTMLElement).closest("a")) { setMenu(null); setMobile(false); } }}
      >
        <nav aria-label="Main">
          <Link className="cx-brand" href="/" aria-label="Kompi home">
            <img src="/customers-site/assets/mark.svg" width={42} height={46} alt="" />Kompi
          </Link>
          <div
            className={`cx-options${menu ? " active" : ""}`}
            onPointerLeave={() => { hovered.current = null; closeTimer.current = setTimeout(() => setMenu(null), 150); }}
            onPointerEnter={() => { if (closeTimer.current) clearTimeout(closeTimer.current); }}
          >
            {(["products", "solutions"] as MenuKey[]).map(k => (
              <MenuButton key={k} k={k} menu={menu} open={open} hoveredRef={hovered} />
            ))}
            <Link href="/pricing" onPointerEnter={() => open(null)}>Pricing</Link>
            <MenuButton k="help" menu={menu} open={open} hoveredRef={hovered} />
            {menu && (
              <div className={`cx-panel${menu === "help" ? " narrow" : ""}`} id={`${menu}-menu`}>
                {MENUS[menu].map((g, gi) => (
                  <div className="cx-group" key={g.title}>
                    <h3>{g.title}</h3>
                    {g.links.map((l, li) => {
                      const i = MENUS[menu].slice(0, gi).reduce((n, x) => n + x.links.length, 0) + li;
                      return <NavLink key={l.href} link={l} className={`cx-plink${i === pick ? " chosen" : ""}`} onPick={() => setPick(i)} />;
                    })}
                  </div>
                ))}
                {preview && (
                  <div className="cx-visual">
                    <img className={PHOTOS.includes(preview.pic || "") ? "photo" : ""} src={`/customers-site/assets/${preview.pic}.webp`} alt="" />
                    <h3>{preview.title}</h3>
                    <p>{preview.note}.</p>
                    <Link className="cx-btn" href={preview.href}>Explore</Link>
                  </div>
                )}
              </div>
            )}
          </div>
          <div className="cx-join">
            <a href={`${APP}/signin`} className="cx-login" aria-label="Log in" title="Log in"><Icon name="user" /></a>
            <a href={`${APP}/signup`} className="cx-pair"><span>Join us</span><Icon name="spark" /></a>
          </div>
          <button className="cx-trigger cx-pair" aria-controls="cx-mobile" aria-expanded={mobile} onClick={() => setMobile(m => !m)}>
            <span>Menu</span><Icon name={mobile ? "x" : "menu"} />
          </button>
          {mobile && (
            <div id="cx-mobile" className="cx-mobile">
              {(Object.keys(MENUS) as MenuKey[]).map(k => (
                <details key={k} name="cx-mobile">
                  <summary>{LABELS[k]}<Icon name="down" /></summary>
                  {MENUS[k].map(g => (
                    <div className="cx-group" key={g.title}>{g.links.map(l => <NavLink key={l.href} link={l} className="cx-plink" />)}</div>
                  ))}
                </details>
              ))}
              <Link href="/pricing" className="cx-mlink">Pricing</Link>
              <div className="cx-mob-actions">
                <a href={`${APP}/signin`} className="cx-login">Log in</a>
                <a href={`${APP}/signup`} className="cx-pair"><span>Sign up free</span><Icon name="spark" /></a>
              </div>
            </div>
          )}
        </nav>
      </header>
      {!dark && <div className="cx-spacer" aria-hidden="true" />}
    </>
  );
}

function MenuButton({ k, menu, open, hoveredRef }: { k: MenuKey; menu: MenuKey | null; open: (k: MenuKey | null) => void; hoveredRef: React.MutableRefObject<MenuKey | null> }) {
  return (
    <button
      aria-expanded={menu === k}
      aria-controls={`${k}-menu`}
      onPointerEnter={e => { if (e.pointerType === "mouse") { hoveredRef.current = k; open(k); } }}
      onClick={e => {
        const wasHover = hoveredRef.current === k && e.detail > 0;
        hoveredRef.current = null;
        open(menu === k && !wasHover ? null : k);
      }}
      onKeyDown={e => { if (e.key === "ArrowDown") { e.preventDefault(); open(k); } }}
    >
      {LABELS[k]} <Icon name="down" />
    </button>
  );
}
