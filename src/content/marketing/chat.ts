import type { MarketingPageData } from "@/components/cine/page-types";

const APP = "https://app.kompi.app";

export const chat: MarketingPageData = {
  path: "/chat",
  title: "Kompi Chat · Website chat widget that answers FAQs and captures leads",
  description:
    "Add a branded chat widget to your website. Kompi Chat answers common questions from your own FAQs, notes and links, and collects names, emails and phone numbers for follow-up.",
  crumbs: [{ name: "Kompi", href: "/" }, { name: "Products", href: "/kompi-suite" }, { name: "Kompi Chat", href: "/chat" }],
  product: { name: "Kompi Chat", category: "BusinessApplication" },
  updated: "2026-12-20",
  hero: {
    kicker: "Kompi Chat · Website chat widget",
    title: ["Answers on", "every", "page."],
    intro:
      "Kompi Chat puts a small, branded chat window on your website. It answers the questions you hear every day from the FAQs, notes and links you give it, and when it can't help, it takes the visitor's details so you can reply yourself.",
    primary: { label: "Set up Kompi Chat", href: `${APP}/signup?callbackUrl=%2Fchat` },
    secondary: { label: "How it works", href: "#how-it-works" },
    film: "/customers-site/film/small-business",
    points: ["Your FAQs, your words", "Lead capture built in", "One snippet to install"],
  },
  sections: [
    {
      type: "prose",
      kicker: "What it is",
      heading: "A chat window that knows your answers.",
      body: [
        "Visitors ask the same things: opening hours, prices, delivery times, how to book. Kompi Chat answers those questions straight away, using only the information you add to it. You stay in control of every answer.",
        "Add three kinds of source: **FAQs** with a question and your exact answer, **notes** with longer text about your business, and **links** to pages on your site. When a visitor asks something, Kompi Chat finds the closest match and replies with it.",
        "If nothing matches, it says so honestly and asks for a name, email or phone number. Those details arrive in your Kompi dashboard as a lead, next to the conversation that came with them.",
      ],
      bullets: [
        "Answers drawn only from the sources you add, never made up",
        "Name, email and phone capture when a question needs a person",
        "Your welcome message, placeholder text, tone and colours",
        "A fallback reply you write yourself",
        "Works only on the domains you allow",
      ],
    },
    {
      type: "features",
      kicker: "Features",
      heading: "Small widget. Useful conversations.",
      tone: "fog",
      items: [
        { icon: "chat", title: "Instant answers", text: "Reply to common questions at any hour with the answers you've written, not generic text." },
        { icon: "mail", title: "Lead capture", text: "Collect names, emails and phone numbers when visitors want a follow-up, with the chat that came before." },
        { icon: "palette", title: "Your brand", text: "Set the assistant's name, welcome message, tone and primary and accent colours to match your site." },
        { icon: "shield", title: "Allowed domains", text: "Choose which websites can load your widget, so your chat only appears where you put it." },
      ],
    },
    {
      type: "steps",
      id: "how-it-works",
      kicker: "How it works",
      heading: "Add a chat widget to your website in four steps.",
      steps: [
        { title: "Create a widget", text: "Open Kompi Chat in your workspace, name the assistant and write a welcome message." },
        { title: "Add your sources", text: "Add FAQs with exact answers, notes about your business and links to your key pages." },
        { title: "Style it", text: "Choose colours, tone, placeholder text and the reply people see when there's no match." },
        { title: "Install and go live", text: "Copy one script into your site, add your domain to the allowed list and switch the widget live." },
      ],
    },
    {
      type: "split",
      kicker: "Write once, answer forever",
      heading: "Turn your FAQ page into conversations.",
      body: [
        "Most sites already have answers buried in an FAQ page that few people read. Add those questions to Kompi Chat and visitors get the answer in the moment they ask, on whatever page they're reading.",
        "Keep answers short and specific, and link to the page with full details. When your prices or hours change, update the source once and the chat uses the new answer immediately.",
      ],
      art: "mic",
      tone: "dark",
    },
    {
      type: "prose",
      kicker: "Good to know",
      heading: "Honest by design.",
      body: [
        "Kompi Chat isn't a generative AI chatbot. It doesn't write new answers or guess. It matches questions to the information you've provided, which means it can't invent a price, a policy or a promise you never made.",
        "That makes it a good fit for small businesses, studios, clubs and service providers who want quick answers to common questions and a reliable way to collect enquiries, without worrying about what a bot might say in their name.",
      ],
      aside: {
        title: "Good first FAQs to add",
        items: ["Opening hours and location", "Prices or where to find them", "How to book or order", "Delivery, returns or cancellations", "How to contact a person"],
      },
    },
    {
      type: "faq",
      heading: "Kompi Chat FAQs",
      items: [
        ["Is Kompi Chat an AI chatbot?", "No. Kompi Chat answers from the FAQs, notes and links you add. It finds the closest match to a visitor's question and replies with your content. It doesn't generate new answers."],
        ["How do I add Kompi Chat to my website?", "Create a widget in your Kompi workspace, add your domain to the allowed list, then copy the install script into your site. Switch the widget live when you're ready."],
        ["What happens when it can't answer?", "It shows the fallback reply you've written and invites the visitor to leave a name, email or phone number. The lead appears in your dashboard with the conversation."],
        ["Can I customise how it looks?", "Yes. Set the assistant's name, welcome message, placeholder text, tone, primary colour and accent colour."],
        ["Where do I see conversations and leads?", "In Kompi Chat in your workspace. Each lead shows the details the visitor left and the conversation it came from."],
        ["Can I use it with my Kompi Card?", "Yes. Use Kompi Chat on your own website alongside your [Kompi Card](/features/kompi-cards), [short links](/features/url-shortener) and [QR codes](/qr-code-generator), all managed in one workspace."],
      ],
    },
    {
      type: "related",
      heading: "Keep exploring",
      links: [
        { title: "Kompi Cards", text: "A link in bio page with a store, contact button and message inbox.", href: "/features/kompi-cards", art: "pass" },
        { title: "Small businesses", text: "How shops, studios and cafés use Kompi day to day.", href: "/customers/small-business", art: "shop" },
        { title: "Kompi Suite", text: "Every Kompi product and free tool in one place.", href: "/kompi-suite", art: "key" },
      ],
    },
  ],
  finale: { line1: "Answers on", line2: "every", word: "page.", cta: "Set up Kompi Chat" },
};
