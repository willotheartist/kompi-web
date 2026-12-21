import type React from "react";
import { Globe2, Linkedin, Mail, Phone } from "lucide-react";
import {
  siApplemusic, siBehance, siBluesky, siBuymeacoffee, siCashapp, siDiscord, siDribbble, siEtsy, siFacebook,
  siGithub, siInstagram, siKick, siKofi, siMedium, siPatreon, siPaypal, siPinterest, siReddit, siSignal,
  siSnapchat, siSoundcloud, siSpotify, siStrava, siSubstack, siTelegram, siThreads, siTiktok, siTumblr,
  siTwitch, siVenmo, siVimeo, siWhatsapp, siX, siYoutube, type SimpleIcon,
} from "simple-icons";

type IconComponent = React.ComponentType<React.SVGProps<SVGSVGElement>>;

/** Brand mark from Simple Icons (CC0), drawn in currentColor so it follows the theme. */
function brand(icon: SimpleIcon): IconComponent {
  function BrandIcon(props: React.SVGProps<SVGSVGElement>) {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
        <path d={icon.path} />
      </svg>
    );
  }
  BrandIcon.displayName = `Brand(${icon.title})`;
  return BrandIcon;
}

export type SocialNetwork = { name: string; icon: IconComponent; placeholder: string };

/** Networks offered in the picker, most used first. `name` is what Cards store. */
export const SOCIAL_NETWORKS: SocialNetwork[] = [
  { name: "Instagram", icon: brand(siInstagram), placeholder: "https://instagram.com/yourname" },
  { name: "TikTok", icon: brand(siTiktok), placeholder: "https://www.tiktok.com/@yourname" },
  { name: "YouTube", icon: brand(siYoutube), placeholder: "https://youtube.com/@yourchannel" },
  { name: "X", icon: brand(siX), placeholder: "https://x.com/yourname" },
  { name: "Threads", icon: brand(siThreads), placeholder: "https://www.threads.net/@yourname" },
  { name: "Facebook", icon: brand(siFacebook), placeholder: "https://facebook.com/yourpage" },
  { name: "LinkedIn", icon: Linkedin, placeholder: "https://www.linkedin.com/in/yourprofile" },
  { name: "WhatsApp", icon: brand(siWhatsapp), placeholder: "https://wa.me/441234567890" },
  { name: "Snapchat", icon: brand(siSnapchat), placeholder: "https://snapchat.com/add/yourname" },
  { name: "Pinterest", icon: brand(siPinterest), placeholder: "https://pinterest.com/yourname" },
  { name: "Spotify", icon: brand(siSpotify), placeholder: "https://open.spotify.com/artist/…" },
  { name: "Apple Music", icon: brand(siApplemusic), placeholder: "https://music.apple.com/…" },
  { name: "SoundCloud", icon: brand(siSoundcloud), placeholder: "https://soundcloud.com/yourname" },
  { name: "Twitch", icon: brand(siTwitch), placeholder: "https://twitch.tv/yourname" },
  { name: "Kick", icon: brand(siKick), placeholder: "https://kick.com/yourname" },
  { name: "Discord", icon: brand(siDiscord), placeholder: "https://discord.gg/invite" },
  { name: "Telegram", icon: brand(siTelegram), placeholder: "https://t.me/yourname" },
  { name: "Signal", icon: brand(siSignal), placeholder: "https://signal.me/#p/…" },
  { name: "Bluesky", icon: brand(siBluesky), placeholder: "https://bsky.app/profile/you.bsky.social" },
  { name: "Reddit", icon: brand(siReddit), placeholder: "https://reddit.com/user/yourname" },
  { name: "Tumblr", icon: brand(siTumblr), placeholder: "https://yourname.tumblr.com" },
  { name: "Substack", icon: brand(siSubstack), placeholder: "https://yourname.substack.com" },
  { name: "Medium", icon: brand(siMedium), placeholder: "https://medium.com/@yourname" },
  { name: "Patreon", icon: brand(siPatreon), placeholder: "https://patreon.com/yourname" },
  { name: "Ko-fi", icon: brand(siKofi), placeholder: "https://ko-fi.com/yourname" },
  { name: "Buy Me a Coffee", icon: brand(siBuymeacoffee), placeholder: "https://buymeacoffee.com/yourname" },
  { name: "PayPal", icon: brand(siPaypal), placeholder: "https://paypal.me/yourname" },
  { name: "Cash App", icon: brand(siCashapp), placeholder: "https://cash.app/$yourname" },
  { name: "Venmo", icon: brand(siVenmo), placeholder: "https://venmo.com/u/yourname" },
  { name: "Etsy", icon: brand(siEtsy), placeholder: "https://etsy.com/shop/yourshop" },
  { name: "GitHub", icon: brand(siGithub), placeholder: "https://github.com/yourname" },
  { name: "Behance", icon: brand(siBehance), placeholder: "https://behance.net/yourname" },
  { name: "Dribbble", icon: brand(siDribbble), placeholder: "https://dribbble.com/yourname" },
  { name: "Vimeo", icon: brand(siVimeo), placeholder: "https://vimeo.com/yourname" },
  { name: "Strava", icon: brand(siStrava), placeholder: "https://strava.com/athletes/…" },
  { name: "Email", icon: Mail, placeholder: "you@example.com" },
  { name: "Phone", icon: Phone, placeholder: "+44 7700 900123" },
  { name: "Website", icon: Globe2, placeholder: "https://your-site.com" },
];

/** Every name a Card may have stored, including the old "Twitter" entry (now drawn as X). */
export const SOCIAL_ICON_MAP: Record<string, IconComponent> = {
  ...Object.fromEntries(SOCIAL_NETWORKS.map((n) => [n.name, n.icon])),
  Twitter: brand(siX),
};

export const SOCIAL_NAMES = SOCIAL_NETWORKS.map((n) => n.name);

export function socialPlaceholder(name: string): string {
  if (name === "Twitter") return "https://x.com/yourname";
  return SOCIAL_NETWORKS.find((n) => n.name === name)?.placeholder ?? "https://your-link.com";
}

export { socialHref } from "@/lib/card-content";
