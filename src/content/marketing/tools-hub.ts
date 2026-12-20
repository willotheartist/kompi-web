import type { MarketingPageData } from "@/components/cine/page-types";

export const toolsHub: MarketingPageData = {
  path: "/tools",
  title: "Free online tools for creators and small businesses · Kompi",
  description: "Free tools that run in your browser: word and character counters, caption, bio and hashtag generators, PDF converters, a UTM builder, WhatsApp link generator, calculators and more.",
  crumbs: [{ name: "Kompi", href: "/" }, { name: "Free tools", href: "/tools" }],
  updated: "2026-12-20",
  hero: {
    kicker: "The Kompi toolkit",
    title: ["Small tools.", "Useful every", "day."],
    intro: "Write, format, convert, calculate and share. Every tool is free, needs no sign-up and runs in your browser, so your text and files stay on your device.",
    primary: { label: "Browse the tools", href: "#directory" },
    secondary: { label: "Create a free account", href: "https://app.kompi.app/signup" },
    art: "key",
    points: ["Free, no sign-up", "Runs in your browser", "Pin favourites to your dashboard"],
  },
  sections: [
    {
      type: "prose", kicker: "About the toolkit", heading: "Everyday jobs, done in seconds.",
      body: [
        "The Kompi toolkit covers the small jobs that come up every day when you create, sell and share online: checking a caption's length, writing a bio, tagging a campaign link, turning photos into a PDF or working out what to charge.",
        "Most tools run entirely in your browser. Text you paste and files you choose aren't uploaded to Kompi, which makes them safe for drafts, client documents and private files.",
        "If you use a tool often, create a free Kompi account and pin it to your dashboard, next to your [link in bio Card](/features/kompi-cards), [QR codes](/qr-code-generator) and [short links](/features/url-shortener).",
      ],
      bullets: ["Writing: word and character counters, case converter", "Social: caption, bio, hashtag, title and username generators", "Files: image to PDF, PDF to image", "Business: hourly rate, profit margin, barcodes", "Marketing: UTM builder, WhatsApp link generator"],
    },
    {
      type: "faq", heading: "Free tools FAQs",
      items: [
        ["Are Kompi's tools really free?", "Yes. Every tool on this page is free to use, with no sign-up and no usage limits."],
        ["Do the tools upload my files or text?", "Most tools run entirely in your browser, so your text and files stay on your device. The WhatsApp link generator only sends data to Kompi if you choose to save a link as a Kompi short link."],
        ["Are the generators AI-powered?", "No. The caption, bio, hashtag, title and username generators build suggestions from proven patterns and the words you enter, in your browser."],
        ["Can I keep my favourite tools in one place?", "Yes. Create a free Kompi account and pin tools to your dashboard."],
      ],
    },
  ],
  finale: { line1: "Small tools.", line2: "Useful every", word: "day.", cta: "Create a free account" },
};
