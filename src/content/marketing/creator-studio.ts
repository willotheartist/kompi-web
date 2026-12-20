import type { MarketingPageData } from "@/components/cine/page-types";

const APP = "https://app.kompi.app";

export const creatorStudio: MarketingPageData = {
  path: "/creator-studio",
  title: "Creator Studio · A creator workflow for links, UTMs and QR codes · Kompi",
  description:
    "Set up a creator workflow that measures what works: one link in bio Card, a tagged short link for every channel and QR codes for the real world. A step-by-step playbook with Kompi.",
  crumbs: [{ name: "Kompi", href: "/" }, { name: "Use cases", href: "/customers" }, { name: "Creator Studio", href: "/creator-studio" }],
  updated: "2026-12-20",
  hero: {
    kicker: "Creator Studio · Playbook",
    title: ["Publish.", "Learn.", "Improve."],
    intro:
      "A simple creator workflow for knowing what actually grows your audience: one home for your links, a tagged link for every channel, and QR codes that bring offline fans to the same place. Set it up once and reuse it for every launch.",
    primary: { label: "Start your studio free", href: `${APP}/signup` },
    secondary: { label: "Read the playbook", href: "#playbook" },
    film: "/customers-site/film/creators",
    points: ["Free to set up", "Works with any platform", "Reusable for every launch"],
  },
  sections: [
    {
      type: "prose",
      kicker: "The problem",
      heading: "Most creators post into the dark.",
      body: [
        "You post on Instagram, TikTok and YouTube, send a newsletter, play a gig and do a collab, and they all send people to the same bio link. When something takes off, you can't tell which post or partner caused it, so you can't do it again on purpose.",
        "The fix isn't another app. It's a small, repeatable setup: one destination you control, a separate trackable link for each channel, and a habit of checking the numbers every week. Kompi gives you all three in one place.",
      ],
    },
    {
      type: "steps",
      id: "playbook",
      kicker: "The playbook",
      heading: "Build your creator workflow in five steps.",
      intro: "Most creators finish this in an afternoon. After that, each new launch takes minutes.",
      steps: [
        { title: "One durable home", text: "Create a [Kompi Card](/features/kompi-cards) with your newest work at the top, your links and socials below, and a store if you sell. This is the page every channel points to." },
        { title: "A link per channel", text: "Make a [short link](/features/url-shortener) for each place you share: bio, Stories, YouTube description, newsletter, each collab. Give each a readable name." },
        { title: "Tag your campaigns", text: "Add UTM tags with the [UTM builder](/tools/utm-builder) so the same campaign names show up in Kompi and in your web analytics." },
        { title: "Bring offline fans in", text: "Make a branded [QR code](/qr-code-generator) for gigs, merch and print. Use a dynamic code so you can change where it points later." },
        { title: "Review every week", text: "Check visits by link, referrer, country and device. Keep what works, drop what doesn't, and point your best channel at your next launch." },
      ],
    },
    {
      type: "features",
      kicker: "Building blocks",
      heading: "The Kompi tools behind the workflow.",
      tone: "fog",
      items: [
        { art: "pass", title: "Kompi Card", text: "Your link in bio page with links, socials, save-contact, a message button and a store.", href: "/features/kompi-cards" },
        { art: "chain", title: "Short links", text: "Readable, editable links with visits by referrer, country, device and campaign.", href: "/features/url-shortener" },
        { art: "key", title: "UTM builder", text: "Free tool to tag links with source, medium and campaign names consistently.", href: "/tools/utm-builder" },
        { art: "qr", title: "QR codes", text: "Branded codes with your logo and colours. Dynamic codes can change destination after printing.", href: "/qr-code-generator" },
      ],
    },
    {
      type: "split",
      kicker: "Naming that scales",
      heading: "Name links so your reports read like a plan.",
      body: [
        "Consistent names are what make the numbers useful. Pick a pattern and stick to it: the campaign first, then the channel. A month later, your report tells a story you can act on.",
        "Use the same names in your UTM tags. Keep sources to the platform (instagram, youtube, newsletter) and mediums to the type of placement (bio, story, description, email, print).",
      ],
      bullets: ["kompi.app/r/lateset-ig-bio", "kompi.app/r/lateset-yt-desc", "kompi.app/r/lateset-news", "kompi.app/r/lateset-poster"],
      art: "stats",
      tone: "dark",
    },
    {
      type: "prose",
      kicker: "What to measure",
      heading: "The numbers worth checking each week.",
      body: [
        "**Visits per link** tell you which channel sends people to your Card. Compare links over the same period, not all-time totals, because older links have had longer to collect visits.",
        "**Referrers** show the sites and apps visits came from. If a link you only posted on Instagram shows visits from a messaging app, people are sharing it, which is worth knowing.",
        "**Countries and devices** help you plan. If most visits come from phones in one country, post when that audience is awake and keep your Card short and thumb-friendly.",
        "**Card views and messages** show what happens on the page itself. Lots of views but few messages or sales usually means the top of your Card needs a clearer offer.",
      ],
      bullets: ["Compare the last 7 or 30 days, not all time", "Look for the channel with the most visits per post", "Check referrers for unexpected sharing", "Watch views against messages and sales on your Card"],
    },
    {
      type: "prose",
      kicker: "Launch week",
      heading: "Using the workflow for a launch.",
      body: [
        "A week before launch, put the new release or product at the top of your Card and add a free download or early-access list to capture emails. Make one short link per channel you'll post on, and a dynamic QR code for anything printed.",
        "On launch day, post with each channel's own link. Over the next seven days, check which links brought the most visits. The channel that wins this launch is where you start next time.",
        "After the launch, point the print QR codes at your next project instead of letting them go stale, and switch off any links you're not promoting. Your setup is ready for the next one.",
      ],
      aside: {
        title: "Launch checklist",
        items: ["New work at the top of your Card", "Email capture with a free download", "One short link per channel", "Dynamic QR code for print and merch", "Seven-day review of visits per link"],
      },
    },
    {
      type: "compare",
      kicker: "Compare",
      heading: "A creator workflow versus a patchwork stack.",
      columns: ["", "Kompi workflow", "Patchwork of tools"],
      rows: [
        ["Link in bio, store and QR codes", "One account", "Three or more apps"],
        ["Change where a link points", "Any time", "Often means a new link"],
        ["Visits by channel", "One report", "Spread across tools"],
        ["Email capture", "Free download on your Card", "Separate form tool"],
        ["Cost to start", "Free", "Several subscriptions"],
      ],
    },
    {
      type: "faq",
      heading: "Creator Studio FAQs",
      items: [
        ["What is Creator Studio?", "Creator Studio is Kompi's playbook for creators: a link in bio Card, a short link for each channel, UTM tags and QR codes, reviewed weekly. It uses Kompi tools you can start for free."],
        ["Do I need a website?", "No. Your Kompi Card works as your home on the web. If you already have a website, link to it from your Card."],
        ["Which platforms does it work with?", "Any platform where you can post a link, from Instagram and TikTok to YouTube, newsletters and podcasts. QR codes cover print, merch and live events."],
        ["Can I sell from my Card?", "Yes. Sell downloads, take paid bookings, charge for private links, accept tips or give away a free download for an email. Kompi charges 5% on the Free plan and 0% on paid plans, plus Stripe's fees."],
        ["How many short links do I need?", "One per channel you want to compare. The Free plan includes 20 short links; paid plans include 250, 1,000 or 10,000 per workspace."],
        ["Is it free?", "Yes. You can set up the whole workflow on the Free plan and upgrade when you need more Cards, QR codes or short links."],
      ],
    },
    {
      type: "related",
      heading: "Keep exploring",
      links: [
        { title: "Kompi for creators", text: "Sample creator Cards to try.", href: "/customers/creators", art: "vinyl" },
        { title: "The UTM guide", text: "How to name campaigns consistently.", href: "/blog/utm", art: "stats" },
        { title: "Free creator tools", text: "Caption, bio and hashtag generators and more.", href: "/tools", art: "key" },
      ],
    },
  ],
  finale: { line1: "Publish.", line2: "Learn.", word: "Improve." },
};
