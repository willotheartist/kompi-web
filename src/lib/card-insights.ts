import { Prisma } from "@prisma/client";
import { prisma, rawTable } from "@/lib/prisma";

export type CardInsights = {
  range: number;
  totals: { views: number; visitors: number; clicks: number; ctr: number };
  previous: { views: number; visitors: number; clicks: number; ctr: number };
  daily: { date: string; views: number; clicks: number }[];
  links: { id: string; clicks: number }[];
  sources: { label: string; count: number }[];
  countries: { code: string; count: number }[];
  devices: { label: string; count: number }[];
};

type Row = Record<string, unknown>;
const n = (v: unknown) => Number(v ?? 0);

/** Views, visitors, clicks and where they came from, for one Card over the last `range` days. */
export async function getCardInsights(workspaceId: string, cardId: string, range: number): Promise<CardInsights> {
  const now = new Date();
  const from = new Date(now.getTime() - range * 864e5);
  const prevFrom = new Date(from.getTime() - range * 864e5);
  const ev = rawTable("EngagementEvent");
  const clk = rawTable("KCardLinkClick");
  const viewWhere = (start: Date, end: Date) => Prisma.sql`"workspaceId" = ${workspaceId} AND "value" = ${cardId} AND "type" = 'card_view' AND "createdAt" >= ${start} AND "createdAt" < ${end}`;
  const clickWhere = (start: Date, end: Date) => Prisma.sql`"kcardId" = ${cardId} AND "createdAt" >= ${start} AND "createdAt" < ${end}`;
  const by = (field: string) => Prisma.sql`SELECT COALESCE(NULLIF("context"->>${field}, ''), '') AS k, COUNT(*)::int AS c FROM ${ev} WHERE ${viewWhere(from, now)} GROUP BY 1 ORDER BY 2 DESC LIMIT 25`;

  const [cur, prev, curClicks, prevClicks, dailyViews, dailyClicks, links, sources, countries, devices] = await Promise.all([
    prisma.$queryRaw<Row[]>`SELECT COUNT(*)::int AS views, COUNT(DISTINCT "context"->>'v')::int AS visitors FROM ${ev} WHERE ${viewWhere(from, now)}`,
    prisma.$queryRaw<Row[]>`SELECT COUNT(*)::int AS views, COUNT(DISTINCT "context"->>'v')::int AS visitors FROM ${ev} WHERE ${viewWhere(prevFrom, from)}`,
    prisma.$queryRaw<Row[]>`SELECT COUNT(*)::int AS c FROM ${clk} WHERE ${clickWhere(from, now)}`,
    prisma.$queryRaw<Row[]>`SELECT COUNT(*)::int AS c FROM ${clk} WHERE ${clickWhere(prevFrom, from)}`,
    prisma.$queryRaw<Row[]>`SELECT to_char(date_trunc('day', "createdAt"), 'YYYY-MM-DD') AS d, COUNT(*)::int AS c FROM ${ev} WHERE ${viewWhere(from, now)} GROUP BY 1`,
    prisma.$queryRaw<Row[]>`SELECT to_char(date_trunc('day', "createdAt"), 'YYYY-MM-DD') AS d, COUNT(*)::int AS c FROM ${clk} WHERE ${clickWhere(from, now)} GROUP BY 1`,
    prisma.$queryRaw<Row[]>`SELECT "linkId" AS k, COUNT(*)::int AS c FROM ${clk} WHERE ${clickWhere(from, now)} GROUP BY 1 ORDER BY 2 DESC`,
    prisma.$queryRaw<Row[]>(by("ref")),
    prisma.$queryRaw<Row[]>(by("country")),
    prisma.$queryRaw<Row[]>(by("device")),
  ]);

  const views = n(cur[0]?.views), visitors = n(cur[0]?.visitors), clicks = n(curClicks[0]?.c);
  const pViews = n(prev[0]?.views), pVisitors = n(prev[0]?.visitors), pClicks = n(prevClicks[0]?.c);
  const vMap = new Map(dailyViews.map((r) => [String(r.d), n(r.c)]));
  const cMap = new Map(dailyClicks.map((r) => [String(r.d), n(r.c)]));
  const daily: CardInsights["daily"] = [];
  for (let i = range - 1; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 864e5).toISOString().slice(0, 10);
    daily.push({ date: d, views: vMap.get(d) ?? 0, clicks: cMap.get(d) ?? 0 });
  }

  return {
    range,
    totals: { views, visitors, clicks, ctr: views ? clicks / views : 0 },
    previous: { views: pViews, visitors: pVisitors, clicks: pClicks, ctr: pViews ? pClicks / pViews : 0 },
    daily,
    links: links.map((r) => ({ id: String(r.k), clicks: n(r.c) })),
    // Views from before source tracking have no source and count as Direct.
    sources: merge(sources.map((r) => ({ label: String(r.k) || "Direct", count: n(r.c) }))),
    countries: countries.map((r) => ({ code: String(r.k), count: n(r.c) })),
    devices: devices.map((r) => ({ label: String(r.k) || "Unknown", count: n(r.c) })),
  };
}

function merge(rows: { label: string; count: number }[]) {
  const m = new Map<string, number>();
  for (const r of rows) m.set(r.label, (m.get(r.label) ?? 0) + r.count);
  return [...m].map(([label, count]) => ({ label, count })).sort((a, b) => b.count - a.count);
}
