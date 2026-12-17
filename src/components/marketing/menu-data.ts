import {
  Aperture, AtSign, BarChart3, BookOpen, Boxes, BriefcaseBusiness, CalendarDays,
  Camera, ChartNoAxesColumn, CircleHelp, ContactRound, Download, FileText, Gift, Globe, GraduationCap,
  Grid2X2, Hash, Heart, Image, Link2, LockKeyhole as LockIcon, Mail, Megaphone, MessageCircle,
  Music2, Palette, PanelTop, Percent, QrCode, Radio, ScanLine, Share2, ShoppingBag, Store,
  Tags, Ticket, Users, Utensils, Video, Wallet, Wand2, type LucideIcon
} from "lucide-react";

type Entry = [LucideIcon, string, string];
type Spotlight = [...Entry, string];
type Group = [string, Entry[]];
export type MenuSection = {
  name: string;
  highlights?: Spotlight[];
  groups: Group[];
  feature: [string, string, string, string, string];
  all: [string, string];
};

const cards = "/features/kompi-cards";
const shop = "/features/digital-products";
const metrics = "/features/analytics";
const links = "/features/url-shortener";
const qr = "/qr-code-generator";
const bioHub = "/blog/link-in-bio-hub";
const qrHub = "/blog/qr-codes";

export const sections: MenuSection[] = [
  {
    name: "Solutions",
    groups: [
      ["For individuals", [
        [Camera,"Creators","/customers/creators"], [Aperture,"Photographers","/blog/qr-code-ideas-for-photographers"],
        [Music2,"Musicians","/blog/qr-code-ideas-for-musicians"], [Video,"YouTubers","/blog/link-in-bio-for-youtube"]
      ]],
      ["For businesses", [
        [Store,"Small businesses","/customers/small-business"], [Megaphone,"Brands","/customers/brands"],
        [BriefcaseBusiness,"Agencies","/customers/agencies"], [Utensils,"Restaurants","/qr-code/for-restaurant"]
      ]],
      ["For groups", [
        [Users,"Communities","/customers/communities"], [Ticket,"Events & venues","/customers/events"],
        [GraduationCap,"Schools","/blog/qr-code-ideas-for-schools"], [Heart,"Charities","/blog/qr-code-ideas-for-charities"]
      ]]
    ],
    feature: ["See Kompi in action", "Explore four example Cards, from a photo portfolio to a DJ’s tip jar.", "/#examples", "Browse examples", "portraits"],
    all: ["Explore all solutions","/customers"]
  },
  {
    name: "Features",
    highlights: [
      [ContactRound,"Link in bio",cards,"Your links, work and shop on a Card"],
      [ShoppingBag,"Digital products",shop,"Sell downloads and private links"],
      [QrCode,"QR codes",qr,"Take people from print to a page"],
      [ChartNoAxesColumn,"Analytics",metrics,"See what people visit and click"]
    ],
    groups: [
      ["Create & share", [
        [Link2,"Short links",links], [ScanLine,"Dynamic QR codes","/qr-code/dynamic"],
        [ContactRound,"Kompi Cards",cards], [Palette,"Card designer","/#cards"]
      ]],
      ["Sell & earn", [
        [Download,"Digital downloads",shop+"#downloads"], [CalendarDays,"Bookings","/features/bookings"],
        [LockIcon,"Paid links",shop+"#paid-links"], [Heart,"Tips",shop+"#tips"]
      ]],
      ["Grow & measure", [
        [Gift,"Email signups",shop+"#email"], [BarChart3,"Card analytics",metrics+"#cards"],
        [Tags,"UTM tracking","/tools/utm-builder"], [Radio,"QR tracking",metrics+"#scans"]
      ]]
    ],
    feature: ["Meet the Kompi Card", "Open Nico’s example Card to see a digital guide and a paid styling call side by side.", "/demo/cards/nico","Explore the Card", "nico"],
    all: ["See all features","/features"]
  },
  {
    name: "Free tools",
    groups: [
      ["Links & QR codes", [
        [QrCode,"Free QR generator","/free-qr-code-generator"], [MessageCircle,"WhatsApp links","/tools/whatsapp-link-generator"],
        [Tags,"UTM builder","/tools/utm-builder"], [Mail,"Email QR codes","/qr-code/email"]
      ]],
      ["Social media", [
        [AtSign,"Username ideas","/tools/username-generator"], [Wand2,"Instagram bio","/tools/instagram-bio-generator"],
        [Video,"TikTok captions","/tools/tiktok-caption-generator"], [Hash,"Hashtag generator","/tools/hashtag-generator"]
      ]],
      ["Design & business", [
        [Palette,"Colour palettes","/tools/color-palette-generator"],[Image,"Extract brand colours","/tools/brand-color-extractor"],
        [FileText,"Image to PDF","/tools/image-to-pdf"],[Percent,"Profit margin","/tools/profit-margin-calculator"]
      ]]
    ],
    feature: ["Make a QR code", "Add a web address and download a QR code for your next print run.", "/free-qr-code-generator", "Try it free", "code"],
    all: ["See all free tools","/tools"]
  },
  {
    name: "Resources",
    groups: [
      ["Learn", [
        [PanelTop,"Link in bio guides",bioHub],[QrCode,"QR code ideas",qrHub],
        [Tags,"Campaign tracking","/blog/utm"],[BookOpen,"All articles","/blog"]
      ]],
      ["Get inspired", [
        [Grid2X2,"Card examples","/#examples"], [Globe,"Bio page or website?","/blog/link-in-bio-vs-website"],
        [ScanLine,"Print checklist","/blog/qr-code-generator-that-people-actually-scan"],[Share2,"Instagram links","/blog/link-in-bio-for-instagram"]
      ]],
      ["Get started", [
        [CircleHelp,"Help & support","/support"], [Boxes,"Feature directory","/features"],
        [Wallet,"Plans & limits","/pricing"],[MessageCircle,"Common questions","/#faq"]
      ]]
    ],
    feature: ["Inside a creator’s Card", "See how a photographer pairs a portfolio with a free checklist.", "/demo/cards/theo", "Open Theo’s Card", "theo"],
    all: ["Browse the journal","/blog"]
  }
];
