// One source for the cinematic header menus and footer columns.
export const APP = "https://app.kompi.app";

export type MenuLink = { title: string; note: string; href: string; pic?: string };
export type MenuGroup = { title: string; links: MenuLink[] };

export const MENUS: Record<"products" | "solutions" | "help", MenuGroup[]> = {
  products: [
    {
      title: "Create",
      links: [
        { title: "Kompi Cards", note: "Your link in bio, with a shop", href: "/features/kompi-cards", pic: "pass" },
        { title: "Sell products", note: "Downloads, bookings and tips", href: "/#shop", pic: "shop" },
        { title: "Analytics", note: "See where visits come from", href: "/#analytics", pic: "stats" },
      ],
    },
    {
      title: "Share",
      links: [
        { title: "QR codes", note: "Branded codes you can update", href: "/qr-code-generator", pic: "qr" },
        { title: "Short links", note: "Name and track your links", href: "/features/url-shortener", pic: "chain" },
        { title: "Free tools", note: "23 tools for creators and teams", href: "/tools", pic: "key" },
      ],
    },
  ],
  solutions: [
    {
      title: "Made for",
      links: [
        { title: "Creators", note: "Share and sell your work", href: "/customers/creators", pic: "maya" },
        { title: "Small businesses", note: "Bookings, hours and offers", href: "/customers/small-business", pic: "theo" },
        { title: "Events", note: "One code for the whole day", href: "/customers/events", pic: "vinyl" },
      ],
    },
    {
      title: "Explore",
      links: [
        { title: "All use cases", note: "Brands, agencies, communities", href: "/customers", pic: "nico" },
        { title: "Creator Studio", note: "A playbook for your workflow", href: "/creator-studio", pic: "scene" },
        { title: "Industries", note: "Restaurants, salons, gyms and more", href: "/solutions/industry/hospitality", pic: "camera" },
      ],
    },
  ],
  help: [
    {
      title: "Get help",
      links: [
        { title: "Support", note: "Talk to the team", href: "/support" },
        { title: "Common questions", note: "Features, billing and setup", href: "/#faq" },
        { title: "Log in", note: "Go to your Kompi dashboard", href: `${APP}/signin` },
      ],
    },
    {
      title: "Resources",
      links: [
        { title: "Journal", note: "Guides for links, QR and growth", href: "/blog" },
        { title: "QR generator", note: "Make a free QR code", href: "/free-qr-code-generator" },
        { title: "UTM builder", note: "Tag your campaigns", href: "/tools/utm-builder" },
      ],
    },
  ],
};

export const FOOTER: { title: string; links: [string, string][] }[] = [
  {
    title: "Products",
    links: [
      ["Kompi Cards", "/features/kompi-cards"],
      ["Sell products", "/#shop"],
      ["QR code generator", "/qr-code-generator"],
      ["Short links", "/features/url-shortener"],
      ["Restaurant QR menus", "/qr-code/for-restaurant"],
      ["Kompi Chat", "/chat"],
      ["Kompi Suite", "/kompi-suite"],
      ["Pricing", "/pricing"],
    ],
  },
  {
    title: "Made for",
    links: [
      ["All use cases", "/customers"],
      ["Creators", "/customers/creators"],
      ["Small businesses", "/customers/small-business"],
      ["Brands", "/customers/brands"],
      ["Agencies", "/customers/agencies"],
      ["Communities", "/customers/communities"],
      ["Events", "/customers/events"],
      ["Creator Studio", "/creator-studio"],
    ],
  },
  {
    title: "Free tools",
    links: [
      ["All tools", "/tools"],
      ["Free QR generator", "/free-qr-code-generator"],
      ["UTM builder", "/tools/utm-builder"],
      ["WhatsApp link generator", "/tools/whatsapp-link-generator"],
      ["Hashtag generator", "/tools/hashtag-generator"],
      ["Password generator", "/tools/password-generator"],
      ["Image to PDF", "/tools/image-to-pdf"],
      ["Barcode generator", "/tools/barcode-generator"],
    ],
  },
  {
    title: "Kompi",
    links: [
      ["Journal", "/blog"],
      ["Support", "/support"],
      ["Log in", `${APP}/signin`],
      ["Sign up", `${APP}/signup`],
      ["Dashboard", `${APP}/dashboard`],
      ["Reset password", `${APP}/forgot-password`],
    ],
  },
];
