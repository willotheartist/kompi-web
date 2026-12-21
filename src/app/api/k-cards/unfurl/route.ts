import { NextResponse } from "next/server";
import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import { requireUser } from "@/lib/auth";
import { apiError } from "@/lib/api-errors";
import { rateLimit } from "@/lib/rate-limit";

function privateAddress(ip: string) {
  if (isIP(ip) === 4) {
    const [a, b] = ip.split(".").map(Number);
    return a === 10 || a === 127 || a === 0 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127) || a >= 224;
  }
  const v = ip.toLowerCase();
  return v === "::1" || v === "::" || v.startsWith("fc") || v.startsWith("fd") || v.startsWith("fe80") || v.startsWith("::ffff:");
}

function decode(s: string) {
  return s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\s+/g, " ").trim();
}

/** Suggests a title for a pasted link: the page's og:title or <title>. Signed-in editors only. */
export async function GET(req: Request) {
  try {
    const user = await requireUser();
    await rateLimit("card-unfurl", user.id, 60, 600);
    const raw = new URL(req.url).searchParams.get("url") ?? "";
    let target: URL;
    try { target = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`); } catch { return NextResponse.json({ title: null }); }
    if (!/^https?:$/.test(target.protocol) || target.port && !["80", "443"].includes(target.port)) return NextResponse.json({ title: null });
    const addrs = await lookup(target.hostname, { all: true }).catch(() => []);
    if (!addrs.length || addrs.some((a) => privateAddress(a.address))) return NextResponse.json({ title: null });

    const res = await fetch(target, { redirect: "manual", signal: AbortSignal.timeout(4000), headers: { "User-Agent": "Mozilla/5.0 (compatible; KompiBot/1.0; +https://kompi.app)", Accept: "text/html" } });
    if (!res.ok || !(res.headers.get("content-type") ?? "").includes("text/html") || !res.body) return NextResponse.json({ title: null });
    const reader = res.body.getReader();
    let html = "";
    while (html.length < 200_000) {
      const { done, value } = await reader.read();
      if (done) break;
      html += new TextDecoder().decode(value);
      if (/<\/head>/i.test(html)) break;
    }
    reader.cancel().catch(() => {});
    const og = html.match(/<meta[^>]+property=["']og:title["'][^>]*content=["']([^"']+)["']/i) ?? html.match(/<meta[^>]+content=["']([^"']+)["'][^>]*property=["']og:title["']/i);
    const tag = html.match(/<title[^>]*>([^<]{1,300})<\/title>/i);
    const title = decode(og?.[1] ?? tag?.[1] ?? "").slice(0, 120) || null;
    return NextResponse.json({ title }, { headers: { "Cache-Control": "private, max-age=600" } });
  } catch (e) {
    return apiError(e);
  }
}
