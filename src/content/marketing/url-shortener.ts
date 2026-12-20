import type { MarketingPageData } from "@/components/cine/page-types";

const APP = "https://app.kompi.app";

export const urlShortener: MarketingPageData = {
  path: "/features/url-shortener",
  title: "URL shortener with custom links and click analytics · Kompi",
  description:
    "Shorten long URLs into readable custom links you can edit after sharing. Track clicks by referrer, country, device and campaign, and turn any short link into a QR code. Free to start.",
  crumbs: [{ name: "Kompi", href: "/" }, { name: "Products", href: "/kompi-suite" }, { name: "URL shortener", href: "/features/url-shortener" }],
  product: { name: "Kompi URL shortener", category: "BusinessApplication" },
  updated: "2026-12-20",
  hero: {
    kicker: "Kompi short links",
    title: ["Short links.", "Clear", "clicks."],
    intro:
      "Turn long, messy URLs into short links people trust. Choose your own wording, change the destination after you've shared it, and see which post, poster or partner sent every visit.",
    primary: { label: "Shorten a link free", href: `${APP}/signup?callbackUrl=%2Flinks%2Fnew` },
    secondary: { label: "Build a tagged link", href: "/tools/utm-builder" },
    film: "/customers-site/film/brands",
    points: ["Custom back-halves", "Editable destinations", "Visits by source, country and device"],
  },
  sections: [
    {
      type: "prose",
      kicker: "What it does",
      heading: "A URL shortener built for people who share a lot.",
      body: [
        "A short link replaces a long web address with a compact one that's easy to type, read aloud and fit into a bio or caption. Kompi short links go one step further: each one has its own analytics, and you can point it somewhere new without changing the link you've already posted.",
        "That matters when a link lives somewhere you can't edit, like a printed flyer, a podcast description or a post that's already gone out. Update the destination in your dashboard and every old copy of the link follows.",
        "Every destination is checked against Google's Web Risk list before it's saved, so Kompi links can't quietly forward people to known phishing or malware sites.",
      ],
      bullets: [
        "Pick a readable code of 3 to 48 letters, numbers, hyphens or underscores",
        "Give links a title so they're easy to find later",
        "Change where a link points at any time",
        "Pause a link without deleting it",
        "Make a [QR code](/qr-code-generator) from any short link in one step",
      ],
    },
    {
      type: "features",
      kicker: "Why use Kompi links",
      heading: "Shorter, smarter, easier to trust.",
      tone: "fog",
      items: [
        { art: "chain", title: "Readable custom links", text: "Swap random characters for words people remember, like a launch name or a campaign. Readable links get more trust than strings of letters." },
        { art: "key", title: "Edit after you share", text: "Typo in the destination? Event moved? Change where the link goes and every copy keeps working." },
        { art: "stats", title: "Click analytics", text: "See visits over 7, 30 or 90 days, with the referrers, countries, devices and campaign tags behind them." },
        { art: "qr", title: "QR codes from any link", text: "Turn a short link into a branded QR code for print. Scans count as visits in the same report." },
      ],
    },
    {
      type: "steps",
      kicker: "How to shorten a URL",
      heading: "Create a short link in under a minute.",
      steps: [
        { title: "Paste your long URL", text: "Sign in to Kompi and open **Links**. Paste the full address you want to share." },
        { title: "Choose your code", text: "Keep the suggested code or type your own. Add a title so you recognise it later." },
        { title: "Tag it (optional)", text: "Add UTM tags with the [UTM builder](/tools/utm-builder) so the visit also shows up correctly in Google Analytics." },
        { title: "Share and track", text: "Copy the short link or download a QR code. Come back to see visits by source, country, device and campaign." },
      ],
    },
    {
      type: "split",
      kicker: "One link per channel",
      heading: "Know which post actually worked.",
      body: [
        "If every channel shares the same link, every visit looks the same. Give each placement its own short link, such as one for your Instagram bio, one for the newsletter and one for the poster, and they can all point at the same page.",
        "Your report then shows each link's visits side by side. Repeat what works and stop paying for what doesn't.",
      ],
      bullets: ["Instagram bio → kompi.app/r/spring-ig", "Newsletter → kompi.app/r/spring-news", "Shop window poster → kompi.app/r/spring-print"],
      art: "stats",
      tone: "dark",
    },
    {
      type: "compare",
      kicker: "Compare",
      heading: "Kompi short links and a basic shortener.",
      columns: ["", "Kompi", "Basic free shortener"],
      rows: [
        ["Custom wording", "yes", "Sometimes"],
        ["Change the destination later", "yes", "Rarely"],
        ["Visits by referrer, country, device and campaign", "yes", "Totals only"],
        ["Branded QR code from the same link", "yes", "no"],
        ["Unsafe destination screening", "Google Web Risk", "Varies"],
        ["Link in bio page and store in the same account", "yes", "no"],
      ],
      note: "Features of other services vary; check their current plans.",
    },
    {
      type: "prose",
      kicker: "Good practice",
      heading: "How to write a short link people click.",
      body: [
        "Keep the code meaningful and short: a word or two that tells people where they're going. Avoid characters that look alike when printed, such as a capital I and a lowercase l.",
        "Use one link per placement, not one link for everything. Add a campaign tag when you're comparing paid and organic posts, and give each link a title in your dashboard so your report reads like a plan rather than a list of codes.",
        "Before printing, test the link on your phone and keep it switched on for as long as the print is out in the world. If plans change, update the destination instead of deleting the link.",
      ],
      aside: {
        title: "Short link checklist",
        items: ["Readable code, no lookalike characters", "Destination tested on mobile", "Campaign tags added where you'll compare channels", "Title set in your dashboard", "QR code scanned from the printed proof"],
      },
    },
    {
      type: "plans",
      heading: "Plans for every amount of sharing.",
      intro: "Free includes 20 short links. Starter 250, Pro 1,000 and Business 10,000 per workspace. QR destination links don't count towards your short-link allowance.",
    },
    {
      type: "faq",
      heading: "URL shortener FAQs",
      items: [
        ["Is the Kompi URL shortener free?", "Yes. The Free plan includes 20 short links per workspace, plus one Card and five saved QR codes. Paid plans raise the limits to 250, 1,000 or 10,000 short links."],
        ["Can I customise my short link?", "Yes. Choose your own code of 3 to 48 characters using letters, numbers, hyphens and underscores, as long as it isn't already taken."],
        ["Can I change where a short link goes after sharing it?", "Yes. Edit the destination in your dashboard at any time. Everyone who uses the link afterwards is sent to the new address."],
        ["What analytics do I get?", "Visits over 7, 30 or 90 days, broken down by referrer, country, device and campaign tag, plus your top links and the times people visit."],
        ["Can I use my own domain?", "Not at the moment. Kompi short links use Kompi's domain. Custom domains aren't included in current plans."],
        ["What happens if I delete a short link?", "The link stops working, including any QR codes printed from it. If you might need it again, pause it instead."],
        ["Are Kompi links safe?", "Destinations are checked against Google Web Risk, and links that point to known phishing, malware or unwanted software are blocked. You can [report a harmful link](/support) to the team."],
        ["Do UTM tags work with Kompi short links?", "Yes. Add UTM tags to the destination with the [UTM builder](/tools/utm-builder). Kompi reports the campaign, and your web analytics sees the same tags."],
      ],
    },
    {
      type: "related",
      heading: "Keep exploring",
      links: [
        { title: "UTM builder", text: "Tag links so every campaign shows up correctly in your analytics.", href: "/tools/utm-builder", art: "key" },
        { title: "Dynamic QR codes", text: "Print once, update the destination whenever you need to.", href: "/qr-code/dynamic", art: "qr" },
        { title: "The UTM guide", text: "How to name sources, mediums and campaigns consistently.", href: "/blog/utm", art: "stats" },
      ],
    },
  ],
  finale: { line1: "Shorter links.", line2: "Clearer", word: "clicks.", cta: "Shorten a link free" },
};
