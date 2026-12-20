import type { MarketingPageData, Section } from "@/components/cine/page-types";

const APP = "https://app.kompi.app";
const SIGNUP_QR = `${APP}/signup?callbackUrl=%2Fkr-codes`;

const TYPES_SECTION: Section = {
  type: "features",
  kicker: "Code types",
  heading: "Make a QR code for almost anything.",
  intro: "Choose what the code should do, add the details and style it to match your brand.",
  tone: "fog",
  items: [
    { icon: "globe", title: "Website", text: "Open any web page, your Kompi Card or a short link." },
    { icon: "card", title: "Business card", text: "Share contact details people can save to their phone." },
    { icon: "lock", title: "Wi-Fi", text: "Let guests join your network without typing the password." },
    { icon: "mail", title: "Email and SMS", text: "Open a pre-filled email or text message." },
    { icon: "phone", title: "Phone", text: "Start a call to your number in one tap." },
    { icon: "search", title: "Location", text: "Open your address in a maps app." },
    { icon: "file", title: "PDF or file", text: "Link to a menu, brochure or document." },
    { icon: "text", title: "Text, apps and social", text: "Plain text, app store links and social profiles." },
  ],
};

const DESIGN_SECTION: Section = {
  type: "split",
  kicker: "Design",
  heading: "Branded codes that still scan.",
  body: [
    "Choose from six dot styles, set your own colours for the dots and the corner eyes, and add a frame with a label like “Scan for menu”. Upload your logo or pick one from the library and Kompi places it in the centre with a clean background.",
    "Download print-ready PNG files at up to 8,192 pixels wide at 300 DPI, scalable SVG for designers, or PDF from your saved codes.",
  ],
  bullets: ["Six dot styles and custom eye colours", "Frames with your own label", "Your logo in the centre", "PNG up to 8,192 px, SVG and PDF"],
  art: "qr",
  tone: "dark",
};

const PRINT_TIPS: Section = {
  type: "prose",
  kicker: "Before you print",
  heading: "A QR code checklist.",
  body: [
    "Most scanning problems come from a few avoidable mistakes: low contrast, a code that's too small for the distance, a missing border or a destination that doesn't work on mobile. Check these before every print run.",
  ],
  bullets: [
    "Use dark dots on a light background with strong contrast",
    "Keep a clear border (quiet zone) around the code",
    "Make the code at least 2 cm wide, and roughly a tenth of the scanning distance",
    "Say what the scan does with a frame label",
    "Test the printed proof on an iPhone and an Android phone",
    "Use a dynamic code if the destination might change",
  ],
};

const QR_FAQ_SHARED: [string, string][] = [
  ["Do QR codes expire?", "Static codes never expire because the content is in the pattern itself. Dynamic Kompi codes keep working while the short link behind them is active, so check printed copies before deleting one."],
  ["Do people need an app to scan?", "No. The camera apps on modern iPhones and Android phones read QR codes directly."],
];

function qrPage(p: Omit<MarketingPageData, "updated">): MarketingPageData {
  return { ...p, updated: "2026-12-20" };
}

