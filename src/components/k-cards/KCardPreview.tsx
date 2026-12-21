"use client";

import { safePublicHref } from "@/lib/card-content";

//src/components/k-cards/KCardPreview.tsx


import * as React from "react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { KCardMessageDialog } from "./KCardMessageDialog";
import { UserCircle2, Pencil, Share, Check, Lock } from "lucide-react";
import { LinkLogo } from "./LinkLogo";
import { VerifiedBadge } from "./VerifiedBadge";
import { SkinBackdrop, SkinBioSuffix, SkinFooter, SkinHeader, skinButton, skinSizes, skinTitleStyle } from "./kcard-skins";
import type { KCardSkin } from "./kcard-theme-presets";
import type { KCardSticker } from "./kcard-stickers";
import { StickerLayer } from "./StickerLayer";
import { SOCIAL_ICON_MAP, socialHref } from "./social-networks";
import { blockKind, type CardBlock } from "@/lib/card-blocks";
import { visitSource } from "./card-view-tracker";
import { BlockDrop, BlockEmbed, BlockEvents, BlockFaq, BlockHeader, BlockMap, BlockProof, BlockSignup, BlockThumb, LockPrompt, spotlightClass } from "./card-blocks";
import { cardProductPrice, type CardProduct } from "./CardProductsPanel";
import { ProductThumb } from "@/components/store/store-ui";



/** Linktree-style corner buttons: Kompi badge (free plans) and Share. */
function CardTopBar({ showKompiBadge, shareUrl, title }: { showKompiBadge?: boolean; shareUrl?: string; title: string }) {
  const [copied, setCopied] = useState(false);
  async function share() {
    const url = shareUrl || (typeof window !== "undefined" ? window.location.href : "");
    if (!url) return;
    try {
      if (navigator.share) {
        await navigator.share({ title: title || "Kompi", url });
        return;
      }
    } catch {
      return; // share sheet dismissed
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {}
  }
  const chip = "grid size-11 place-items-center rounded-full bg-white/90 text-[#151619] transition-transform hover:scale-105 active:scale-95";
  return (
    <div className="mb-6 flex h-11 items-center justify-between" style={{ fontFamily: "var(--font-primary, system-ui), system-ui, sans-serif" }}>
      {showKompiBadge ? (
        <a href="https://kompi.app" target="_blank" rel="noreferrer" className={cn(chip, "text-[17px] font-semibold tracking-[-0.06em]")} aria-label="Made with Kompi">
          K.
        </a>
      ) : (
        <span />
      )}
      <button type="button" onClick={share} className={cn(chip, "relative")} aria-label="Share this Card">
        {copied ? <Check className="h-[18px] w-[18px]" /> : <Share className="h-[18px] w-[18px]" />}
        {copied && <span className="absolute right-0 top-12 whitespace-nowrap rounded-full bg-[#151619] px-2.5 py-1 text-[12px] font-medium text-white">Link copied</span>}
      </button>
    </div>
  );
}

export type KCardEditTarget = { type: "header" } | { type: "link"; id: string } | { type: "message" } | { type: "products" };

/** Hover outline + "Edit" pill used for in-canvas editing in the Card editor. */
function EditSpot({ onEdit, label, children, className }: { onEdit?: () => void; label: string; children: React.ReactNode; className?: string }) {
  if (!onEdit) return <>{children}</>;
  return (
    <div className={cn("group/spot relative", className)}>
      {children}
      <span aria-hidden className="pointer-events-none absolute -inset-1.5 rounded-[14px] border-[1.5px] border-dashed border-[#3D5AFE] opacity-0 transition-opacity duration-150 group-hover/spot:opacity-100" />
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onEdit();
        }}
        className="absolute -right-2 -top-3 z-10 inline-flex h-6 items-center gap-1 rounded-full bg-[#3D5AFE] px-2.5 text-[11px] font-medium text-white opacity-0 transition-opacity duration-150 focus-visible:opacity-100 group-hover/spot:opacity-100"
        style={{ fontFamily: "var(--font-primary, system-ui), system-ui, sans-serif" }}
      >
        <Pencil className="h-3 w-3" /> {label}
      </button>
    </div>
  );
}

