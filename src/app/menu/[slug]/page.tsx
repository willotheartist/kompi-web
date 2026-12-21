// src/app/menu/[slug]/page.tsx
// Thin wrapper that reuses the public QR menu page at /m/[slug]

export const dynamic = "force-dynamic";

import MPage from "@/app/m/[slug]/page";

export default async function MenuSlugPage({ params }: { params: Promise<{ slug: string }> }) {
  return <MPage params={params} />;
}