export const QR_PAGES: Record<string, MarketingPageData> = {
  "qr-code-generator": qrPage({
    path: "/qr-code-generator",
    title: "QR code generator with logo, colours and editable links · Kompi",
    description: "Create branded QR codes with your logo, colours and frame. Make dynamic codes you can edit after printing, track scans, and download PNG, SVG or PDF. Free to start.",
    crumbs: [{ name: "Kompi", href: "/" }, { name: "Products", href: "/kompi-suite" }, { name: "QR code generator", href: "/qr-code-generator" }],
    product: { name: "Kompi QR code generator", category: "DesignApplication" },
    hero: {
      kicker: "Kompi QR codes",
      title: ["Codes worth", "the", "scan."],
      intro: "Design QR codes with your logo, colours and a clear call to action. Save them as dynamic codes you can point somewhere new after printing, and see how often each one is scanned.",
      primary: { label: "Make a QR code", href: "#tool" },
      secondary: { label: "Save codes free", href: SIGNUP_QR },
      art: "qr",
      points: ["Logo, colours and frames", "Edit after printing", "PNG, SVG and PDF"],
    },
    sections: [
      {
        type: "prose", kicker: "Why Kompi", heading: "A QR code generator built for print that changes.",
        body: [
          "A QR code connects something physical, like a poster, a menu, packaging or a business card, to something online. The problem with most free generators is that the code is fixed: if the web address changes, every printed copy is out of date.",
          "Kompi gives you both kinds. **Static codes** hold their content directly and work forever without an account. **Dynamic codes** point to a Kompi short link, so you can change the destination from your dashboard and the printed code keeps working. Scans of dynamic codes are counted as visits, with the referrer, country and device behind them.",
          "Every code is designed in the same studio, with your logo, colours and a frame, and downloads in print-ready formats.",
        ],
        bullets: ["Static codes free, no account needed", "Dynamic codes you can edit after printing", "Scan counts with country and device", "Saved designs in your library"],
      },
      TYPES_SECTION,
      DESIGN_SECTION,
      {
        type: "steps", kicker: "How it works", heading: "Create a QR code in four steps.",
        steps: [
          { title: "Choose a type", text: "Pick website, business card, Wi-Fi, email, location, file or another type." },
          { title: "Add the details", text: "Paste the link or fill in the fields. For a website, choose static or dynamic." },
          { title: "Style it", text: "Pick dot styles and colours, add your logo and a frame label." },
          { title: "Download and test", text: "Download PNG, SVG or PDF and scan the printed proof on two phones." },
        ],
      },
      {
        type: "compare", kicker: "Static or dynamic", heading: "Which kind of QR code do you need?",
        columns: ["", "Dynamic code", "Static code"],
        rows: [
          ["Change destination after printing", "yes", "no"],
          ["Scan analytics", "yes", "no"],
          ["Works without a Kompi account", "Needs a free account", "yes"],
          ["Content types", "Website", "All types"],
          ["Uses a short link", "yes", "no"],
          ["Best for", "Print that lasts: posters, menus, packaging", "Fixed info: Wi-Fi, contact details, text"],
        ],
        note: "Dynamic codes count towards your plan's saved QR codes: 5 on Free, 25 on Starter, 100 on Pro and 1,000 on Business. Their short links don't count towards your short-link allowance.",
      },
      PRINT_TIPS,
      { type: "plans", heading: "Start free. Save more codes as you grow.", intro: "Every plan includes static and dynamic codes, logos, frames and PNG, SVG and PDF downloads." },
      {
        type: "faq", heading: "QR code generator FAQs",
        items: [
          ["Is the Kompi QR code generator free?", "Yes. Make and download static codes without an account. The Free plan also lets you save 5 codes, including dynamic codes you can edit later."],
          ["Can I add my logo to a QR code?", "Yes. Upload your logo or choose one from the library. Kompi places it in the centre with a clear background so the code still scans. Always test the final design."],
          ["Can I change a QR code after printing it?", "Yes, if you save it as a dynamic website code. It points to a Kompi short link, so you change the destination in your dashboard and the printed code stays the same."],
          ["Can I see how many times my QR code was scanned?", "Yes, for dynamic codes. Scans count as visits, with the date, country, device and referrer."],
          ["What file formats can I download?", "PNG at up to 8,192 pixels wide and 300 DPI, SVG, and PDF from your saved codes."],
          ...QR_FAQ_SHARED,
        ],
      },
      {
        type: "related", heading: "QR code guides",
        links: [
          { title: "Dynamic QR codes", text: "Edit the destination after printing and track scans.", href: "/qr-code/dynamic", art: "key" },
          { title: "QR codes with a logo", text: "How to brand a code without breaking it.", href: "/qr-code/with-logo", art: "qr" },
          { title: "Restaurant QR codes", text: "Menus, tables and reviews.", href: "/qr-code/for-restaurant", art: "shop" },
        ],
      },
    ],
    finale: { line1: "Codes worth", line2: "the", word: "scan.", cta: "Save your codes free" },
  }),

  "free-qr-code-generator": qrPage({
    path: "/free-qr-code-generator",
    title: "Free QR code generator · No sign-up, custom colours and logo · Kompi",
    description: "Make a free QR code in seconds: website, Wi-Fi, contact card, email, SMS and more. Add colours and a logo, download PNG or SVG. No account needed.",
    crumbs: [{ name: "Kompi", href: "/" }, { name: "QR codes", href: "/qr-code-generator" }, { name: "Free QR code generator", href: "/free-qr-code-generator" }],
    product: { name: "Kompi free QR code generator", category: "DesignApplication" },
    hero: {
      kicker: "Free QR code generator",
      title: ["Free codes.", "No", "catch."],
      intro: "Make a QR code for a website, Wi-Fi network, contact card, email or text message. Style it with your colours and logo, then download a sharp file. No account, no watermark.",
      primary: { label: "Make a free QR code", href: "#tool" },
      secondary: { label: "Need to edit it later?", href: "/qr-code/dynamic" },
      art: "qr",
      points: ["No account needed", "No watermark", "Static codes never expire"],
    },
    sections: [
      {
        type: "prose", kicker: "What you get", heading: "A genuinely free QR code.",
        body: [
          "Plenty of “free” QR generators stop working after a trial or quietly route your code through their own link so they can switch it off later. Kompi's free codes are **static**: the content is stored in the pattern itself, so the code works forever, with no account and no expiry.",
          "That makes static codes ideal for information that won't change: your Wi-Fi network, a contact card, a fixed web address, a phone number or a pre-filled email.",
          "If the destination might change, such as a menu, an event page or a campaign, create a free account and save a [dynamic code](/qr-code/dynamic) instead. You'll be able to edit where it points and see how often it's scanned.",
        ],
        bullets: ["Website, Wi-Fi, contact card, email, SMS, phone, location and text", "Custom colours, dot styles and frames", "Add your logo", "High-resolution PNG or scalable SVG"],
      },
      TYPES_SECTION,
      {
        type: "steps", kicker: "How to make one", heading: "Make a free QR code in three steps.",
        steps: [
          { title: "Pick the type", text: "Choose website, Wi-Fi, business card, email, SMS, phone, location or text." },
          { title: "Fill in and style", text: "Add your details, then choose colours, dots, a frame and a logo." },
          { title: "Download", text: "Download PNG or SVG and test it on your phone before printing." },
        ],
      },
      DESIGN_SECTION,
      PRINT_TIPS,
      {
        type: "faq", heading: "Free QR code FAQs",
        items: [
          ["Is it really free?", "Yes. Static codes are free to make and download without an account, and they don't expire."],
          ["Will my free QR code stop working?", "No. A static code contains its content directly, so it doesn't depend on Kompi to keep working."],
          ["Can I edit a free QR code after printing?", "Not a static one: changing the content means a new code. Save a dynamic code with a free account if you might need to change the destination."],
          ["Can I add a logo for free?", "Yes. Add your logo, colours and a frame at no cost."],
          ["What can I download?", "High-resolution PNG and scalable SVG from the generator. Saved codes also offer PDF."],
          ...QR_FAQ_SHARED,
        ],
      },
      {
        type: "related", heading: "Keep exploring",
        links: [
          { title: "Static vs dynamic", text: "Which kind of code to print.", href: "/qr-code/static", art: "key" },
          { title: "Email QR codes", text: "Open a pre-filled email.", href: "/qr-code/email", art: "mic" },
          { title: "QR code generator", text: "Branded codes, analytics and saved designs.", href: "/qr-code-generator", art: "qr" },
        ],
      },
    ],
    finale: { line1: "Free codes.", line2: "No", word: "catch.", cta: "Save codes free" },
  }),

  "qr-code/dynamic": qrPage({
    path: "/qr-code/dynamic",
    title: "Dynamic QR codes · Edit the link after printing and track scans · Kompi",
    description: "Create dynamic QR codes you can edit after printing. Change the destination any time, track scans by country and device, and add your logo. Free to start.",
    crumbs: [{ name: "Kompi", href: "/" }, { name: "QR codes", href: "/qr-code-generator" }, { name: "Dynamic QR codes", href: "/qr-code/dynamic" }],
    product: { name: "Kompi dynamic QR codes", category: "DesignApplication" },
    hero: {
      kicker: "Dynamic QR codes",
      title: ["Print once.", "Update", "forever."],
      intro: "A dynamic QR code points to a Kompi short link, so you can change where it goes after it's printed. Every scan is counted, with the country and device behind it.",
      primary: { label: "Create a dynamic code", href: SIGNUP_QR },
      secondary: { label: "Try the generator", href: "#tool" },
      film: "/customers-site/film/events",
      points: ["Edit the destination any time", "Scan analytics", "Free plan includes 5 saved codes"],
    },
    sections: [
      {
        type: "prose", kicker: "How it works", heading: "What makes a QR code dynamic?",
        body: [
          "A static QR code stores its web address in the pattern. Change the address and you need a new code. A dynamic code stores a short Kompi link instead, and that link forwards to your real destination.",
          "Because the forwarding happens on Kompi's side, you can change the destination whenever you like: the menu for the new season, the event page for next year, the sale instead of the launch. The printed code doesn't change.",
          "Each scan passes through the short link, so Kompi counts it as a visit and records the date, country, device and referrer. You'll see which posters, tables or packs get scanned and when.",
        ],
        bullets: ["Change the destination from your dashboard", "Pause its short link without deleting the code", "See scans by date, country and device", "Style it with your logo, colours and frame"],
      },
      {
        type: "features", kicker: "Use cases", heading: "Where dynamic codes pay off.", tone: "fog",
        items: [
          { art: "shop", title: "Menus and price lists", text: "Update dishes and prices without reprinting tent cards." },
          { art: "vinyl", title: "Events", text: "Point the same code at tickets, then the programme, then photos." },
          { art: "camera", title: "Posters and ads", text: "Compare placements and switch offers mid-campaign." },
          { art: "pass", title: "Packaging", text: "Send buyers to the current product page long after shipping." },
        ],
      },
      {
        type: "steps", kicker: "Get started", heading: "Create a dynamic QR code.",
        steps: [
          { title: "Sign up free", text: "Create a Kompi account. The Free plan includes 5 saved QR codes." },
          { title: "Add your link", text: "Open QR codes, choose Website and paste your destination." },
          { title: "Design and save", text: "Add your logo, colours and frame, then save it as a dynamic code." },
          { title: "Print and manage", text: "Download and print. Change the destination or check scans whenever you need." },
        ],
      },
      DESIGN_SECTION,
      {
        type: "compare", kicker: "Compare", heading: "Dynamic and static QR codes.",
        columns: ["", "Dynamic", "Static"],
        rows: [
          ["Edit after printing", "yes", "no"],
          ["Scan analytics", "yes", "no"],
          ["Needs a Kompi account", "Free account", "no"],
          ["Pattern size", "Smaller (short link)", "Grows with content"],
          ["Keeps working if you delete it", "no", "yes"],
        ],
        note: "Deleting a dynamic code disables its destination, so check where it's printed first. Pause a code if you might need it again.",
      },
      PRINT_TIPS,
      { type: "plans", heading: "Dynamic codes on every plan.", intro: "Saved QR codes per workspace: 5 on Free, 25 on Starter, 100 on Pro and 1,000 on Business." },
      {
        type: "faq", heading: "Dynamic QR code FAQs",
        items: [
          ["What is a dynamic QR code?", "A QR code that points to a short link instead of directly to your content. Changing where the short link forwards changes where the code goes, without reprinting it."],
          ["Can I edit a QR code after printing?", "Yes, if it's a dynamic code. Change the destination in your Kompi dashboard and every printed copy follows."],
          ["How many dynamic QR codes can I make?", "Saved codes per workspace: 5 on Free, 25 on Starter, 100 on Pro and 1,000 on Business. Their short links don't use your short-link allowance."],
          ["What analytics do dynamic codes give me?", "Scans counted as visits over 7, 30 or 90 days, with country, device and referrer, alongside your other links."],
          ["What happens if I delete a dynamic code?", "Its destination stops working, so any printed copies stop working too. Pause or repoint it instead if it's still in circulation."],
          ...QR_FAQ_SHARED,
        ],
      },
      {
        type: "related", heading: "Keep exploring",
        links: [
          { title: "Static QR codes", text: "When a fixed code is the better choice.", href: "/qr-code/static", art: "key" },
          { title: "URL shortener", text: "The short links behind dynamic codes.", href: "/features/url-shortener", art: "chain" },
          { title: "Events and venues", text: "Codes that change with the schedule.", href: "/solutions/industry/events-venues", art: "vinyl" },
        ],
      },
    ],
    finale: { line1: "Print once.", line2: "Update", word: "forever.", cta: "Create a dynamic code" },
  }),

  "qr-code/static": qrPage({
    path: "/qr-code/static",
    title: "Static QR codes · Free codes that never expire · Kompi",
    description: "Static QR codes store their content in the pattern, so they work forever with no account. Make free static codes for Wi-Fi, contact cards, text and links.",
    crumbs: [{ name: "Kompi", href: "/" }, { name: "QR codes", href: "/qr-code-generator" }, { name: "Static QR codes", href: "/qr-code/static" }],
    hero: {
      kicker: "Static QR codes",
      title: ["Fixed info.", "Forever", "codes."],
      intro: "A static QR code holds its content directly in the pattern, so it never expires and never depends on a service. Perfect for Wi-Fi, contact details and anything that won't change.",
      primary: { label: "Make a static code", href: "#tool" },
      secondary: { label: "Compare with dynamic", href: "/qr-code/dynamic" },
      art: "qr",
      points: ["Free, no account", "Never expires", "Works offline"],
    },
    sections: [
      {
        type: "prose", kicker: "How it works", heading: "What is a static QR code?",
        body: [
          "A static QR code encodes its content, such as a web address, a Wi-Fi password or a contact card, directly into the black and white pattern. When someone scans it, their phone reads the content straight from the code.",
          "Because nothing sits in between, a static code keeps working forever, even if the generator that made it disappears. Some content types, like Wi-Fi details and plain text, work without an internet connection at all.",
          "The trade-off is that you can't change a static code after printing, and you can't count its scans. If either matters, use a [dynamic code](/qr-code/dynamic).",
        ],
      },
      {
        type: "features", kicker: "Best uses", heading: "When static is the right choice.", tone: "fog",
        items: [
          { icon: "lock", title: "Wi-Fi access", text: "Let guests join your network without reading out a password." },
          { icon: "card", title: "Contact cards", text: "Put your details on a business card or badge." },
          { icon: "text", title: "Plain text", text: "Serial numbers, instructions or short messages." },
          { icon: "globe", title: "Permanent links", text: "Addresses that won't change, like your homepage." },
        ],
      },
      {
        type: "steps", kicker: "How to make one", heading: "Create a static QR code.",
        steps: [
          { title: "Choose a type", text: "Pick Wi-Fi, business card, text, email, SMS, phone, location or website." },
          { title: "Enter the content", text: "Fill in the details. For a website, keep it as a direct code." },
          { title: "Style and download", text: "Add colours, a frame and a logo, then download PNG or SVG." },
        ],
      },
      {
        type: "prose", kicker: "Good to know", heading: "Keep static codes scannable.",
        body: [
          "The more content a static code holds, the denser its pattern gets. A long web address or a contact card with many fields makes a busy code that needs to be printed larger to scan reliably.",
          "Keep content short where you can. For long web addresses, a dynamic code is smaller because it only holds a short link.",
        ],
        bullets: ["Shorten what you encode where possible", "Print dense codes larger", "Keep strong contrast and a clear border", "Test before printing"],
      },
      DESIGN_SECTION,
      {
        type: "faq", heading: "Static QR code FAQs",
        items: [
          ["Do static QR codes expire?", "No. The content is in the pattern itself, so a static code works for as long as the print lasts."],
          ["Can I edit a static QR code?", "No. Changing the content creates a different pattern, so you need a new code. Use a dynamic code if you might need changes."],
          ["Can I track scans of a static code?", "No. Scans go straight to the content without passing through Kompi. Dynamic codes include scan analytics."],
          ["Do I need an account?", "No. Make and download static codes for free without signing up."],
          ...QR_FAQ_SHARED,
        ],
      },
      {
        type: "related", heading: "Keep exploring",
        links: [
          { title: "Dynamic QR codes", text: "Edit after printing and track scans.", href: "/qr-code/dynamic", art: "key" },
          { title: "Free QR generator", text: "Make a static code now.", href: "/free-qr-code-generator", art: "qr" },
          { title: "Email QR codes", text: "Open a pre-filled email.", href: "/qr-code/email", art: "mic" },
        ],
      },
    ],
    finale: { line1: "Fixed info.", line2: "Forever", word: "codes." },
  }),

  "qr-code/with-logo": qrPage({
    path: "/qr-code/with-logo",
    title: "QR code with logo · Add your logo, colours and frame · Kompi",
    description: "Create a QR code with your logo in the centre, brand colours and a custom frame. Free logo QR code generator with PNG, SVG and PDF downloads.",
    crumbs: [{ name: "Kompi", href: "/" }, { name: "QR codes", href: "/qr-code-generator" }, { name: "QR code with logo", href: "/qr-code/with-logo" }],
    product: { name: "Kompi logo QR code generator", category: "DesignApplication" },
    hero: {
      kicker: "QR codes with logo",
      title: ["Your logo.", "Still", "scans."],
      intro: "Put your logo in the centre of a QR code, match your brand colours and add a frame with a call to action. Kompi keeps the code readable while it looks like yours.",
      primary: { label: "Add your logo", href: "#tool" },
      secondary: { label: "Save branded codes", href: SIGNUP_QR },
      art: "qr",
      points: ["Upload or choose a logo", "Brand colours and frames", "Built-in error correction"],
    },
    sections: [
      {
        type: "prose", kicker: "How it works", heading: "How a logo fits inside a QR code.",
        body: [
          "QR codes contain error correction: extra data that lets a phone read the code even if part of it is damaged or covered. A logo in the centre uses some of that spare capacity, which is why a well-made logo QR code still scans.",
          "There are limits. Too large a logo, low contrast or busy colours can push a code past what error correction can recover. Kompi sizes the logo and gives it a clean background to stay on the safe side.",
          "Branded codes are scanned more often than plain black squares, because people recognise who they're from and trust where they lead.",
        ],
        bullets: ["Upload your own logo or pick from the library", "Choose a transparent or solid logo background", "Set dot and eye colours to match your brand", "Add a frame with a label like “Scan to book”"],
      },
      DESIGN_SECTION,
      {
        type: "steps", kicker: "How to make one", heading: "Create a QR code with your logo.",
        steps: [
          { title: "Add your content", text: "Choose the code type and enter your link or details." },
          { title: "Upload your logo", text: "Upload a PNG or pick a logo from the library." },
          { title: "Match your brand", text: "Choose dot styles, colours and a frame with a label." },
          { title: "Test and download", text: "Scan it on two phones, then download PNG, SVG or PDF." },
        ],
      },
      {
        type: "prose", kicker: "Design rules", heading: "Logo QR codes that always scan.",
        body: ["Follow these rules and your branded code will scan as reliably as a plain one."],
        bullets: ["Keep the logo small, around a fifth of the code's width", "Use dark dots on a light background", "Avoid gradients and low-contrast brand colours on the dots", "Keep all three corner eyes clear and visible", "Leave a clear border around the whole code", "Test at the size you'll print"],
      },
      {
        type: "faq", heading: "Logo QR code FAQs",
        items: [
          ["Can I add my logo to a QR code for free?", "Yes. Add a logo, colours and a frame at no cost. Save the design with a free account to reuse it."],
          ["Will a logo stop my QR code working?", "Not if it's sized sensibly and the contrast is strong. Kompi places the logo with a clean background. Always test the final design."],
          ["What logo file should I use?", "A square PNG with a transparent background works best. Simple marks scan better than detailed wordmarks."],
          ["Can a logo QR code be dynamic?", "Yes. Save a website code as dynamic to edit its destination later and track scans."],
          ...QR_FAQ_SHARED,
        ],
      },
      {
        type: "related", heading: "Keep exploring",
        links: [
          { title: "Brand colour extractor", text: "Get your exact brand colours from your logo.", href: "/tools/brand-color-extractor", art: "scene" },
          { title: "Dynamic QR codes", text: "Edit after printing and track scans.", href: "/qr-code/dynamic", art: "key" },
          { title: "QR code generator", text: "All code types in one studio.", href: "/qr-code-generator", art: "qr" },
        ],
      },
    ],
    finale: { line1: "Your logo.", line2: "Still", word: "scans." },
  }),

  "qr-code/email": qrPage({
    path: "/qr-code/email",
    title: "Email QR code generator · Open a pre-filled email · Kompi",
    description: "Make a QR code that opens a new email with the address, subject and message filled in. Free email QR code generator with logo and colours.",
    crumbs: [{ name: "Kompi", href: "/" }, { name: "QR codes", href: "/qr-code-generator" }, { name: "Email QR code", href: "/qr-code/email" }],
    hero: {
      kicker: "Email QR codes",
      title: ["Scan to", "send an", "email."],
      intro: "Create a QR code that opens the scanner's email app with your address, subject and message already filled in. Great for feedback, enquiries, sign-ups and support.",
      primary: { label: "Make an email code", href: "#tool" },
      secondary: { label: "All QR code types", href: "/qr-code-generator" },
      art: "mic",
      points: ["Address, subject and body", "Free, no account", "Logo and colours"],
    },
    sections: [
      {
        type: "prose", kicker: "How it works", heading: "What is an email QR code?",
        body: [
          "An email QR code contains a mailto: link with your email address and, optionally, a subject line and message. When someone scans it, their phone opens a new email ready to send, so they only have to tap send.",
          "Because the subject is pre-filled, every message arrives labelled, which makes enquiries from a poster, a product or an event easy to sort in your inbox.",
          "Email codes are static: the address and text are in the pattern. If you might change the address, point a dynamic code at a contact page or your [Kompi Card](/features/kompi-cards) instead.",
        ],
      },
      {
        type: "features", kicker: "Use cases", heading: "Where email codes work well.", tone: "fog",
        items: [
          { icon: "chat", title: "Feedback", text: "“Tell us how we did” on receipts, tables and packaging." },
          { icon: "case", title: "Enquiries", text: "Quote requests from vans, signs and brochures." },
          { icon: "help", title: "Support", text: "Product support with the model number in the subject." },
          { icon: "bell", title: "Sign-ups", text: "Join a list or request a callback at events." },
        ],
      },
      {
        type: "steps", kicker: "How to make one", heading: "Create an email QR code.",
        steps: [
          { title: "Choose Email", text: "Select the email code type in the generator." },
          { title: "Fill in the fields", text: "Add your address, a subject line and an optional message." },
          { title: "Style and download", text: "Add colours and a logo, download and test that the email opens correctly." },
        ],
      },
      {
        type: "prose", kicker: "Under the hood", heading: "How mailto links work.",
        body: [
          "An email QR code stores a mailto: link, the same format websites use for “email us” buttons. It looks like mailto:hello@example.com?subject=Quote%20request&body=Hi%20there. Spaces and special characters are encoded so every mail app reads them the same way; Kompi handles that for you when you fill in the fields.",
          "When the code is scanned, the phone hands the link to its default mail app: Mail on iPhone, Gmail on most Android phones, or whichever app the person has chosen. Nothing is sent until they tap send, and they can change the subject or message first.",
          "If someone has no mail app set up, the link may open a prompt instead of a draft. For audiences who prefer messaging, offer a [WhatsApp link](/tools/whatsapp-link-generator) or your [Kompi Card](/features/kompi-cards) with a message button alongside.",
        ],
      },
      {
        type: "prose", kicker: "Tips", heading: "Get more replies.",
        body: ["Small details decide whether people actually send the email."],
        bullets: ["Write a specific subject, like “Quote request: kitchen”", "Keep the pre-filled message short", "Say what happens next: “We reply within a day”", "Use a shared inbox, not a personal address", "Test on iPhone and Android mail apps"],
      },
      {
        type: "faq", heading: "Email QR code FAQs",
        items: [
          ["What happens when someone scans an email QR code?", "Their phone opens a new email in their default mail app, with your address, subject and message filled in. They can edit it before sending."],
          ["Can I change the email address later?", "Not on a static email code. Point a dynamic website code at a contact page if the address might change."],
          ["Is it free?", "Yes. Email codes are static and free to make without an account."],
          ...QR_FAQ_SHARED,
        ],
      },
      {
        type: "related", heading: "Keep exploring",
        links: [
          { title: "WhatsApp link generator", text: "A link that opens a chat with you.", href: "/tools/whatsapp-link-generator", art: "mic" },
          { title: "Kompi Chat", text: "Answer FAQs and capture leads on your site.", href: "/chat", art: "mic" },
          { title: "Free QR generator", text: "Every code type, free.", href: "/free-qr-code-generator", art: "qr" },
        ],
      },
    ],
    finale: { line1: "Scan to", line2: "send an", word: "email." },
  }),

  "qr-code/for-restaurant": qrPage({
    path: "/qr-code/for-restaurant",
    title: "Restaurant QR codes · QR menus for tables you can update · Kompi",
    description: "Put your menu on every table with a QR code you can update without reprinting. Build a QR menu, add your logo and colours, and see how often it's scanned.",
    crumbs: [{ name: "Kompi", href: "/" }, { name: "QR codes", href: "/qr-code-generator" }, { name: "Restaurant QR codes", href: "/qr-code/for-restaurant" }],
    hero: {
      kicker: "QR codes for restaurants",
      title: ["Menus that", "never", "reprint."],
      intro: "Build a QR menu with sections, dishes and prices, put its code on every table and update it whenever the menu changes. Add Wi-Fi, reviews and bookings with more codes.",
      primary: { label: "Build a QR menu", href: `${APP}/signup?callbackUrl=%2Fdashboard%2Fqr-menus` },
      secondary: { label: "Try the code studio", href: "#tool" },
      film: "/customers-site/film/small-business",
      points: ["Menus with sections and prices", "Logo and colours", "Scan counts"],
    },
    sections: [
      {
        type: "prose", kicker: "Why it works", heading: "A menu you can change in seconds.",
        body: [
          "Printed menus are out of date the moment a dish sells out or a price moves. A QR menu lives online: guests scan the code on the table and see the current menu on their phone.",
          "In Kompi, build your menu with sections, dishes, descriptions and prices, add your logo, accent and background colours, and publish. Each menu counts its scans. Change anything in the dashboard and every table shows it straight away.",
          "Use the same code studio for everything else guests ask for: a Wi-Fi code at the bar, a review code on receipts and a booking code in the window.",
        ],
        bullets: ["Sections, dishes, descriptions and prices", "Your logo, accent and background colours", "A scan count for every menu", "Codes for Wi-Fi, reviews and bookings"],
      },
      {
        type: "features", kicker: "Around the venue", heading: "Every table, wall and receipt.", tone: "fog",
        items: [
          { art: "shop", title: "Table menus", text: "One code per table tent or sticker, always showing today's menu." },
          { art: "key", title: "Wi-Fi codes", text: "Guests join your network without asking staff." },
          { art: "pass", title: "Bookings and reviews", text: "Codes on receipts and windows that send guests to book or review." },
          { art: "camera", title: "Offers", text: "Happy hour and specials on dynamic codes you change daily." },
        ],
      },
      {
        type: "steps", kicker: "Set up", heading: "Put your menu on a QR code.",
        steps: [
          { title: "Build the menu", text: "Add sections, dishes and prices, then your logo and colours." },
          { title: "Create the code", text: "Generate a code for the menu with a frame label like “Scan for menu”." },
          { title: "Print for tables", text: "Download PNG, SVG or PDF and print tent cards or stickers." },
          { title: "Update any time", text: "Change dishes and prices in the dashboard. Tables update instantly." },
        ],
      },
      PRINT_TIPS,
      {
        type: "faq", heading: "Restaurant QR code FAQs",
        items: [
          ["How do I make a QR code menu?", "Create a QR menu in your Kompi dashboard, add sections, dishes and prices, add your branding and publish. Kompi gives you a QR code for the menu to print on tables."],
          ["Can I change prices after printing?", "Yes. Edit the menu in your dashboard and the change is live straight away; the printed code stays the same."],
          ["How big should table QR codes be?", "At least 2–3 cm wide for table tents read at arm's length. Make wall and window codes larger."],
          ["Can guests order or pay through the menu?", "No. Kompi QR menus show your menu. Use your own ordering system for orders and payments."],
          ...QR_FAQ_SHARED,
        ],
      },
      {
        type: "related", heading: "Keep exploring",
        links: [
          { title: "Hospitality", text: "Kompi for restaurants, bars and hotels.", href: "/solutions/industry/hospitality", art: "shop" },
          { title: "Dynamic QR codes", text: "Change offers without reprinting.", href: "/qr-code/dynamic", art: "key" },
          { title: "Image to PDF", text: "Turn menu photos into one PDF.", href: "/tools/image-to-pdf", art: "pass" },
        ],
      },
    ],
    finale: { line1: "Menus that", line2: "never", word: "reprint.", cta: "Build a QR menu" },
  }),
};
