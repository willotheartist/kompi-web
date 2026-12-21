"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import {
  ArrowLeft, BarChart3, Download, ExternalLink, Eye, Globe2, Lightbulb, Link2, Monitor, MousePointerClick, Pencil, Percent,
  Smartphone, Tablet, Users, type LucideIcon,
} from "lucide-react";
import type { CardInsights } from "@/lib/card-insights";
import { CountUp, Delta, EmptyState, Panel, Rise, Stagger, buttonStyles } from "@/components/dashboard/ui";
import { SOCIAL_ICON_MAP } from "@/components/k-cards/social-networks";
import { LinkLogo } from "@/components/k-cards/LinkLogo";
import { cn } from "@/lib/utils";

type LinkInfo = { id: string; title: string; url: string; archived: boolean; enabled: boolean };
type Props = { cardId: string; title: string; avatar: string | null; publicUrl: string | null; insights: CardInsights; links: LinkInfo[]; ranges: number[] };

const BLUE = "#3D5AFE";
const INK = "#151619";
const DEVICE_ICON: Record<string, LucideIcon> = { Mobile: Smartphone, Desktop: Monitor, Tablet };

const pct = (cur: number, prev: number) => (prev ? ((cur - prev) / prev) * 100 : cur ? null : 0);
const rangeLabel = (r: number) => (r === 365 ? "1 year" : `${r} days`);

function flag(code: string) {
  return /^[A-Z]{2}$/.test(code) ? String.fromCodePoint(code.charCodeAt(0) - 65 + 0x1f1e6, code.charCodeAt(1) - 65 + 0x1f1e6) : "🌍";
}
function countryName(code: string) {
  if (!code) return "Unknown";
  try {
    return new Intl.DisplayNames(["en"], { type: "region" }).of(code) ?? code;
  } catch {
    return code;
  }
}
function csvEscape(v: unknown) {
  const s = String(v ?? "");
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** A labelled bar that grows in, used for sources, countries and devices. */
function BarRow({ label, value, total, icon, delay = 0 }: { label: React.ReactNode; value: number; total: number; icon?: React.ReactNode; delay?: number }) {
  const share = total ? value / total : 0;
  return (
    <li className="relative">
      <div className="relative z-[1] flex items-center gap-3 py-2 pl-3 pr-3 text-[14px]">
        {icon && <span className="grid size-6 shrink-0 place-items-center">{icon}</span>}
        <span className="min-w-0 flex-1 truncate text-[#151619]">{label}</span>
        <span className="tabular-nums text-[#5A5E65]">{value.toLocaleString()}</span>
        <span className="w-11 text-right text-[12px] tabular-nums text-[#A2A6AC]">{Math.round(share * 100)}%</span>
      </div>
      <motion.span
        aria-hidden
        className="absolute inset-y-0.5 left-0 rounded-[9px] bg-[#F1F3F8]"
        initial={{ width: 0 }}
        animate={{ width: `${Math.max(share * 100, 1.5)}%` }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.15 + delay * 0.04 }}
      />
    </li>
  );
}

type Tip = { title: string; text: string };

/** Up to three suggestions worked out from this Card's own numbers. */
function tipsFor(insights: CardInsights, links: LinkInfo[]): Tip[] {
  const { totals, previous } = insights;
  const tips: Tip[] = [];
  const live = links.filter((l) => !l.archived && l.enabled);
  const clicksOf = (id: string) => insights.links.find((r) => r.id === id)?.clicks ?? 0;
  const top = [...live].sort((a, b) => clicksOf(b.id) - clicksOf(a.id))[0];
  const topPos = top ? live.findIndex((l) => l.id === top.id) : -1;
  if (top && totals.clicks >= 10 && topPos >= 2) {
    tips.push({ title: `Move "${top.title}" up`, text: `It gets ${Math.round((clicksOf(top.id) / totals.clicks) * 100)}% of your clicks but sits at number ${topPos + 1}. Put it first, or turn on Spotlight so more visitors see it.` });
  }
  const silent = live.filter((l) => clicksOf(l.id) === 0);
  if (totals.views >= 50 && silent.length) {
    tips.push({ title: `${silent.length} ${silent.length === 1 ? "link has" : "links have"} no clicks`, text: `${silent.slice(0, 2).map((l) => `"${l.title}"`).join(" and ")}${silent.length > 2 ? " and others" : ""} got no clicks in this period. Rename ${silent.length === 1 ? "it" : "them"}, add a thumbnail, or archive ${silent.length === 1 ? "it" : "them"} to keep your Card focused.` });
  }
  if (totals.views >= 50 && totals.ctr < 0.15) {
    tips.push({ title: "Few visitors click a link", text: `Only ${(totals.ctr * 100).toFixed(1)}% of views end in a click. A clear first link with a thumbnail usually lifts this.` });
  }
  const viewTotal = insights.sources.reduce((a, b) => a + b.count, 0);
  const lead = insights.sources[0];
  if (lead && viewTotal >= 30 && lead.count / viewTotal >= 0.6 && lead.label !== "Direct") {
    tips.push({ title: `${lead.label} brings most of your visitors`, text: `${Math.round((lead.count / viewTotal) * 100)}% of views come from ${lead.label}. Add your Card to your other profiles and email signature to reach people beyond it.` });
  }
  if (previous.views >= 20) {
    const change = (totals.views - previous.views) / previous.views;
    if (change <= -0.3) tips.push({ title: "Views are down", text: `Views fell ${Math.round(-change * 100)}% on the previous period. Share a new link or post your Card again.` });
    else if (change >= 0.3) tips.push({ title: "Views are up", text: `Views rose ${Math.round(change * 100)}% on the previous period. A Sign-up form now would turn that attention into contacts.` });
  }
  const mobile = insights.devices.find((d) => d.label === "Mobile")?.count ?? 0;
  if (viewTotal >= 30 && mobile / viewTotal >= 0.8) {
    tips.push({ title: "Most visitors are on phones", text: `${Math.round((mobile / viewTotal) * 100)}% visit from a phone. For app links, use Devices to send iPhone and Android visitors straight to the right store.` });
  }
  return tips.slice(0, 3);
}

