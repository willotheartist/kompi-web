import type { MarketingPageData } from "@/components/cine/page-types";

const APP = "https://app.kompi.app";

export const kompiSuite: MarketingPageData = {
  path: "/kompi-suite",
  title: "Kompi Suite · Link in bio, QR codes, short links, store and free tools",
  description:
    "Everything Kompi does in one place: link in bio Cards with a store, branded QR codes, a URL shortener with analytics, website chat and 23 free tools for creators and small businesses.",
  crumbs: [{ name: "Kompi", href: "/" }, { name: "Kompi Suite", href: "/kompi-suite" }],
  updated: "2026-12-20",
  hero: {
    kicker: "Kompi Suite",
    title: ["One account.", "Every", "link."],
    intro:
      "Kompi brings the tools you use to share online and in person into one dashboard: a link in bio page that sells, QR codes that stay up to date, short links you can track and a toolkit for everyday jobs.",
    primary: { label: "Create your free account", href: `${APP}/signup` },
    secondary: { label: "Browse free tools", href: "/tools" },
    film: "/customers-site/film/agencies",
    points: ["Free plan available", "One dashboard", "Analytics across links and codes"],
  },
  sections: [
    {
      type: "features",
      kicker: "Products",
      heading: "The Kompi suite.",
      intro: "Use one product or all of them. They share a workspace, a plan and a set of analytics.",
      tone: "fog",
      items: [
        { art: "pass", title: "Kompi Cards", text: "A link in bio page and digital business card with links, socials, a message button and save-contact.", href: "/features/kompi-cards" },
        { art: "shop", title: "Kompi store", text: "Sell downloads, take paid bookings, charge for private links, accept tips and give away lead magnets.", href: "/#shop" },
        { art: "qr", title: "QR code generator", text: "Branded QR codes with your logo, colours and frames. Dynamic codes can change destination after printing.", href: "/qr-code-generator" },
        { art: "chain", title: "URL shortener", text: "Readable custom short links with editable destinations and visits by source, country and device.", href: "/features/url-shortener" },
        { art: "mic", title: "Kompi Chat", text: "A branded chat widget for your website that answers FAQs from your own content and captures leads.", href: "/chat" },
        { art: "key", title: "Free tools", text: "23 free tools, from a UTM builder and WhatsApp link generator to PDF converters and caption writers.", href: "/tools" },
        { art: "stats", title: "Analytics", text: "Visits through your short links and dynamic QR codes, plus Card views and messages, in one report.", href: "/#analytics" },
        { art: "camera", title: "Creator Studio", text: "A playbook for a creator workflow: Cards, tagged links and QR codes that measure what works.", href: "/creator-studio" },
      ],
    },
    {
      type: "prose",
      kicker: "Why one suite",
      heading: "Fewer tools. Clearer results.",
      body: [
        "Most people stitch together a link in bio app, a QR generator, a URL shortener and a store, each with its own login, bill and report. Every hand-off between them is a place where a visitor, a sale or a data point gets lost.",
        "In Kompi they're the same system. The QR code on your poster points at a short link, the short link opens your Card, and the sale happens on the Card. You see the whole journey in one place and change any part of it without reprinting or reposting.",
      ],
      bullets: ["One login and one bill", "One set of analytics across links and codes", "Update destinations without reprinting", "A store on the same page your visitors land on"],
    },
    {
      type: "steps",
      kicker: "Getting started",
      heading: "Set up Kompi in an afternoon.",
      steps: [
        { title: "Create your Card", text: "Add your photo, links and socials, choose a theme and publish your [link in bio page](/features/kompi-cards)." },
        { title: "Add your store", text: "Connect Stripe payouts and add a download, booking, paid link, tip jar or free guide." },
        { title: "Make your codes", text: "Design a branded [QR code](/qr-code-generator) for print and short links for each channel." },
        { title: "Watch what works", text: "Check visits by source, country, device and campaign, and double down on the channels that bring people in." },
      ],
    },
    {
      type: "related",
      heading: "Find your use case",
      links: [
        { title: "Creators", text: "Share your work and sell presets, packs and lessons.", href: "/customers/creators", art: "vinyl" },
        { title: "Small businesses", text: "Bookings, hours and offers behind one QR code.", href: "/customers/small-business", art: "shop" },
        { title: "Brands", text: "Track launches and creator campaigns channel by channel.", href: "/customers/brands", art: "chain" },
      ],
    },
    { type: "plans", heading: "Start free. Grow when you need to.", intro: "Every plan includes the whole suite. Limits apply per workspace." },
    {
      type: "faq",
      heading: "Kompi Suite FAQs",
      items: [
        ["What is Kompi?", "Kompi is a toolkit for sharing online and in person: link in bio Cards with a built-in store, branded QR codes, a URL shortener with analytics, a website chat widget and free tools, all in one workspace."],
        ["Do I have to use every product?", "No. Use only what you need. Every plan includes the whole suite, and the limits on Cards, QR codes and short links depend on your plan."],
        ["Is there a free plan?", "Yes. Free includes 1 Card, 5 saved QR codes and 20 short links, with no payment details needed."],
        ["Who makes Kompi?", "Kompi is built by WALL AND 5TH LTD, a product studio based in London."],
      ],
    },
  ],
  finale: { line1: "One account.", line2: "Every", word: "link." },
};
