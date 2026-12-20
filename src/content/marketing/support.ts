import type { MarketingPageData } from "@/components/cine/page-types";

const MAIL = "mailto:hello@wallandfifth.com?subject=Kompi%20support";

export const support: MarketingPageData = {
  path: "/support",
  title: "Kompi help and support · Cards, QR codes, links and billing",
  description: "Get help with Kompi: missing QR downloads, Cards that aren't visible, subscriptions and billing, harmful link reports and privacy requests. Email the Kompi team.",
  crumbs: [{ name: "Kompi", href: "/" }, { name: "Support", href: "/support" }],
  updated: "2026-12-20",
  hero: {
    kicker: "Help and support",
    title: ["A little help.", "A better", "connection."],
    intro: "Find quick answers below, or email the Kompi team at WALL AND 5TH LTD. Include your account email, the Card, code or link involved, and what happened. Never send your password or payment card details.",
    primary: { label: "Email Kompi support", href: MAIL },
    secondary: { label: "Common questions", href: "#faq" },
    art: "mic",
    points: ["Real people reply", "Abuse reports welcome", "Privacy requests handled"],
  },
  sections: [
    {
      type: "features", kicker: "Quick links", heading: "Where to find things.", tone: "fog",
      items: [
        { icon: "card", title: "Your Cards", text: "Edit, publish or switch a Card back to private from the Cards page in your dashboard.", href: "https://app.kompi.app/dashboard/cards" },
        { icon: "qr", title: "Your QR codes", text: "Find saved designs, download PNG, SVG or PDF, and change dynamic destinations.", href: "https://app.kompi.app/kr-codes" },
        { icon: "bank", title: "Plans and billing", text: "Change plan, update payment details or cancel renewal through Stripe's portal.", href: "https://app.kompi.app/dashboard/settings/billing" },
        { icon: "shield", title: "Your data", text: "Export your account data from advanced settings, or email us to correct or delete it.", href: "https://app.kompi.app/dashboard/settings/advanced" },
      ],
    },
    {
      type: "faq", heading: "Support FAQs",
      items: [
        ["My QR download is missing.", "Sign in with the same account and open Your codes. Guest downloads are direct files and aren't stored in an account. Before printing, scan the exported file on another device."],
        ["My Card isn't visible.", "Open the Card editor, choose a public address and switch publishing on. Saving changes and publishing are separate controls."],
        ["How do I manage or cancel my subscription?", "Open [Plans & billing](https://app.kompi.app/dashboard/settings/billing) in your workspace. Manage billing opens Stripe's portal for payment details and invoices. Cancelling renewal keeps paid access until the end of the current period."],
        ["How do I report a harmful link?", "[Send an abuse report](mailto:hello@wallandfifth.com?subject=Kompi%20abuse%20report) with the Kompi URL and a short description. Avoid reopening a destination you believe is unsafe."],
        ["How do I export or delete my data?", "[Export your account data](https://app.kompi.app/dashboard/settings/advanced) from advanced settings, or email us to request a correction or deletion. We may need to verify ownership before acting."],
        ["A printed dynamic QR code stopped working.", "Check that its short link hasn't been paused or deleted in your dashboard. Paused links stop redirecting; switch the link back on to restore the code."],
        ["Payouts from my store haven't arrived.", "Open the payouts page in your dashboard to see whether Stripe needs more details. Stripe handles verification and bank transfers."],
        ["What should I include when I email support?", "Your account email, the Card, QR code or link involved, what you expected and what happened. Screenshots help. Never include passwords or card numbers."],
      ],
    },
    {
      type: "related", heading: "Helpful guides",
      links: [
        { title: "Pricing", text: "Plans, limits and store fees.", href: "/pricing", art: "key" },
        { title: "Dynamic QR codes", text: "How editable codes work.", href: "/qr-code/dynamic", art: "qr" },
        { title: "Kompi Cards", text: "Everything a Card can do.", href: "/features/kompi-cards", art: "pass" },
      ],
    },
  ],
  finale: { line1: "Still stuck?", line2: "We're", word: "here.", cta: "Create your free Card" },
};