export function CardInsightsView({ cardId, title, avatar, publicUrl, insights, links, ranges }: Props) {
  const router = useRouter();
  const [pending, setPending] = useState<number | null>(null);
  const { totals, previous, daily } = insights;
  const range = insights.range;

  const linkRows = useMemo(() => {
    const byId = new Map(links.map((l) => [l.id, l]));
    const counted = insights.links.map((r) => ({ ...r, info: byId.get(r.id) }));
    const silent = links.filter((l) => !l.archived && l.enabled && !insights.links.some((r) => r.id === l.id)).map((l) => ({ id: l.id, clicks: 0, info: l }));
    return [...counted, ...silent];
  }, [insights.links, links]);
  const topClicks = Math.max(1, ...linkRows.map((r) => r.clicks));
  const viewTotal = insights.sources.reduce((s, r) => s + r.count, 0);
  const tips = useMemo(() => tipsFor(insights, links), [insights, links]);

  function setRange(r: number) {
    if (r === range) return;
    setPending(r);
    router.push(`/dashboard/cards/${cardId}/insights?range=${r}`, { scroll: false });
  }

  function exportCsv() {
    const rows: string[] = [];
    const push = (...cells: unknown[]) => rows.push(cells.map(csvEscape).join(","));
    push("Kompi Card insights", title, `${daily[0]?.date ?? ""} to ${daily[daily.length - 1]?.date ?? ""}`);
    push();
    push("Views", "Unique visitors", "Clicks", "Click rate");
    push(totals.views, totals.visitors, totals.clicks, `${(totals.ctr * 100).toFixed(1)}%`);
    push();
    push("Date", "Views", "Clicks");
    daily.forEach((d) => push(d.date, d.views, d.clicks));
    push();
    push("Link", "Address", "Clicks", "Click rate");
    linkRows.forEach((r) => push(r.info?.title ?? "Removed link", r.info?.url ?? "", r.clicks, totals.views ? `${((r.clicks / totals.views) * 100).toFixed(1)}%` : ""));
    push();
    push("Source", "Views");
    insights.sources.forEach((s) => push(s.label, s.count));
    push();
    push("Country", "Views");
    insights.countries.forEach((c) => push(countryName(c.code), c.count));
    push();
    push("Device", "Views");
    insights.devices.forEach((d) => push(d.label, d.count));
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([rows.join("\n")], { type: "text/csv;charset=utf-8" }));
    a.download = `kompi-card-insights-${range}d.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  const kpis: { label: string; value: number; delta: number | null; icon: LucideIcon; tint: string; color: string; hint: string; format?: (n: number) => string }[] = [
    { label: "Views", value: totals.views, delta: pct(totals.views, previous.views), icon: Eye, tint: "#E6ECFA", color: BLUE, hint: "Times your Card was opened" },
    { label: "Unique visitors", value: totals.visitors, delta: pct(totals.visitors, previous.visitors), icon: Users, tint: "#E7F0EA", color: "#2F7D55", hint: "Counted once a day each" },
    { label: "Clicks", value: totals.clicks, delta: pct(totals.clicks, previous.clicks), icon: MousePointerClick, tint: "#FBEEDF", color: "#C76A1C", hint: "Taps on your links" },
    { label: "Click rate", value: totals.ctr * 100, delta: pct(totals.ctr, previous.ctr), icon: Percent, tint: "#FBE4FA", color: "#B24BB0", hint: "Clicks per view", format: (n) => `${n.toFixed(1)}%` },
  ];

  return (
    <div className={cn("transition-opacity duration-300", pending && "opacity-60")}>
      <header className="mb-7 flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div className="flex min-w-0 items-center gap-4">
          <Link href="/dashboard/cards" aria-label="Back to Kompi Cards" className={buttonStyles.icon}><ArrowLeft size={18} /></Link>
          <span className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-full border border-[#E3E5E7] bg-[#FBE4FA] text-[18px] font-medium">
            {avatar ? <img src={avatar} alt="" className="h-full w-full object-cover" /> : title.slice(0, 1).toUpperCase()}
          </span>
          <div className="min-w-0">
            <p className="mb-1 flex items-center gap-2 text-[12px] font-medium uppercase tracking-[0.1em] text-[#80858C]"><BarChart3 size={14} /> Insights</p>
            <motion.h1 initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }} className="truncate text-[28px] font-medium leading-tight tracking-[-0.05em] sm:text-[32px]">
              {title}
            </motion.h1>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative inline-flex rounded-full bg-[#EDEEF0] p-1" role="tablist" aria-label="Date range">
            {ranges.map((r) => {
              const on = (pending ?? range) === r;
              return (
                <button key={r} role="tab" aria-selected={on} onClick={() => setRange(r)} className={cn("relative h-9 rounded-full px-3.5 text-[14px] font-medium transition-colors", on ? "text-[#151619]" : "text-[#5A5E65] hover:text-[#151619]")}>
                  {on && <motion.span layoutId="ci-range" className="absolute inset-0 rounded-full border border-[#DCDEE2] bg-white" transition={{ duration: 0.28, ease: [0.2, 0.75, 0.2, 1] }} />}
                  <span className="relative">{rangeLabel(r)}</span>
                </button>
              );
            })}
          </div>
          <button onClick={exportCsv} className={buttonStyles.secondary}><Download size={16} /> Export CSV</button>
          <Link href={`/k-cards?cardId=${cardId}`} className={buttonStyles.secondary}><Pencil size={15} /> Edit</Link>
          {publicUrl && <a href={publicUrl} target="_blank" rel="noreferrer" className={buttonStyles.secondary}><ExternalLink size={15} /> View</a>}
        </div>
      </header>

      <Stagger className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {kpis.map((k) => (
          <Rise key={k.label} className="rounded-[16px] border border-[#E3E5E7] bg-white p-4 sm:p-5">
            <div className="flex items-center gap-2 text-[13px] text-[#696C72] sm:text-[14px]">
              <span className="grid size-7 place-items-center rounded-[8px]" style={{ background: k.tint, color: k.color }}><k.icon size={15} strokeWidth={2} /></span>
              {k.label}
            </div>
            <div className="mt-4 flex items-end justify-between gap-2">
              <CountUp value={k.value} format={k.format} className="text-[30px] font-medium leading-none tracking-[-0.05em] sm:text-[36px]" />
              <Delta value={k.delta} />
            </div>
            <p className="mt-3 truncate text-[12px] text-[#8A9099]">{k.hint}</p>
          </Rise>
        ))}
      </Stagger>

      {totals.views === 0 && totals.clicks === 0 ? (
        <Rise className="mt-4">
          <EmptyState icon={BarChart3} title="No visits in this period yet">
            Share your Card in your bio, on a QR code or in a message. Views and clicks show up here as they happen.
          </EmptyState>
        </Rise>
      ) : (
        <>
          {tips.length > 0 && (
            <Rise className="mt-4">
              <Panel title="Tips" icon={Lightbulb} bodyClassName="p-0">
                <ul className="grid divide-y divide-[#F0F1F3] md:grid-cols-3 md:divide-x md:divide-y-0">
                  {tips.map((t) => (
                    <li key={t.title} className="flex gap-3 px-5 py-4">
                      <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-[8px] bg-[#FDF6EC] text-[#9A5B14]"><Lightbulb size={14} /></span>
                      <span>
                        <span className="block text-[14px] font-medium text-[#151619]">{t.title}</span>
                        <span className="mt-1 block text-[13px] leading-relaxed text-[#696C72]">{t.text}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </Panel>
            </Rise>
          )}

          <Rise className="mt-4">
            <Panel title="Views and clicks" icon={BarChart3} action={
              <span className="flex items-center gap-4 text-[13px] text-[#696C72]">
                <span className="flex items-center gap-1.5"><span className="size-2 rounded-full" style={{ background: BLUE }} /> Views</span>
                <span className="flex items-center gap-1.5"><span className="size-2 rounded-full" style={{ background: INK }} /> Clicks</span>
              </span>
            }>
              <div className="h-[260px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={daily} margin={{ top: 8, right: 4, left: -18, bottom: 0 }}>
                    <defs>
                      <linearGradient id="ci-views" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={BLUE} stopOpacity={0.18} /><stop offset="100%" stopColor={BLUE} stopOpacity={0} /></linearGradient>
                    </defs>
                    <CartesianGrid vertical={false} stroke="#EDEEF0" />
                    <XAxis dataKey="date" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: "#8A9099" }} minTickGap={28} tickFormatter={(d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString(undefined, { day: "numeric", month: "short", timeZone: "UTC" })} />
                    <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: "#8A9099" }} width={44} />
                    <Tooltip cursor={{ stroke: "#CDD1D7" }} contentStyle={{ borderRadius: 12, border: "1px solid #E3E5E7", boxShadow: "none", fontSize: 13 }} labelFormatter={(d) => new Date(`${d}T00:00:00Z`).toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" })} />
                    <Area type="monotone" dataKey="views" name="Views" stroke={BLUE} strokeWidth={2} fill="url(#ci-views)" />
                    <Area type="monotone" dataKey="clicks" name="Clicks" stroke={INK} strokeWidth={2} fill="transparent" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Panel>
          </Rise>

          <Rise className="mt-4">
            <Panel title="Links" icon={Link2} bodyClassName="p-0">
              {linkRows.length === 0 ? (
                <p className="px-6 py-5 text-[14px] text-[#80858C]">This Card has no links yet.</p>
              ) : (
                <ul className="divide-y divide-[#F0F1F3]">
                  {linkRows.map((r, i) => (
                    <li key={r.id} className="flex items-center gap-4 px-5 py-3.5 sm:px-6">
                      <span className="w-5 text-right text-[13px] tabular-nums text-[#A2A6AC]">{i + 1}</span>
                      {r.info ? <LinkLogo url={r.info.url} size={36} /> : <span className="grid size-9 place-items-center rounded-[10px] bg-[#F3F4F5] text-[#A2A6AC]"><Link2 size={16} /></span>}
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[14px] font-medium text-[#151619]">{r.info?.title ?? "Removed link"}{r.info?.archived && <span className="ml-2 rounded-[5px] bg-[#F1F2F4] px-1.5 py-0.5 text-[11px] font-medium text-[#80858C]">Archived</span>}</p>
                        <div className="mt-1.5 h-1.5 w-full max-w-[420px] overflow-hidden rounded-full bg-[#F1F2F4]">
                          <motion.div className="h-full rounded-full" style={{ background: BLUE }} initial={{ width: 0 }} animate={{ width: `${(r.clicks / topClicks) * 100}%` }} transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.1 + i * 0.03 }} />
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-[15px] font-medium tabular-nums">{r.clicks.toLocaleString()}</p>
                        <p className="text-[12px] tabular-nums text-[#8A9099]">{totals.views ? `${((r.clicks / totals.views) * 100).toFixed(1)}% of views` : "—"}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
          </Rise>

          <div className="mt-4 grid gap-4 lg:grid-cols-3">
            <Rise>
              <Panel title="Sources" icon={Link2} className="h-full">
                <ul className="space-y-1">
                  {insights.sources.slice(0, 8).map((s, i) => {
                    const Icon = SOCIAL_ICON_MAP[s.label];
                    return <BarRow key={s.label} delay={i} label={s.label} value={s.count} total={viewTotal} icon={Icon ? <Icon className="h-4 w-4" /> : <Globe2 className="h-4 w-4 text-[#80858C]" />} />;
                  })}
                </ul>
              </Panel>
            </Rise>
            <Rise>
              <Panel title="Countries" icon={Globe2} className="h-full">
                <ul className="space-y-1">
                  {insights.countries.slice(0, 8).map((c, i) => (
                    <BarRow key={c.code || "unknown"} delay={i} label={countryName(c.code)} value={c.count} total={viewTotal} icon={<span className="text-[16px] leading-none">{flag(c.code)}</span>} />
                  ))}
                </ul>
              </Panel>
            </Rise>
            <Rise>
              <Panel title="Devices" icon={Smartphone} className="h-full">
                <ul className="space-y-1">
                  {insights.devices.map((d, i) => {
                    const Icon = DEVICE_ICON[d.label] ?? Monitor;
                    return <BarRow key={d.label} delay={i} label={d.label} value={d.count} total={viewTotal} icon={<Icon className="h-4 w-4 text-[#5A5E65]" />} />;
                  })}
                </ul>
              </Panel>
            </Rise>
          </div>
          <p className="mt-4 text-[12px] text-[#A2A6AC]">Sources, countries and devices are recorded from 21 December 2026. Earlier views show as Direct and Unknown.</p>
        </>
      )}
    </div>
  );
}
