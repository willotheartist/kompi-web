import { createHmac, timingSafeEqual } from "node:crypto";
import { Resend } from "resend";
import { escapeHtml } from "@/lib/email";
import { APP_URL } from "@/lib/urls";

export const BROADCAST_LIMITS = { perDay: 3, recipients: 2000 };

export type BroadcastInput = { subject: string; body: string; buttonLabel?: string; buttonUrl?: string };

function secret() {
  return process.env.NEXTAUTH_SECRET ?? "kompi";
}

/** Signed token that lets one subscriber unsubscribe without signing in. */
export function unsubscribeToken(subscriberId: string) {
  return createHmac("sha256", secret()).update(`unsubscribe:${subscriberId}`).digest("hex").slice(0, 32);
}
export function validUnsubscribeToken(subscriberId: string, token: string) {
  const a = Buffer.from(unsubscribeToken(subscriberId));
  const b = Buffer.from(token);
  return a.length === b.length && timingSafeEqual(a, b);
}
export function unsubscribeUrl(subscriberId: string) {
  return `${APP_URL}/unsubscribe?s=${encodeURIComponent(subscriberId)}&t=${unsubscribeToken(subscriberId)}`;
}

/** Plain, readable email: paragraphs, an optional button, and a footer with the unsubscribe link. */
export function broadcastHtml(input: BroadcastInput, from: string, unsubscribe: string) {
  const paragraphs = input.body.trim().split(/\n{2,}/).map((p) => `<p style="margin:0 0 16px;font-size:16px;line-height:1.6;color:#151619">${escapeHtml(p).replace(/\n/g, "<br>")}</p>`).join("");
  const button = input.buttonLabel && input.buttonUrl
    ? `<p style="margin:24px 0"><a href="${escapeHtml(input.buttonUrl)}" style="display:inline-block;background:#151619;color:#ffffff;text-decoration:none;font-weight:600;font-size:15px;padding:13px 22px;border-radius:10px">${escapeHtml(input.buttonLabel)}</a></p>`
    : "";
  return `<!doctype html><html><body style="margin:0;background:#f6f6f3;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif">
<div style="max-width:560px;margin:0 auto;padding:32px 20px">
<div style="background:#ffffff;border:1px solid #e3e5e7;border-radius:16px;padding:32px 28px">${paragraphs}${button}</div>
<p style="margin:20px 8px 0;font-size:12px;line-height:1.6;color:#80858c">You're getting this because you signed up to hear from ${escapeHtml(from)}. <a href="${escapeHtml(unsubscribe)}" style="color:#80858c">Unsubscribe</a>. Sent with Kompi.</p>
</div></body></html>`;
}

export function broadcastText(input: BroadcastInput, from: string, unsubscribe: string) {
  const button = input.buttonLabel && input.buttonUrl ? `\n\n${input.buttonLabel}: ${input.buttonUrl}` : "";
  return `${input.body.trim()}${button}\n\n—\nYou're getting this because you signed up to hear from ${from}. Unsubscribe: ${unsubscribe}`;
}

/** Sends to each recipient individually (each gets their own unsubscribe link), 100 per batch call. */
export async function sendBroadcast(input: BroadcastInput, fromName: string, replyTo: string | null, recipients: { id: string; email: string }[]) {
  if (!process.env.RESEND_API_KEY) throw new Error("Email sending is not configured.");
  const resend = new Resend(process.env.RESEND_API_KEY);
  const fromAddress = (process.env.RESEND_FROM_EMAIL || "Kompi <hello@mail.kompi.app>").replace(/^.*<([^>]+)>.*$/, "$1");
  const from = `${fromName.replace(/[<>"]/g, "").slice(0, 60)} via Kompi <${fromAddress}>`;
  let sent = 0;
  let failed = 0;
  for (let i = 0; i < recipients.length; i += 100) {
    const chunk = recipients.slice(i, i + 100);
    const result = await resend.batch.send(chunk.map((r) => {
      const unsub = unsubscribeUrl(r.id);
      return {
        from,
        to: r.email,
        subject: input.subject,
        html: broadcastHtml(input, fromName, unsub),
        text: broadcastText(input, fromName, unsub),
        ...(replyTo ? { replyTo } : {}),
        headers: { "List-Unsubscribe": `<${unsub}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" },
      };
    }));
    if (result.error) failed += chunk.length;
    else sent += chunk.length;
  }
  return { sent, failed };
}
