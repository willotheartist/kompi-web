import type { IconName } from "./icon";

export type Cta = { label: string; href: string };
export type Crumb = { name: string; href: string };

export type Hero = {
  kicker: string;
  /** Rendered as line one, then line two with the last word in the lettering style. */
  title: [string, string, string];
  intro: string;
  primary: Cta;
  secondary?: Cta;
  /** A film folder with wide/tall .mp4 and .webp, e.g. "/customers-site/film/brands". */
  film?: string;
  /** Shown instead of a film: a light hero with this 3D object or photo. */
  art?: string;
  points?: string[];
  /** A one-line title with a short note beside it, so the first section sits above the fold. */
  compact?: boolean;
};

export type Section =
  | { type: "prose"; id?: string; kicker?: string; heading: string; body: string[]; bullets?: string[]; aside?: { title: string; items: string[] } }
  | { type: "features"; id?: string; kicker?: string; heading: string; intro?: string; items: { icon?: IconName; art?: string; title: string; text: string; href?: string }[]; tone?: "lime" | "dark" | "fog" | "white" }
  | { type: "steps"; id?: string; kicker?: string; heading: string; intro?: string; steps: { title: string; text: string }[] }
  | { type: "split"; id?: string; kicker?: string; heading: string; body: string[]; bullets?: string[]; art: string; photo?: boolean; reverse?: boolean; cta?: Cta; tone?: "lime" | "dark" | "fog" | "white" }
  | { type: "compare"; id?: string; kicker?: string; heading: string; intro?: string; columns: string[]; rows: string[][]; note?: string }
  | { type: "stats"; id?: string; items: { value: string; label: string }[] }
  | { type: "plans"; id?: string; heading: string; intro?: string; hideHeading?: boolean }
  | { type: "faq"; id?: string; heading: string; items: [string, string][] }
  | { type: "related"; id?: string; heading: string; links: { title: string; text: string; href: string; art?: string }[] };

export type MarketingPageData = {
  path: string;
  title: string;
  description: string;
  crumbs: Crumb[];
  hero: Hero;
  sections: Section[];
  finale?: { line1: string; line2: string; word: string; cta?: string };
  /** Adds SoftwareApplication schema for product pages. */
  product?: { name: string; category: string };
  updated?: string;
};
