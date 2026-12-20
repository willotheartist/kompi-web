import type { MarketingPageData } from "@/components/cine/page-types";

const APP = "https://app.kompi.app";

export const creatorTools: MarketingPageData = {
  path: "/creator-tools",
  title: "Free creator tools · Caption, bio, hashtag and title generators · Kompi",
  description:
    "Free tools for creators: Instagram and TikTok caption and bio generators, a hashtag generator, YouTube title ideas and a username generator, plus a link in bio Card to bring it together.",
  crumbs: [{ name: "Kompi", href: "/" }, { name: "Free tools", href: "/tools" }, { name: "Creator tools", href: "/creator-tools" }],
  updated: "2026-12-20",
  hero: {
    kicker: "Free creator tools",
    title: ["Post faster.", "Grow", "smarter."],
    intro:
      "Write captions, bios, titles and hashtags in seconds, pick a handle that's free everywhere, and send every follower to one link in bio that sells. All free, all in your browser.",
    primary: { label: "Browse creator tools", href: "#directory" },
    secondary: { label: "Make your link in bio", href: "/features/kompi-cards" },
    film: "/customers-site/film/creators",
    points: ["Free, no sign-up", "Instagram, TikTok and YouTube", "Runs in your browser"],
  },
  sections: [
    {
      type: "prose", kicker: "The toolkit", heading: "The writing jobs every creator repeats.",
      body: [
        "Posting consistently means writing the same kinds of thing over and over: a hook for the caption, a handful of hashtags, a title that gets the click, a bio that explains you in one line. None of it is hard, but together it eats hours every week.",
        "Kompi's creator tools give you a strong first draft for each of those jobs in seconds. Pick a tone or vibe, copy what fits, and edit it so it sounds like you. They're pattern-based rather than AI, and everything happens in your browser, so your ideas stay yours.",
        "When the post is out, the next job is getting people somewhere useful. A [Kompi Card](/features/kompi-cards) is a free link in bio page with your links, socials and a store for downloads, bookings and tips, and [short links](/features/url-shortener) show which posts send the most visitors.",
      ],
      bullets: ["Caption generators for Instagram and TikTok", "Bio generators for Instagram and TikTok", "A hashtag generator for Instagram, TikTok and YouTube", "YouTube title ideas", "A username and handle generator"],
    },
    {
      type: "prose", kicker: "Instagram", heading: "Writing for Instagram.",
      body: [
        "Instagram shows about the first 125 characters of a caption before “more”, so put the hook there: the payoff, a bold claim or a question. Use line breaks to make longer captions easy to read, and end with one clear call to action, like saving the post or tapping the link in your bio.",
        "Hashtags still help people find posts on a topic. A focused set of 3 to 10 relevant tags tends to beat a wall of 30 loosely related ones. Mix broad tags with niche ones your community actually follows.",
        "Your bio has about 150 characters and one main link. Say what you make and who it's for, then point to your [Kompi Card](/features/kompi-cards) so that single link can hold everything else.",
      ],
    },
    {
      type: "prose", kicker: "TikTok", heading: "Writing for TikTok.",
      body: [
        "On TikTok the video does the heavy lifting, but the caption gives context and adds keywords that help your video show up in TikTok search. Short captions suit entertainment; tutorials and storytime can say more. A question at the end invites comments.",
        "Bios are limited to 80 characters, so lead with your niche and a reason to follow. Use three to five specific hashtags rather than generic ones, and keep the same handle you use elsewhere if you can.",
      ],
    },
    {
      type: "prose", kicker: "YouTube", heading: "Writing for YouTube.",
      body: [
        "Titles can run to 100 characters, but only about 60–70 show in most results. Put the topic people search for and the outcome they want near the start, and let the thumbnail show the moment or emotion rather than repeating the title.",
        "Descriptions matter for search and for viewers who want more: summarise the video in the first two lines, add chapters for longer videos, and include the links you mention. A short link per video tells you which ones send people to your Card.",
      ],
    },
    {
      type: "prose", kicker: "Build a system", heading: "From tools to a content system.",
      body: [
        "The tools save time on each post, but the real gains come from repeating what works. Keep a simple log of each post's hook, format and link, and check visits weekly. After a month, patterns appear: the hooks that get saves, the formats that send people to your Card, the days that perform.",
        "Batch the writing. Draft a week of captions and titles in one sitting, generate hashtag sets per topic, and save them for reuse. Then spend the time you've saved on the part only you can do: making the work.",
        "Collaborations fit the same system. Give each collaborator their own short link to your Card or offer, so you can see which partnerships actually send people your way. Share those numbers with them afterwards; good data makes the next collaboration easier to agree. Over a few months, your log becomes the most useful planning document you have: a record of what your audience responds to, in your niche, on your platforms, rather than generic advice written for someone else.",
      ],
      bullets: ["Log hook, format and link for every post", "Review visits per link weekly", "Batch-write captions and titles", "Keep hashtag sets per topic", "Update your Card with each launch"],
    },
    {
      type: "steps", kicker: "A weekly routine", heading: "Use the tools in your posting routine.",
      steps: [
        { title: "Plan the post", text: "Decide the one thing you want viewers to do: watch, save, buy or follow." },
        { title: "Write the words", text: "Generate a title or caption with a hook, then hashtags that fit the topic." },
        { title: "Link it up", text: "Point your bio at your Kompi Card and give the post its own short link." },
        { title: "Review on Sunday", text: "Check which links got visits and plan more of what worked." },
      ],
    },
    {
      type: "prose", kicker: "Ideas", heading: "Never stuck for what to post.",
      body: [
        "Most creators don't run out of skill, they run out of ideas. A simple way to keep going is to rotate a few formats: a behind-the-scenes look at how you work, a quick tip from your niche, a before-and-after, an answer to a question someone asked, and a post that shows what you sell.",
        "Write down every question people ask in comments and messages; each one is a post. Turn longer videos into shorter clips, carousel posts into threads, and live sessions into highlights. One idea, reworked for each platform, can carry a week.",
        "When you're short on time, the caption and title generators give you a starting angle. Pick one, change a few words so it sounds like you, and post.",
      ],
      bullets: ["Behind the scenes", "One quick tip", "Before and after", "Answer a real question", "Show what you sell"],
    },
    {
      type: "prose", kicker: "Earning", heading: "Turning an audience into income.",
      body: [
        "Followers are attention; income comes from giving that attention somewhere to go. The simplest offers for creators are digital: presets, templates, sample packs, guides and recorded lessons. They're made once and sold many times.",
        "Services work too: one-to-one sessions, portfolio reviews and lessons, booked and paid for in advance. And for fans who just want to support you, a tip jar makes it easy.",
        "With a Kompi Card, all of these sit under your links, with payments through Stripe. A free download in exchange for an email address builds a list you own, so your next launch doesn't depend on any one platform's algorithm.",
      ],
    },
    {
      type: "split", kicker: "After the post", heading: "One link in bio that sells.",
      body: [
        "Every tool here ends in the same place: your link in bio. A Kompi Card puts your newest work, your socials and a store on one page, so a viewer who likes your post can buy a preset, book a session or tip you without hunting.",
        "Kompi charges 5% on store sales on the Free plan and 0% on paid plans, plus Stripe's fees.",
      ],
      bullets: ["Links and socials", "Downloads, bookings, paid links and tips", "Free downloads to grow your email list"],
      art: "pass", tone: "lime", cta: { label: "Create your free Card", href: `${APP}/signup` },
    },
    {
      type: "faq", heading: "Creator tools FAQs",
      items: [
        ["Are the creator tools free?", "Yes. Every creator tool is free to use without signing up."],
        ["Do the generators use AI?", "No. They combine proven patterns with the words and tone you choose, in your browser. Edit the results so they sound like you."],
        ["Which platforms are they for?", "Instagram, TikTok and YouTube, though the captions, bios and titles work on most platforms."],
        ["Do you store what I type?", "No. The creator tools run in your browser and Kompi doesn't store your inputs or results."],
        ["How do I turn followers into customers?", "Put a Kompi Card in your bio with a store for downloads, bookings, paid links or tips, and a free download to collect emails."],
        ["Can I use the tools on my phone?", "Yes. The tools work in mobile browsers, so you can write a caption or bio right before you post."],
        ["Can I save my favourite tools?", "Yes. Create a free Kompi account and pin the tools you use most to your dashboard."],
        ["What should I sell as a creator?", "Start with something you already make or explain often: presets, templates, a guide or a one-to-one session. Kompi Cards support downloads, bookings, paid links and tips."],
        ["Do I need a big following to sell?", "No. A small, engaged audience that trusts you often buys more readily than a large, passive one. Start with one simple offer."],
      ],
    },
    {
      type: "related", heading: "Keep exploring",
      links: [
        { title: "Kompi for creators", text: "Sample creator Cards to try.", href: "/customers/creators", art: "vinyl" },
        { title: "Creator Studio", text: "A workflow for measuring what works.", href: "/creator-studio", art: "camera" },
        { title: "All free tools", text: "23 tools for everyday jobs.", href: "/tools", art: "key" },
      ],
    },
  ],
  finale: { line1: "Post faster.", line2: "Grow", word: "smarter." },
};

