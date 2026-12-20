import type { MarketingPageData } from "@/components/cine/page-types";

const APP = "https://app.kompi.app";

export const pricing: MarketingPageData = {
  path: "/pricing",
  title: "Kompi pricing · Free, Starter £9.99, Pro £19.99 and Business £39.99",
  description:
    "Compare Kompi plans for link in bio Cards, QR codes and short links. Start free with 1 Card, 5 saved QR codes and 20 short links. Paid plans from £9.99 a month with 0% store fees.",
  crumbs: [{ name: "Kompi", href: "/" }, { name: "Pricing", href: "/pricing" }],
  updated: "2026-12-20",
  hero: {
    kicker: "Pricing",
    title: ["Pick your pace.", "Make your", "mark."],
    intro: "Start free and upgrade when you need more Cards, QR codes and short links. Monthly billing, prices in GBP, cancel renewal whenever you like.",
    primary: { label: "Start free", href: `${APP}/signup` },
    secondary: { label: "Compare plans", href: "#plans" },
    art: "key",
    points: ["No card needed for Free", "0% store fee on paid plans", "Cancel renewal any time"],
  },
  sections: [
    { type: "plans", id: "plans", heading: "Four plans. One dashboard.", intro: "Every plan includes Kompi Cards, the store, branded QR codes, short links and analytics. Limits apply per workspace." },
    {
      type: "compare",
      kicker: "Plan details",
      heading: "What's in each plan.",
      columns: ["", "Free", "Starter", "Pro", "Business"],
      rows: [
        ["Monthly price", "£0", "£9.99", "£19.99", "£39.99"],
        ["Kompi Cards", "1", "3", "10", "50"],
        ["Saved QR codes", "5", "25", "100", "1,000"],
        ["Short links", "20", "250", "1,000", "10,000"],
        ["Kompi fee on store sales", "5%", "0%", "0%", "0%"],
        ["Remove the Kompi credit from Cards", "no", "yes", "yes", "yes"],
        ["Extra theme skins and verified badge", "no", "yes", "yes", "yes"],
        ["Editable dynamic QR destinations", "yes", "yes", "yes", "yes"],
        ["Card views and link analytics", "yes", "yes", "yes", "yes"],
        ["PNG, SVG and PDF QR downloads", "yes", "yes", "yes", "yes"],
      ],
      note: "Prices are in GBP, billed monthly. The total is shown before you confirm payment. Stripe's processing fees apply to store sales on every plan. QR destination links don't use your short-link allowance. Plans are for an individual account: team seats and custom domains aren't included.",
    },
    {
      type: "prose",
      kicker: "Choosing a plan",
      heading: "Which Kompi plan is right for you?",
      body: [
        "**Free** suits anyone starting out: one Card for your link in bio, five saved QR codes and twenty short links. You can sell from your Card straight away, with a 5% Kompi fee on sales.",
        "**Starter** is for creators and small businesses who sell or share regularly. Three Cards, 25 saved QR codes and 250 short links, with no Kompi fee on store sales, extra theme skins, a verified badge and no Kompi credit on your Cards.",
        "**Pro** gives growing brands and busy creators room to experiment: ten Cards, 100 saved QR codes and 1,000 short links for every launch, client or location you want to track separately.",
        "**Business** is for teams running many campaigns, locations or brands: fifty Cards, 1,000 saved QR codes and 10,000 short links per workspace.",
      ],
      aside: {
        title: "A quick rule of thumb",
        items: ["Selling more than about £200 a month? A paid plan's 0% fee usually pays for itself.", "Printing many different codes? Count your saved QR codes.", "Tracking every post separately? Count your short links."],
      },
    },
    {
      type: "faq",
      heading: "Pricing FAQs",
      items: [
        ["Is Kompi free?", "Yes. The Free plan includes 1 Card, 5 saved QR codes and 20 short links per workspace, with no payment details needed."],
        ["What happens when I reach a limit?", "Your existing items stay available. To create more, remove items you no longer need or move to a higher plan. Deleting a dynamic QR code disables its destination, so check printed copies first."],
        ["Can I cancel?", "Yes. Manage billing from your workspace to cancel renewal. Paid access continues until the end of the billing period, then the workspace returns to Free. Published items stay available."],
        ["What does Kompi charge on store sales?", "5% on the Free plan and 0% on Starter, Pro and Business. Stripe's processing fees apply separately on every plan."],
        ["Are QR code downloads included?", "Yes. Download high-resolution PNG, SVG and PDF files on every plan. Static codes can be downloaded without an account; signed-in downloads save the design to your library."],
        ["Do limits apply per account or per workspace?", "Per workspace. Each workspace has its own plan, Cards, QR codes, short links and billing."],
        ["Do plans include team seats or custom domains?", "No. Current plans are for an individual account, and custom domains aren't included."],
        ["Which currencies do you bill in?", "Plans are priced in GBP and billed monthly. The total is shown before you confirm payment."],
      ],
    },
    {
      type: "related",
      heading: "See what's included",
      links: [
        { title: "Kompi Cards", text: "Your link in bio page, with a store and message button.", href: "/features/kompi-cards", art: "pass" },
        { title: "QR code generator", text: "Branded codes with logos, frames and editable destinations.", href: "/qr-code-generator", art: "qr" },
        { title: "URL shortener", text: "Custom short links with click analytics.", href: "/features/url-shortener", art: "chain" },
      ],
    },
  ],
  finale: { line1: "Start free.", line2: "Grow when you're", word: "ready.", cta: "Create your free Card" },
};
