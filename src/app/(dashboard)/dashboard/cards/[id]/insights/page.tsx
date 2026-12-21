import { notFound } from "next/navigation";
import { requireUser, getActiveWorkspace } from "@/lib/auth";
import { findOwnedCard } from "@/lib/card-service";
import { getCardInsights } from "@/lib/card-insights";
import { PUBLIC_PROFILE_URL } from "@/lib/urls";
import { CardInsightsView } from "@/components/dashboard/cards/card-insights";
import type { CardBlock } from "@/lib/card-blocks";

export const dynamic = "force-dynamic";
export const metadata = { title: "Card insights" };

const RANGES = [7, 30, 90, 365] as const;

export default async function CardInsightsPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ range?: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const sp = await searchParams;
  const card = await findOwnedCard(user.id, id).catch(() => null);
  const workspace = await getActiveWorkspace(user.id);
  if (!card || !workspace || card.workspaceId !== workspace.id) notFound();
  const range = RANGES.find((r) => String(r) === sp.range) ?? 30;
  const insights = await getCardInsights(workspace.id, card.id, range);
  const data = (card.data ?? {}) as { title?: string; links?: CardBlock[]; avatarDataUrl?: string | null };
  const links = (data.links ?? []).filter((l) => (l.kind ?? "link") === "link").map((l) => ({ id: l.id, title: l.title || l.url, url: l.url, archived: Boolean(l.archived), enabled: l.enabled }));
  return (
    <CardInsightsView
      cardId={card.id}
      title={data.title || "Untitled Card"}
      avatar={data.avatarDataUrl ?? null}
      publicUrl={card.isPublic && card.slug ? `${PUBLIC_PROFILE_URL}/${card.slug}` : null}
      insights={insights}
      links={links}
      ranges={[...RANGES]}
    />
  );
}
