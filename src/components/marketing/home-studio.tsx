"use client";

import { useRef, useState, type ComponentProps, type FormEvent } from "react";
import { Navbar } from "../navbar";
import Link from "next/link";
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

export function StudioHeader() {
  return <Navbar home/>;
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
