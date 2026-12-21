import { ImageResponse } from "next/og";
import { PUBLIC_PROFILE_URL } from "@/lib/urls";

export const CARD_IMAGE_SIZE = { width: 1200, height: 630 };

export type CardImageData = { title?: string; subtitle?: string; avatarDataUrl?: string | null; seo?: { title?: string; description?: string }; theme?: { wallpaper?: string; pageBackground?: string; titleColor?: string; pageTextColor?: string } };

/** Share image for a public Card: its colours, photo, name and bio. */
export function cardShareImage(data: unknown, handle: string) {
  const d = (data ?? {}) as CardImageData;
  const t = d.theme ?? {};
  const wall = t.wallpaper?.trim() ?? "";
  // Gradients and solid colours render; uploaded images fall back to the page colour.
  const background = /^(linear|radial)-gradient\(/.test(wall) && !wall.includes("url(") ? wall : t.pageBackground || "#151619";
  const avatar = d.avatarDataUrl && /^data:image\/(png|jpe?g);base64,|^https:\/\//.test(d.avatarDataUrl) ? d.avatarDataUrl : null;
  const name = (d.seo?.title || d.title || `@${handle}`).slice(0, 60);
  const bio = (d.seo?.description || d.subtitle || "").slice(0, 120);
  const host = `${PUBLIC_PROFILE_URL.replace(/^https?:\/\//, "")}/${handle}`;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background, color: t.titleColor || "#ffffff", padding: 80, textAlign: "center" }}>
        {avatar && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={avatar} alt="" width={168} height={168} style={{ borderRadius: 999, objectFit: "cover", marginBottom: 36 }} />
        )}
        <div style={{ fontSize: 68, fontWeight: 700, letterSpacing: -2, lineHeight: 1.05 }}>{name}</div>
        {bio && <div style={{ marginTop: 18, fontSize: 30, color: t.pageTextColor || "rgba(255,255,255,0.8)", maxWidth: 900 }}>{bio}</div>}
        <div style={{ position: "absolute", bottom: 48, display: "flex", alignItems: "center", gap: 12, fontSize: 24, color: t.pageTextColor || "rgba(255,255,255,0.75)" }}>{host}</div>
      </div>
    ),
    CARD_IMAGE_SIZE,
  );
}
