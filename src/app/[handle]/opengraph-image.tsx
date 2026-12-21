import { prisma } from "@/lib/prisma";
import { CARD_IMAGE_SIZE, cardShareImage } from "@/lib/card-share-image";

export const alt = "Kompi Card";
export const size = CARD_IMAGE_SIZE;
export const contentType = "image/png";

/** Share image for a public Card: its colours, photo, name and bio. */
export default async function Image({ params }: { params: Promise<{ handle: string }> }) {
  const { handle } = await params;
  const card = await prisma.kCard.findFirst({ where: { slug: handle, isPublic: true, user: { bannedAt: null } }, select: { data: true } });
  return cardShareImage(card?.data, handle);
}
