"use client";
import { useEffect } from "react";

/** Where this visit came from: the referrer and any utm_source, read once in the browser. */
export function visitSource() {
  if (typeof window === "undefined") return {};
  const utm = new URLSearchParams(window.location.search).get("utm_source") ?? undefined;
  return { ref: document.referrer || undefined, utm };
}

export function CardViewTracker({ slug }: { slug: string }) {
  useEffect(() => {
    void fetch("/api/k-cards/views", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ slug, ...visitSource() }), keepalive: true }).catch(() => {});
  }, [slug]);
  return null;
}
