import type { MarketingPageData } from "@/components/cine/page-types";

const APP = "https://app.kompi.app";

export const kompiCards: MarketingPageData = {
  path: "/features/kompi-cards",
  title: "Kompi Cards · Link in bio page with a shop, contact button and QR code",
  description:
    "Make a link in bio page that sells. Kompi Cards bring your links, social profiles, contact details and store together on one page, with a QR code, a message button and view tracking. Free to start.",
  crumbs: [{ name: "Kompi", href: "/" }, { name: "Products", href: "/kompi-suite" }, { name: "Kompi Cards", href: "/features/kompi-cards" }],
  product: { name: "Kompi Cards", category: "BusinessApplication" },
  updated: "2026-12-20",
  hero: {
    kicker: "Kompi Cards · Link in bio",
    title: ["Your links.", "One", "Card."],
    intro:
      "A Kompi Card is a link in bio page and a digital business card in one. Put your links, socials and contact details on a page that looks like you, then sell downloads, take bookings and collect emails from the same link.",
    primary: { label: "Create your free Card", href: `${APP}/signup?callbackUrl=%2Fk-cards` },
    secondary: { label: "See example Cards", href: "/customers" },
    film: "/cinematic/film",
    points: ["Free plan, no card needed", "Up to 100 links per Card", "Shop, bookings and tips built in"],
  },
  sections: [
    {
      type: "prose",
      kicker: "What it is",
      heading: "A link in bio page that does more than list links.",
      body: [
        "Most profiles give you one link. A Kompi Card turns it into a small home page: your photo and introduction at the top, then every link that matters, your social profiles, a way to get in touch and, if you want, a store. Visitors get everything in one tap, and you change it whenever your plans change.",
        "Every Card has its own address on kompi.app, so you can put it in your Instagram, TikTok or YouTube bio, an email signature or a printed QR code. Because it is a web page, it opens on any phone without an app.",
        "Cards start as private drafts. Choose a look, add your content, pick your address and publish when you're happy. You can switch a Card back to private at any time.",
      ],
      bullets: [
        "Up to 100 links, each one switchable on or off without deleting it",
        "Social icons for the profiles you use, linked straight to your accounts",
        "A **Save contact** button that downloads your details as a contact card (vCard)",
        "A **message button** so visitors can reach you without seeing your email address",
        "Your [store products](/#shop): downloads, bookings, paid links, tips and free lead magnets",
      ],
    },
    {
      type: "features",
      kicker: "Inside a Card",
      heading: "Everything people look for, in one link.",
      intro: "Build your Card from the pieces you need. Leave out the rest.",
      tone: "fog",
      items: [
        { art: "pass", title: "Profile and introduction", text: "A photo, your name and a short line about what you do. Choose a classic or hero layout and the size of your title and photo." },
        { art: "chain", title: "Links and socials", text: "Add up to 100 links and the social profiles you use. Reorder them, rename them and switch any link off for later." },
        { art: "shop", title: "A store on your Card", text: "Sell digital downloads, take paid bookings, put a private link behind a payment, accept tips or give away a guide for an email address." },
        { art: "mic", title: "Messages and contact", text: "Let people send you a message from your Card and save your contact details to their phone in one tap." },
      ],
    },
    {
      type: "split",
      kicker: "Make it yours",
      heading: "Dozens of themes. No design skills needed.",
      body: [
        "Pick from a library of themes, then fine-tune the background, accent colour, fonts and button style. Add stickers for a bit of personality. Every Card is built for phones first, so it loads quickly and reads well on a small screen.",
        "Paid plans unlock extra theme skins, remove the Kompi credit from your Card and add a verified badge next to your name.",
      ],
      art: "scene",
      tone: "white",
      cta: { label: "Start with a theme", href: `${APP}/signup?callbackUrl=%2Fk-cards` },
    },
    {
      type: "steps",
      kicker: "How it works",
      heading: "Create a link in bio page in four steps.",
      intro: "Most people publish their first Card in under ten minutes.",
      steps: [
        { title: "Sign up free", text: "Create a Kompi account. No payment details are needed for the Free plan." },
        { title: "Design your Card", text: "Add a photo and introduction, pick a theme, then add your links, social profiles and contact options." },
        { title: "Add products", text: "Optional: connect Stripe payouts and add downloads, bookings, paid links, tips or a free lead magnet." },
        { title: "Publish and share", text: "Choose your address, publish, and put the link in your bio. Make a [QR code](/qr-code-generator) for print." },
      ],
    },
    {
      type: "split",
      kicker: "Sell from your bio",
      heading: "Turn profile visits into sales and sign-ups.",
      body: [
        "Your Card can show products from your Kompi store right under your links. Visitors buy or book without leaving the page, and you get paid through Stripe.",
        "Kompi charges a 5% platform fee on store sales on the Free plan and 0% on paid plans. Stripe's processing fees apply separately.",
      ],
      bullets: [
        "**Digital downloads:** guides, presets, templates or music, delivered straight away",
        "**Bookings:** paid calls and sessions at the times you choose",
        "**Paid links:** charge once for access to a private page, video or community",
        "**Tips:** pay-what-you-want support from fans",
        "**Lead magnets:** a free file or link in exchange for an email address",
      ],
      art: "shop",
      reverse: true,
      tone: "lime",
    },
    {
      type: "compare",
      kicker: "Compare",
      heading: "Kompi Cards and a basic link in bio page.",
      intro: "A simple list of links gets people to your content. A Kompi Card is built to start conversations and make sales too.",
      columns: ["", "Kompi Card", "Basic link list"],
      rows: [
        ["Links and social icons", "yes", "yes"],
        ["Themes and custom colours", "yes", "Often limited"],
        ["Store: downloads, bookings, paid links, tips", "Built in", "Usually a paid add-on"],
        ["Email capture with a free download", "yes", "Varies"],
        ["Message button and save-contact", "yes", "Rare"],
        ["Branded QR codes and short links", "Same dashboard", "Separate tools"],
        ["Price to start", "Free", "Free"],
      ],
      note: "Kompi charges 5% on store sales on Free and 0% on paid plans, plus Stripe's fees. Other services' features and pricing vary, so check their current plans.",
    },
    {
      type: "prose",
      kicker: "Who uses Cards",
      heading: "One Card, a hundred uses.",
      body: [
        "[Creators](/customers/creators) use a Card to share their latest work and sell presets, sample packs or lessons. [Small businesses](/customers/small-business) put their hours, booking links and offers behind one QR code on the counter.",
        "[Brands](/customers/brands) give each launch its own page and track it with short links. [Communities](/customers/communities) keep the next meetup and the group chat in one place, and [events](/customers/events) update the programme on the day without reprinting a thing.",
      ],
      aside: {
        title: "Tips for a Card people tap",
        items: [
          "Lead with your newest or most important link.",
          "Keep link titles short and specific: “Book a lesson”, not “Click here”.",
          "Use a clear, well-lit profile photo.",
          "Switch off links you're not promoting right now rather than deleting them.",
          "Print a QR code to bring offline visitors to the same page.",
        ],
      },
    },
    {
      type: "split",
      kicker: "Know what works",
      heading: "See who visits and where they came from.",
      body: [
        "Each Card counts its views and messages. Share your Card through [Kompi short links](/features/url-shortener) or [dynamic QR codes](/qr-code/dynamic) and your analytics show visits by referrer, country, device and campaign over 7, 30 or 90 days.",
        "Give every post, poster or partner its own link and you'll know which one is worth repeating.",
      ],
      art: "stats",
      tone: "dark",
    },
    {
      type: "plans",
      heading: "Start free. Upgrade when you grow.",
      intro: "Limits apply per workspace. Prices are in GBP and billed monthly; cancel renewal whenever you need.",
    },
    {
      type: "faq",
      heading: "Kompi Cards FAQs",
      items: [
        ["What is a Kompi Card?", "A Kompi Card is a mobile-friendly page with your links, social profiles, contact details and optional store. It works as a link in bio page and as a digital business card, and it has its own kompi.app address."],
        ["Is Kompi Cards free?", "Yes. The Free plan includes one Card, five saved QR codes and twenty short links, with no payment details needed. Starter includes 3 Cards, Pro 10 and Business 50, per workspace."],
        ["Can I sell on my Card?", "Yes. Add products from your Kompi store: digital downloads, paid bookings, paid links, tips and free lead magnets. Payments go through Stripe. Kompi charges 5% on the Free plan and 0% on paid plans, plus Stripe's processing fees."],
        ["Can I use a Kompi Card as a digital business card?", "Yes. Add your email, phone and company, and visitors can save your details to their phone with one tap. Make a QR code for your Card to print on business cards, badges or signs. Kompi doesn't sell physical cards or NFC hardware."],
        ["Can I keep a Card private?", "Yes. Cards start as drafts. Publish when you're ready and switch a Card back to private whenever you need to."],
        ["Can I have more than one Card?", "Yes. Each plan includes a number of Cards per workspace, and each Card has its own design and address. You can also create separate workspaces for different projects or brands."],
        ["Does Kompi show analytics for my Card?", "Each Card shows its views and messages. Visits through Kompi short links and dynamic QR codes are broken down by referrer, country, device and campaign tag over 7, 30 or 90 days."],
        ["Is Kompi a Linktree alternative?", "Kompi covers the same link in bio job and adds a built-in store, email capture, a message button, branded QR codes and short links in one dashboard. Compare features and pricing to decide what fits you."],
      ],
    },
    {
      type: "related",
      heading: "Keep exploring",
      links: [
        { title: "QR code generator", text: "Design a branded QR code for your Card, with your logo and colours.", href: "/qr-code-generator", art: "qr" },
        { title: "URL shortener", text: "Short, readable links you can edit and track.", href: "/features/url-shortener", art: "chain" },
        { title: "Link in bio best practices", text: "How to structure a bio page people actually tap.", href: "/blog/link-in-bio-best-practices", art: "pass" },
      ],
    },
  ],
  finale: { line1: "Your links.", line2: "One", word: "Card.", cta: "Create your free Card" },
};
