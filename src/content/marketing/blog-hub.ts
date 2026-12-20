import type { MarketingPageData } from "@/components/cine/page-types";

export const blogHub: MarketingPageData = {
  path: "/blog",
  title: "Kompi Journal · Guides to link in bio, QR codes, UTMs and creator growth",
  description: "Practical guides on link in bio pages, QR codes, short links, UTM tracking, hashtags and creator growth, from the team behind Kompi.",
  crumbs: [{ name: "Kompi", href: "/" }, { name: "Journal", href: "/blog" }],
  updated: "2026-12-20",
  hero: {
    kicker: "The Kompi Journal",
    title: ["Read it.", "Try it.", "Track it."],
    intro: "Practical guides for people who share, sell and promote online: better link in bio pages, QR codes that get scanned, links you can measure and posts that reach the right people.",
    primary: { label: "Latest articles", href: "#articles" },
    secondary: { label: "Guide library", href: "#library" },
    art: "camera",
    points: ["Practical, step-by-step", "Examples you can copy", "Updated regularly"],
  },
  sections: [
    {
      type: "faq", heading: "About the Journal",
      items: [
        ["Who writes the Kompi Journal?", "The team behind Kompi at WALL AND 5TH LTD, drawing on how people use Cards, QR codes and short links day to day."],
        ["Can I use the examples in my own work?", "Yes. The templates, naming rules and checklists are there to copy and adapt."],
        ["How often are guides updated?", "Guides are reviewed and updated as platforms and Kompi change. Each one shows when it was last updated."],
      ],
    },
  ],
  finale: { line1: "Read it.", line2: "Try it.", word: "Track it.", cta: "Create your free Card" },
};