export const landingPageCreator: MarketingPageData = {
  path: "/landing-page-creator",
  title: "Landing page creator · Build a one-page site in minutes · Kompi",
  description:
    "Create a mobile-first landing page in minutes with Kompi Cards: links, contact details, a message button and a store for downloads and bookings. No code, free to start.",
  crumbs: [{ name: "Kompi", href: "/" }, { name: "Products", href: "/kompi-suite" }, { name: "Landing page creator", href: "/landing-page-creator" }],
  product: { name: "Kompi landing page creator", category: "BusinessApplication" },
  updated: "2026-12-20",
  hero: {
    kicker: "Landing page creator",
    title: ["One page.", "Live in", "minutes."],
    intro:
      "Not every launch needs a website. Make a fast, mobile-first landing page with Kompi Cards: your offer, your links, a way to get in touch and a store, published at your own kompi.app address.",
    primary: { label: "Build your page free", href: `${APP}/signup?callbackUrl=%2Fk-cards` },
    secondary: { label: "See Kompi Cards", href: "/features/kompi-cards" },
    film: "/customers-site/film/brands",
    points: ["No code", "Mobile-first", "Store and email capture built in"],
  },
  sections: [
    {
      type: "prose", kicker: "Why a one-page site", heading: "A landing page for every launch.",
      body: [
        "A landing page has one job: turn a visitor into an action, whether that's a booking, a sale, a sign-up or a message. Full websites are slow to build and full of distractions. A single focused page is faster to make, faster to load and easier to act on.",
        "Kompi Cards were built for exactly this. Add a headline and photo, the links that matter, a message button and products from your Kompi store. Pick a theme, publish at your own kompi.app address, and share it in bios, ads, emails and QR codes.",
        "When the launch ends, change the Card for the next one. Your address, QR codes and short links keep working.",
      ],
      bullets: ["A headline, photo and introduction", "Up to 100 links and your social profiles", "A message button and save-contact", "Downloads, bookings, paid links, tips and free lead magnets", "Themes, colours and stickers"],
    },
    {
      type: "features", kicker: "Use cases", heading: "What people launch with Kompi.", tone: "fog",
      items: [
        { art: "shop", title: "Product drops", text: "A launch page with a free download to build your list before day one." },
        { art: "vinyl", title: "Events", text: "Tickets, line-up and venue details on one page." },
        { art: "mic", title: "Services", text: "What you offer, paid bookings and an enquiry button." },
        { art: "camera", title: "Campaigns", text: "A page per campaign, tracked with short links and QR codes." },
      ],
    },
    {
      type: "prose", kicker: "Anatomy", heading: "What a landing page that converts looks like.",
      body: [
        "Strong landing pages follow the same shape. At the top, a headline that says what the visitor gets, in their words, with a photo that shows the product, the person or the result. Directly under it, the main action: book, buy, download or get in touch.",
        "Below that, the reasons to believe: what's included, who it's for and anything that reduces risk, like a refund policy or a free sample. Then secondary links for people who aren't ready yet, such as your socials or a free download that adds them to your list.",
        "On a Kompi Card, that maps neatly to the layout: your title and introduction at the top, your main product or booking first, supporting links underneath and the message button for questions.",
      ],
      bullets: ["One clear headline about the visitor's outcome", "The main action first", "Proof and details below", "A softer option for people not ready to buy", "A way to ask a question"],
    },
    {
      type: "prose", kicker: "Copy", heading: "Writing your headline and offer.",
      body: [
        "Write the headline last. First list what the visitor wants, what stops them and what you're offering. The headline is usually the shortest way to connect the first and the third: “Learn to throw a pot in one evening” beats “Pottery classes”.",
        "Keep button labels specific. “Book a place”, “Get the guide” and “Send a message” tell people exactly what happens next, and they convert better than “Click here” or “Learn more”. If there's a price, show it.",
      ],
    },
    {
      type: "prose", kicker: "Traffic", heading: "Getting people to your page.",
      body: [
        "A landing page only works if people reach it. Put the link in your social bios and posts, your email signature and newsletter, and any ads you run. For anything printed, like posters, packaging or business cards, use a [dynamic QR code](/qr-code/dynamic) so you can change the page behind it later.",
        "Give each channel its own [short link](/features/url-shortener), and add UTM tags if you also use Google Analytics. Then you can see which channel sends the most visitors, rather than guessing.",
      ],
    },
    {
      type: "prose", kicker: "Improve", heading: "Measure, then improve one thing at a time.",
      body: [
        "Your Card counts its views and messages, and your short links and dynamic QR codes count visits by referrer, country and device. If views are high but few people book or buy, the top of the page needs work: a clearer headline, a stronger first product or a simpler offer.",
        "Change one thing at a time and give it a week, so you know what made the difference. Small improvements to the headline and the first button usually matter more than redesigning everything.",
        "Keep a short note of every change and the result, such as “new headline, week of 3 March: bookings up” or “moved free guide above links: more sign-ups”. Over time those notes show you what your visitors respond to, and they make the next launch page faster to write. When something works, reuse it: the same headline pattern, the same first product, the same button wording. Most successful landing pages aren't clever; they're clear, tested and improved a little at a time.",
      ],
    },
    {
      type: "prose", kicker: "Avoid these", heading: "Common landing page mistakes.",
      body: [
        "The most common mistake is trying to do too much. A page with ten equally important links gives visitors ten decisions and usually none of them get made. Choose one main action and make everything else secondary.",
        "Other mistakes are easy to fix once you look for them: a headline about you rather than the visitor, a photo that doesn't show what's on offer, a price hidden behind a click, or a button that says “Learn more” when it should say “Book a place”.",
        "Finally, many pages are built on a laptop and never checked on a phone, where most visitors will see them. Open your Card on your own phone before you share it, tap every button, and ask a friend to try it too.",
      ],
      bullets: ["Too many equally important links", "A headline about you, not them", "Hidden prices", "Vague buttons", "Never tested on a phone"],
    },
    {
      type: "prose", kicker: "Landing page or link in bio?", heading: "One tool, two jobs.",
      body: [
        "A link in bio page and a landing page are close cousins. A link in bio collects everything you do for people who already follow you; a landing page focuses on one offer for people arriving from an ad, a poster or a campaign.",
        "With Kompi you can do both. Keep one Card as your everyday link in bio, and create a separate Card for each launch or campaign, with its own address, short links and QR codes. When the campaign ends, archive the Card or point its links at the next one.",
      ],
    },
    {
      type: "steps", kicker: "How it works", heading: "Create a landing page in four steps.",
      steps: [
        { title: "Start a Card", text: "Sign up free and create a Card. It starts as a private draft." },
        { title: "Add your offer", text: "Write a headline, add links, turn on the message button and add products." },
        { title: "Make it yours", text: "Choose a theme, colours and stickers that match your brand." },
        { title: "Publish and share", text: "Pick your address, publish, then share it with short links and QR codes." },
      ],
    },
    {
      type: "compare", kicker: "Compare", heading: "A Kompi landing page and a full website.",
      columns: ["", "Kompi Card", "Full website"],
      rows: [
        ["Time to publish", "Minutes", "Days to weeks"],
        ["Code or design skills", "None", "Often needed"],
        ["Mobile-first", "yes", "Depends on the build"],
        ["Store, bookings and email capture", "Built in", "Plugins or extra tools"],
        ["Custom domain", "Not included", "yes"],
        ["Cost to start", "Free", "Hosting and domain fees"],
      ],
      note: "Kompi Cards publish at a kompi.app address; custom domains aren't included in current plans.",
    },
    { type: "plans", heading: "Start free.", intro: "Free includes one Card. Starter includes 3, Pro 10 and Business 50, per workspace." },
    {
      type: "faq", heading: "Landing page creator FAQs",
      items: [
        ["Can I build a landing page without code?", "Yes. Kompi Cards are built with a visual editor: add your content, choose a theme and publish."],
        ["Can I use my own domain?", "Not at the moment. Cards publish at your own address on kompi.app. Custom domains aren't included in current plans."],
        ["Can I take payments on my landing page?", "Yes. Add products from your Kompi store: downloads, bookings, paid links and tips. Kompi charges 5% on the Free plan and 0% on paid plans, plus Stripe's fees."],
        ["Can I collect email addresses?", "Yes. Offer a free download as a lead magnet; sign-ups land in your subscriber list."],
        ["How do I track visits?", "Each Card counts its views. Share it with Kompi short links or dynamic QR codes to see visits by referrer, country, device and campaign."],
        ["How many landing pages can I make?", "Each Card is its own page: 1 on Free, 3 on Starter, 10 on Pro and 50 on Business, per workspace. You can also update one Card for each new launch."],
        ["Will my page work on phones?", "Yes. Cards are designed for phones first and load quickly on mobile data."],
        ["Can I run ads to a Kompi landing page?", "Yes. Use the Card's address as your ad destination and add UTM tags with the UTM builder so you can compare campaigns."],
        ["Can I make a page for each campaign?", "Yes. Create a Card per campaign within your plan's limit, or update one Card as campaigns change."],
      ],
    },
    {
      type: "related", heading: "Keep exploring",
      links: [
        { title: "Kompi Cards", text: "Everything a Card can do.", href: "/features/kompi-cards", art: "pass" },
        { title: "Kompi for brands", text: "Launch pages tracked by channel.", href: "/customers/brands", art: "chain" },
        { title: "URL shortener", text: "A tracked link for every channel.", href: "/features/url-shortener", art: "stats" },
      ],
    },
  ],
  finale: { line1: "One page.", line2: "Live in", word: "minutes." },
};
