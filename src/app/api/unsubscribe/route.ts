import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { validUnsubscribeToken } from "@/lib/broadcasts";
import { APP_URL } from "@/lib/urls";

async function unsubscribe(id: string, token: string) {
  if (!id || !token || !validUnsubscribeToken(id, token)) return false;
  const sub = await prisma.subscriber.findUnique({ where: { id }, select: { tags: true } });
  if (!sub) return false;
  if (!sub.tags.includes("unsubscribed")) await prisma.subscriber.update({ where: { id }, data: { tags: [...sub.tags, "unsubscribed"] } });
  return true;
}

/** One-click unsubscribe from email clients (List-Unsubscribe-Post) and the unsubscribe page's form. */
export async function POST(req: Request) {
  const url = new URL(req.url);
  let id = url.searchParams.get("s") ?? "";
  let token = url.searchParams.get("t") ?? "";
  const form = await req.formData().catch(() => null);
  if (form) {
    id = String(form.get("s") ?? id);
    token = String(form.get("t") ?? token);
  }
  const ok = await unsubscribe(id, token);
  if (form?.get("from") === "page") return NextResponse.redirect(`${APP_URL}/unsubscribe?done=${ok ? 1 : 0}`, 303);
  return NextResponse.json({ ok }, { status: ok ? 200 : 400 });
}
