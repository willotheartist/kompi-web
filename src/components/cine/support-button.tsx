"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Icon } from "./icon";
import { APP } from "./site-links";

export function SupportButton() {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const down = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", down);
    document.addEventListener("keydown", key);
    return () => { document.removeEventListener("pointerdown", down); document.removeEventListener("keydown", key); };
  }, [open]);
  return (
    <div ref={box} className="cx">
      <button className="cx-support" aria-controls="cx-support-panel" aria-expanded={open} aria-label={open ? "Close help" : "Open help"} onClick={() => setOpen(o => !o)}>
        <Icon name={open ? "x" : "chat"} />
      </button>
      {open && (
        <aside id="cx-support-panel" className="cx-support-panel" aria-label="Kompi help">
          <img src="/customers-site/assets/mark.svg" width={42} height={42} alt="" />
          <h2>How can we help?</h2>
          <Link href="/#faq">Common questions <Icon name="right" /></Link>
          <a href={`${APP}/signin`}>Log in to Kompi <Icon name="right" /></a>
          <Link href="/blog">Guides and articles <Icon name="right" /></Link>
          <Link href="/support" className="cx-btn">Get support</Link>
        </aside>
      )}
    </div>
  );
}