type KCardPreviewProps = {
  wallpaperStyle: React.CSSProperties;
  pageBackground: string;
  previewTitleFont: string;
  previewBodyFont: string;
  title: string;
  subtitle: string;
  titleColor: string;
  pageTextColor: string;
  titleSize: "small" | "large";
  _profileLayout: "classic" | "hero";
  avatarPreview: string | null;
  socials: string[];
  socialUrls?: Record<string, string>;
  visibleLinks: CardBlock[];
  contact?: { enabled: boolean; buttonLabel: string; emailOnly?: boolean; intents?: { key: string; label: string; enabled?: boolean }[] };
  buttonBaseStyles: React.CSSProperties;
  avatarSize: "small" | "medium" | "large";
  headerTextSize: "small" | "medium" | "large";
  avatarShadow: "shadow" | "flat";
  /** builder = small phone preview, public = full-width card, device = fills a scrolling phone screen */
  variant?: "builder" | "public" | "device";
  /** Show each link's site logo inside its button. */
  linkIcons?: boolean;
  /** Pro skin: backdrop, frames and button chrome. */
  skin?: KCardSkin;
  /** Pro: blue verified badge next to the name. */
  verified?: boolean;
  /** Stickers placed on the Card. */
  stickers?: KCardSticker[];
  /** Store products shown under the links. */
  products?: CardProduct[];
  /** Path prefix for product pages, e.g. "/william/p/". */
  productHrefBase?: string;
  /** Let a preview show a product without opening checkout or logging a store visit. */
  onProductPreview?: (product: CardProduct) => void;
  /** Editor only: makes stickers draggable, resizable and rotatable. */
  onStickersChange?: (next: KCardSticker[]) => void;
  /** Editor only: makes parts of the Card clickable to jump to their settings. */
  onEdit?: (target: KCardEditTarget) => void;
  /** Editor only: element the message window renders into (the phone screen). */
  overlayTarget?: HTMLElement | null;
  /** Kompi badge in the top corner (free plans). */
  showKompiBadge?: boolean;
  /** Address the share button shares or copies. */
  shareUrl?: string;
  /** Extra content at the bottom of the Card (e.g. Save contact). */
  footer?: React.ReactNode;
  /** slug of the public Kompi Card, used for analytics */
  slug?: string;
  className?: string;
};

