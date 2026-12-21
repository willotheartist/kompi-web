import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { prisma } from "@/lib/prisma";
import { PUBLIC_PROFILE_URL } from "@/lib/urls";
import { getCardInsights } from "@/lib/card-insights";
import { DEFAULT_KCARD_THEME, type KCardThemeState } from "@/components/k-cards/kcard-theme-presets";
import { MediaKitView, type MediaKitCardData } from "@/components/k-cards/media-kit-view";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ handle: string }> };
type CardData = MediaKitCardData;

const load = cache(async (handle: string) => {
  const card = await prisma.kCard.findUnique({ where: { slug: handle.toLowerCase(), user: { bannedAt: null } }, select: { id: true, isPublic: true, data: true, workspaceId: true, slug: true } });
  if (!card?.isPublic || !card.workspaceId || !card.slug) return null;
  const data = (card.data ?? {}) as CardData;
  if (!data.mediaKit?.enabled) return null;
  return { card, data, kit: data.mediaKit };
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { handle } = await params;
  const found = await load(handle);
  if (!found) return { title: "Not found", robots: { index: false } };
  const name = found.data.title || handle;
  return {
    title: `${name} · Media kit`,
    description: found.kit.headline || found.data.subtitle || undefined,
    alternates: { canonical: `${PUBLIC_PROFILE_URL}/${found.card.slug}/kit` },
    robots: { index: false, follow: true },
  };
}

export default async function MediaKitPage({ params }: Props) {
  const { handle } = await params;
  const found = await load(handle);
  if (!found) notFound();
  const { card, data, kit } = found;
  const theme: KCardThemeState = { ...DEFAULT_KCARD_THEME, ...((data.theme ?? {}) as Partial<KCardThemeState>) };
  const name = data.title || card.slug!;
  const showStats = kit.showStats !== false;
  const insights = showStats ? await getCardInsights(card.workspaceId!, card.id, 30) : null;
  return <MediaKitView name={name} slug={card.slug!} data={data} kit={kit} theme={theme} insights={insights} showStats={showStats} />;
}
