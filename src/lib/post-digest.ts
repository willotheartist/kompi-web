import { prisma } from "./prisma";
import { appUrl } from "./urls";
import { escapeHtml, sendEmail, emailConfigured } from "./email";
import { PLATFORMS, PLATFORM_IDS, composeUrl, type PlatformId } from "./posts";

/** Emails each workspace's team the posts planned for the next 24 hours, once per post. */
export async function sendPostDigests(now = new Date()) {
  if (!emailConfigured()) return { workspaces: 0, posts: 0 };
  const until = new Date(now.getTime() + 864e5);
  const due = await prisma.scheduledPost.findMany({
    where: { status: "planned", remindedAt: null, scheduledAt: { gte: now, lt: until } },
    orderBy: { scheduledAt: "asc" },
    take: 2000,
    include: { workspace: { select: { name: true, owner: { select: { email: true } }, members: { select: { user: { select: { email: true } } } } } } },
  });
  const groups = new Map<string, typeof due>();
  for (const p of due) groups.set(p.workspaceId, [...(groups.get(p.workspaceId) ?? []), p]);

  let sent = 0;
  for (const posts of groups.values()) {
    const ws = posts[0].workspace;
    const to = [...new Set([ws.owner.email, ...ws.members.map((m) => m.user.email)].filter(Boolean))];
    const rows = posts
      .map((p) => {
        const platforms = p.platforms.filter((x): x is PlatformId => (PLATFORM_IDS as string[]).includes(x));
        const time = p.scheduledAt.toISOString().slice(11, 16);
        const buttons = platforms
          .map((id) => {
            const href = composeUrl(id, p.caption, p.link);
            return href ? `<a href="${escapeHtml(href)}" style="display:inline-block;margin:0 6px 6px 0;padding:7px 12px;border:1px solid #E3E5E7;border-radius:999px;color:#151619;text-decoration:none;font-size:13px">Post on ${PLATFORMS[id].label}</a>` : "";
          })
          .join("");
        const caption = escapeHtml(p.caption.length > 600 ? `${p.caption.slice(0, 597)}…` : p.caption).replace(/\n/g, "<br>");
        return `<div style="border:1px solid #E3E5E7;border-radius:14px;padding:16px;margin:0 0 12px">
<p style="margin:0 0 6px;font-size:13px;color:#696C72">${time} UTC · ${escapeHtml(platforms.map((id) => PLATFORMS[id].label).join(", "))}</p>
<p style="margin:0 0 12px;font-size:15px;line-height:1.5;color:#151619">${caption}</p>${buttons}</div>`;
      })
      .join("");
    const html = `<div style="font-family:system-ui,-apple-system,sans-serif;max-width:560px;margin:0 auto;padding:24px">
<p style="margin:0 0 4px;font-size:13px;color:#80858C">${escapeHtml(ws.name)}</p>
<h1 style="margin:0 0 18px;font-size:22px;letter-spacing:-0.02em;color:#151619">${posts.length === 1 ? "1 post" : `${posts.length} posts`} to go out today</h1>
${rows}
<p style="margin:18px 0 0"><a href="${appUrl("/dashboard/planner")}" style="display:inline-block;padding:11px 18px;border-radius:10px;background:#151619;color:#fff;text-decoration:none;font-size:14px">Open the planner</a></p>
<p style="margin:18px 0 0;font-size:12px;color:#A2A6AC">For Instagram and TikTok, open the planner on your phone to copy the caption and save the image.</p></div>`;
    const text = posts.map((p) => `${p.scheduledAt.toISOString().slice(11, 16)} UTC: ${p.caption}${p.link ? `\n${p.link}` : ""}`).join("\n\n");
    for (const email of to) {
      try {
        await sendEmail({ to: email, subject: posts.length === 1 ? "Your post for today" : `Your ${posts.length} posts for today`, html, text });
        sent++;
      } catch {
        // One failed address shouldn't stop the rest.
      }
    }
    await prisma.scheduledPost.updateMany({ where: { id: { in: posts.map((p) => p.id) } }, data: { remindedAt: now } });
  }
  return { workspaces: groups.size, posts: due.length, emails: sent };
}