export function KCardPreview({
  wallpaperStyle,
  pageBackground,
  previewTitleFont,
  previewBodyFont,
  title,
  subtitle,
  titleColor,
  pageTextColor,
  titleSize: _titleSize,
  _profileLayout,
  avatarPreview,
  socials,
  socialUrls = {},
  visibleLinks,
  contact,
  buttonBaseStyles,
  avatarSize,
  headerTextSize,
  avatarShadow,
  variant = "builder",
  slug,
  className,
  linkIcons,
  skin,
  verified,
  stickers,
  onStickersChange,
  products,
  productHrefBase,
  onProductPreview,
  onEdit,
  overlayTarget,
  showKompiBadge,
  shareUrl,
  footer,
}: KCardPreviewProps) {
  const isDevice = variant === "device";

  const [contactOpen, setContactOpen] = useState(false);
  const effectiveTitleColor = titleColor || "#f9fafb";
  const effectiveTextColor = pageTextColor || "#cbd5f5";

  // The public page and the editor's phone render at real phone size, so type and
  // buttons are larger there than in the old miniature preview.
  const fullSize = variant === "public" || variant === "device";
  const avatarSizeClass = fullSize
    ? avatarSize === "small" ? "h-20 w-20" : avatarSize === "medium" ? "h-24 w-24" : "h-28 w-28"
    : avatarSize === "small" ? "h-14 w-14" : avatarSize === "medium" ? "h-16 w-16" : "h-20 w-20";

  const titleSizeClass = fullSize
    ? headerTextSize === "small" ? "text-xl" : headerTextSize === "medium" ? "text-2xl" : "text-[28px]"
    : headerTextSize === "small" ? "text-sm" : headerTextSize === "medium" ? "text-base" : "text-lg";

  const subtitleSizeClass = fullSize
    ? headerTextSize === "small" ? "text-[14px]" : headerTextSize === "medium" ? "text-[15px]" : "text-[17px]"
    : headerTextSize === "small" ? "text-[10px]" : headerTextSize === "medium" ? "text-[11px]" : "text-sm";

  const buttonSizeClass = fullSize ? "min-h-[58px] py-3 text-[16px]" : "py-2.5 text-[11px]";

  const sizes = skinSizes(skin, fullSize);
  const titleSkin = skinTitleStyle(skin);
  const btn = (index: number) => {
    const sb = skinButton(skin, index, fullSize);
    return {
      className: sb.className,
      prefix: sb.prefix,
      suffix: sb.suffix,
      style: {
        ...buttonBaseStyles,
        transform: !skin && buttonBaseStyles?.boxShadow?.includes("0 6px 0") ? "translateY(-2px)" : undefined,
        ...sb.style,
      } as React.CSSProperties,
    };
  };

  const headerMarginTop = headerTextSize === "large" ? "mt-2" : "mt-1";

  // If the theme has a real wallpaper (not "none"), use it.
  // Otherwise, use the solid pageBackground color (for the Blank theme).
  const hasWallpaper =
    typeof wallpaperStyle?.background === "string" &&
    wallpaperStyle.background.trim().toLowerCase() !== "none";

  const cardBackgroundStyle: React.CSSProperties = hasWallpaper
    ? wallpaperStyle
    : { backgroundColor: pageBackground || "#020617" };

  const isPublic = variant === "public";

  // Only topics the owner switched on; none means the visitor isn't asked to pick one.
  const intents: { key: string; label: string }[] = (contact?.intents ?? [])
    .filter((i) => i.enabled !== false && i.label?.trim())
    .map(({ key, label }) => ({ key, label }));


  const [lockFor, setLockFor] = useState<CardBlock | null>(null);

  function trackKCardLinkClick(linkId: string, url: string) {
    if (!slug || !url) return;

    const payload = JSON.stringify({ slug, linkId, url, ...visitSource() });

    try {
      if (typeof navigator !== "undefined" && navigator.sendBeacon) {
        const blob = new Blob([payload], { type: "application/json" });
        navigator.sendBeacon("/api/k-cards/clicks", blob);
      } else {
        fetch("/api/k-cards/clicks", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: payload,
          keepalive: true,
        }).catch(() => {
          // best-effort only
        });
      }
    } catch {
      // ignore tracking errors
    }
  }

  return (
    <div
      className={cn("relative", isDevice && "flex min-h-full w-full flex-col", isPublic && "flex min-h-full w-full flex-1 flex-col", className)}
      style={
        isDevice
          ? undefined
          : isPublic
          ? undefined
          : {
              // builder: small phone preview used in UI
              // public: full-width card like Linktree
              width: isPublic ? "min(480px, 100%)" : "min(320px, 24vw)",
              maxWidth: "100%",
              aspectRatio: "320 / 680",
            }
      }
    >
      <div
        className={cn("isolate", isDevice ? "relative flex flex-1 flex-col overflow-hidden" : isPublic ? "relative flex flex-1 flex-col overflow-hidden" : "absolute inset-0 overflow-hidden rounded-[32px]")}
        style={cardBackgroundStyle}
      >
        <SkinBackdrop skin={skin} compact={!fullSize} />
        <div
          className={cn(
            "relative flex w-full flex-col gap-0 px-6 pb-6",
            skin === "win95" && (fullSize ? "pb-14" : "pb-9"),
            isDevice ? "flex-1 pt-12" : isPublic ? "flex-1 px-5 pt-5 sm:px-10 sm:pt-7" : "h-full overflow-hidden rounded-[32px] pt-10",
            previewBodyFont
          )}
        >
          {/* Inner column, so sticker positions are measured from the same point on every page. */}
          <div className="relative flex flex-1 flex-col">
          {stickers && stickers.length > 0 && <StickerLayer stickers={stickers} onChange={onStickersChange} scale={fullSize ? 1 : 0.6} />}
          {fullSize && <CardTopBar showKompiBadge={showKompiBadge} shareUrl={shareUrl} title={title} />}

          {/* header */}
          <EditSpot label="Edit profile" onEdit={onEdit ? () => onEdit({ type: "header" }) : undefined} className={fullSize ? "mb-8" : "mb-5"}>
          <SkinHeader skin={skin} title={title} compact={!fullSize}>
          <div
            className={cn(
              "flex flex-col items-center gap-3.5 text-center",
              previewTitleFont,
              headerMarginTop
            )}
          >
            {_profileLayout === "hero" && avatarPreview ? (
              <div className={cn("w-full overflow-hidden", fullSize ? "-mx-0 aspect-[4/3] rounded-[28px]" : "aspect-[4/3] rounded-[20px]")}>
                <img src={avatarPreview} alt="Profile" className="h-full w-full object-cover" />
              </div>
            ) : (
            <div
              className={cn(
                "overflow-hidden",
                skin === "win95" || skin === "macos" || skin === "arcade" || skin === "terminal" ? "rounded-none" : "rounded-full",
                skin === "arcade" && "ring-4 ring-black [image-rendering:pixelated]",
                skin === "win95" && "[box-shadow:inset_1px_1px_#808080,inset_-1px_-1px_#fff]",
                skin === "terminal" && "ring-1 ring-[#33ff66] grayscale-[0.4] sepia-[0.3]",
                avatarSizeClass,
                avatarShadow === "shadow" && !skin &&
                  "shadow-[0_16px_40px_rgba(0,0,0,0.5)]"
              )}
            >
              {avatarPreview ? (
                <img
                  src={avatarPreview}
                  alt="Profile"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-black/40">
                  <UserCircle2 className="h-8 w-8 text-white" />
                </div>
              )}
            </div>
            )}
            {/* Name and bio sit close together as one unit, clear of the avatar. */}
            <div className="flex flex-col items-center gap-1">
              <div className="flex max-w-full items-center justify-center gap-1.5">
                <span
                  className={cn("min-w-0 font-semibold leading-tight tracking-[-0.01em]", titleSizeClass, sizes.title, titleSkin.className)}
                  style={{ color: effectiveTitleColor, ...titleSkin.style }}
                >
                  {title || "@yourname"}
                </span>
                {verified && <VerifiedBadge size={fullSize ? 22 : 14} />}
              </div>
              <div
                className={cn("max-w-[30ch] leading-snug [text-wrap:balance]", subtitleSizeClass, sizes.bio)}
                style={{ color: effectiveTextColor }}
              >
                {subtitle || "Short bio line for your card."}
                <SkinBioSuffix skin={skin} />
              </div>
            </div>
          </div>
          </SkinHeader>

          </EditSpot>

          {/* socials */}
          <div className={cn("flex flex-wrap items-center justify-center gap-2", fullSize ? "mb-6" : "mb-4")}>
            {socials.map((s) => {
              const Icon = SOCIAL_ICON_MAP[s];
              if (!Icon) return null;
              const href = safePublicHref(socialHref(s, socialUrls[s]));
              return (
                <a
                  key={s}
                  href={href || "#"} 
                  target={href ? "_blank" : undefined}
                  rel={href ? "noreferrer" : undefined}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-black/40 text-white"
                >
                  <Icon className="h-3.5 w-3.5" />
                </a>
              );
            })}
          </div>

          {/* links */}
          <div className={fullSize ? "space-y-3.5" : "space-y-2"}>
            {visibleLinks.length === 0 ? (
              <div className="rounded-full border border-dashed border-white/20 bg-black/30 px-4 py-2 text-center text-[11px] text-white/60">
                Add a link below to see it here.
              </div>
            ) : (
              (() => {
                // Buttons are counted separately so skins that alternate styles stay in step.
                let buttonIndex = 0;
                return (fullSize ? visibleLinks : visibleLinks.slice(0, 8)).map((link) => {
                  const kind = blockKind(link);
                  const edit = onEdit ? () => onEdit({ type: "link", id: link.id }) : undefined;
                  const wrap = (node: React.ReactNode, label = "Edit link") =>
                    isPublic ? <React.Fragment key={link.id}>{node}</React.Fragment> : <EditSpot key={link.id} label={label} onEdit={edit}>{node}</EditSpot>;

                  if (kind === "header") return wrap(<BlockHeader block={link} color={effectiveTextColor} fullSize={fullSize} />, "Edit header");
                  if (kind === "embed") return wrap(<BlockEmbed block={link} fullSize={fullSize} interactive={isPublic} color={effectiveTextColor} />, "Edit player");
                  if (kind === "map") return wrap(<BlockMap block={link} fullSize={fullSize} interactive={isPublic} button={btn(buttonIndex++)} />, "Edit map");
                  if (kind === "faq") return wrap(<BlockFaq block={link} fullSize={fullSize} button={btn(buttonIndex++)} />, "Edit FAQs");
                  if (kind === "event") return wrap(<BlockEvents block={link} fullSize={fullSize} button={btn(buttonIndex++)} accent={effectiveTitleColor} />, "Edit events");
                  if (kind === "drop") return wrap(<BlockDrop block={link} slug={slug} fullSize={fullSize} interactive={isPublic} button={btn(buttonIndex++)} color={effectiveTextColor} accent={effectiveTitleColor} ownerName={title || "this Card"} />, "Edit drop");
                  if (kind === "proof") return wrap(<BlockProof block={link} fullSize={fullSize} button={btn(buttonIndex++)} />, "Edit social proof");
                  if (kind === "signup") return wrap(<BlockSignup block={link} slug={slug} fullSize={fullSize} interactive={isPublic} button={btn(buttonIndex++)} color={effectiveTextColor} accent={effectiveTitleColor} ownerName={title || "this Card"} />, "Edit sign-up");

                  const href = safePublicHref(link.url);
                  const b = btn(buttonIndex++);
                  const media = link.thumb ? <BlockThumb src={link.thumb} fullSize={fullSize} /> : linkIcons && link.url ? (
                    <LinkLogo url={link.url} size={fullSize ? 42 : 24} className={cn("absolute left-2 top-1/2 -translate-y-1/2 border-0 bg-white", fullSize ? "rounded-[10px]" : "rounded-full")} />
                  ) : null;
                  const content = (
                    <>
                      {media}
                      <span className={cn("truncate", (media || link.lock) && (fullSize ? "px-12" : "px-7"))}>
                        {b.prefix}
                        {link.title || "Untitled link"}
                        {b.suffix}
                      </span>
                      {link.lock && <Lock aria-label="Locked" className={cn("absolute top-1/2 -translate-y-1/2 opacity-70", fullSize ? "right-5 h-4 w-4" : "right-3 h-3 w-3")} />}
                    </>
                  );
                  const cls = cn("relative flex w-full items-center justify-center px-4 font-medium transition", buttonSizeClass, (linkIcons || link.thumb) && !fullSize && "min-h-[42px] py-2", spotlightClass(link), b.className);

                  if (isPublic) {
                    return wrap(
                      <a
                        href={link.lock ? "#" : href || "#"}
                        target={href && !link.lock ? "_blank" : undefined}
                        rel={href && !link.lock ? "noreferrer" : undefined}
                        onClick={(e) => {
                          if (link.lock) {
                            e.preventDefault();
                            setLockFor(link);
                          } else if (href) {
                            trackKCardLinkClick(link.id, href);
                          }
                        }}
                        className={cls}
                        style={b.style}
                      >
                        {content}
                      </a>,
                    );
                  }
                  return wrap(
                    <button type="button" onClick={edit} className={cls} style={b.style}>
                      {content}
                    </button>,
                  );
                });
              })()
            )}

            {lockFor && (
              <LockPrompt block={lockFor} slug={slug} onClose={() => setLockFor(null)} onOpened={(url) => trackKCardLinkClick(lockFor.id, url)} />
            )}

            {/* store products */}
            {products && products.length > 0 && (
              <EditSpot label="Edit products" onEdit={onEdit ? () => onEdit({ type: "products" }) : undefined}>
                <div className={fullSize ? "space-y-3.5" : "space-y-2"}>
                  {products.map((p, i) => {
                    const b = btn(visibleLinks.length + i);
                    const href = productHrefBase ? `${productHrefBase}${p.slug}` : undefined;
                    const inner = (
                      <>
                        <ProductThumb type={p.type} cover={p.coverImage} size={fullSize ? 56 : 34} className="border-0" />
                        <span className="min-w-0 flex-1 text-left">
                          <span className={cn("block truncate font-semibold", fullSize ? "text-[16px]" : "text-[11px]")}>{p.title}</span>
                          <span className={cn("block truncate opacity-75", fullSize ? "text-[13.5px]" : "text-[9px]")}>
                            {p.type === "BOOKING" && p.durationMin ? `${p.durationMin} min · ` : ""}
                            {cardProductPrice(p)}
                          </span>
                        </span>
                        <span className={cn("shrink-0 rounded-full px-3 py-1.5 font-semibold", fullSize ? "text-[13px]" : "text-[9px]")} style={{ background: "currentColor" }}>
                          <span style={{ color: (b.style.backgroundColor as string) || (b.style.background as string) || "#fff", filter: "none" }}>{p.buttonLabel || "Get"}</span>
                        </span>
                      </>
                    );
                    const cls = cn("flex w-full items-center gap-3 text-left transition", fullSize ? "min-h-[76px] p-2.5 pr-3" : "min-h-[46px] p-1.5 pr-2", b.className);
                    const style = { ...b.style, borderRadius: Math.min(Number(b.style.borderRadius ?? 18), 22) };
                    return isPublic && href ? (
                      <a
                        key={p.id}
                        href={href}
                        className={cls}
                        style={style}
                        onClick={() => {
                          try {
                            navigator.sendBeacon?.("/api/store/track", new Blob([JSON.stringify({ productId: p.id })], { type: "application/json" }));
                          } catch {}
                        }}
                      >
                        {inner}
                      </a>
                    ) : (
                      <button key={p.id} type="button" className={cls} style={style} onClick={onEdit ? () => onEdit({ type: "products" }) : onProductPreview ? () => onProductPreview(p) : undefined}>
                        {inner}
                      </button>
                    );
                  })}
                </div>
              </EditSpot>
            )}

            {/* contact button */}
            {contact?.enabled && (
              <EditSpot label="Edit button" onEdit={onEdit ? () => onEdit({ type: "message" }) : undefined}>
              <button
                type="button"
                onClick={() => setContactOpen(true)}
                className={cn("flex w-full items-center justify-center px-4 font-medium transition", buttonSizeClass, btn(visibleLinks.length).className)}
                style={btn(visibleLinks.length).style}
              >
                <span className="truncate">
                  {btn(visibleLinks.length).prefix}
                  {contact.buttonLabel || "Message me"}
                  {btn(visibleLinks.length).suffix}
                </span>
              </button>
              </EditSpot>
            )}

{/* contact modal */}
          {contact?.enabled && (
            <KCardMessageDialog
              open={contactOpen}
              onClose={() => setContactOpen(false)}
              ownerName={title || "them"}
              avatar={avatarPreview}
              intents={intents}
              emailOnly={contact.emailOnly}
              slug={isPublic ? slug : undefined}
              container={overlayTarget}
            />
          )}

          </div>

          {/* footer */}
          {fullSize ? (
            <div className="mt-auto flex flex-col items-center gap-3 pb-4 pt-12">
              <SkinFooter skin={skin} seed={slug || title || "kompi"} />
              {footer}
            </div>
          ) : (
            <div className="mt-auto pt-6 text-center text-[10px] text-white/40">
              {slug ? `kompi.app/${slug}` : "kompi.app/yourcard"}
            </div>
          )}
          </div>
        </div>
      </div>
    </div>
  );
}
