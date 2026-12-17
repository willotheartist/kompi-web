import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Saira_Semi_Condensed } from "next/font/google";
import QRCode from "react-qr-code";
import { ArrowRight, ArrowDown, ArrowUpRight, Plus, Link2, Sparkles, Globe, Mail, Camera } from "lucide-react";
import { FooterCTA } from "@/components/footer-cta";
import { HomeMotion } from "@/components/marketing/home-motion";
import { CardFan, HomeAnchor, StudioHeader } from "@/components/marketing/home-studio";
import { appUrl } from "@/lib/urls";
import { PLANS, PLAN_LIMITS } from "@/lib/plan-limits";
import "@/components/marketing/home.css";
import "@/components/marketing/home-effects.css";

const type = Saira_Semi_Condensed({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"], display: "swap" });
export const metadata: Metadata = {
  title: { absolute: "Kompi — Cards, QR Codes & Short Links" },
  description: "Build a link in bio with Kompi Cards, design QR codes for print and track short links. Start free with one Card, five saved codes and twenty links.",
  alternates: { canonical: "https://kompi.app" },
};
const faqs = [
  ["What can I make with Kompi?", "Create a Kompi Card for your links and contact details, design and save QR codes, and turn long URLs into short links. Manage everything from your dashboard."],
  ["Can I start for free?", "Yes. Free includes one Kompi Card, five saved QR codes and twenty short links. You can also generate a direct QR code without an account. No card details needed."],
  ["Can I change a QR destination after printing?", "Yes, if you create a saved dynamic QR code. Update its destination in your dashboard and keep using the same printed code. A direct QR code stores its content in the image, so changing that content requires a new code."],
  ["What can I see in my analytics?", "See visits through your short links and dynamic QR destinations, plus views of your public Kompi Cards. A visit can come from a scan or a shared link. Repeat visits count too."],
  ["Where can I find more Kompi tools?", "Choose All tools from the menu for the full collection. The journal has guides to choosing and using them."],
  ["Can I cancel my subscription?", "You can manage or cancel your subscription through the billing portal in Settings. Your current paid plan remains available until the end of its billing period."],
];
const products = [
  { title: "Kompi Cards", label: "Link in bio", url: "/features/kompi-cards", action: "Explore cards", image: "/kompiimage18.png",
    copy: "Give people one place to book a session, shop your work or get in touch. Choose your colours, add a portrait and put your Card in your bio." },
  { title: "QR codes", label: "Print & packaging", url: "/qr-code-generator", action: "Make a QR code", image: "/solutions/solutions25.png",
    copy: "Print a code on the drinks menu. When the specials change, update the destination of your dynamic code and keep every menu on the table." },
  { title: "Short links", label: "Campaigns & tracking", url: "/features/url-shortener", action: "Explore links", image: "/kompifour.png",
    copy: "Turn a long booking URL into a short link you can read out loud. Share it in a group chat, track visits and point it to next season’s schedule." },
];
const guides = [
  ["Cards", "What belongs in your bio?", "/blog/link-in-bio-best-practices", "/kompiphoto.png"],
  ["QR codes", "Design a code people can scan", "/blog/qr-code-generator-that-people-actually-scan", "/tips/two.png"],
  ["Short links", "Make long links easier to share", "/blog/url-link-shortener-tool", "/kompiimage19.png"],
];

function LightTrails() {
  return <div className="kh-light" aria-hidden="true">
    <div className="kh-glow">
      <svg viewBox="0 0 1440 880" preserveAspectRatio="none" fill="none" strokeLinecap="round">
        <defs>
          <filter id="kh-soft" x="-50%" y="-60%" width="200%" height="220%" colorInterpolationFilters="sRGB"><feGaussianBlur stdDeviation="28"/></filter>
          <filter id="kh-glint" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.2"/></filter>
          <path id="kh-ray" d="M-140 844 Q430 -266 1160 -70 T1690 116"/>
          <path id="kh-river" d="M-260 474 Q412 192 -157 46 M855 -155 C562 40 424 160 733 427 S1163 908 929 1060 M1850 556 C1500 529 1040 148 1182 499 S735 690 226 962"/>
        </defs>
        <g filter="url(#kh-soft)">
          <use href="#kh-river" stroke="#ed204a" strokeWidth="178" opacity=".32"/>
          <use href="#kh-river" stroke="#ffb84f" strokeWidth="51" opacity=".76"/>
          <use href="#kh-ray" stroke="#ee3b35" strokeWidth="51" opacity=".4"/>
        </g>
        <g filter="url(#kh-glint)">
          <use href="#kh-ray" stroke="#fa803c" strokeWidth="17" opacity=".17"/>
          <use href="#kh-ray" stroke="#ffd375" strokeWidth="4" opacity=".8"/>
        </g>
      </svg>
    </div>
  </div>;
}

function Hero() {
  return <>
    <section className="kh-hero" aria-labelledby="kompi-title">
      <LightTrails/>
      <div className="kh-hero-inner">
        <div className="kh-kicker kh-meta">
          <span>(Kompi) ©{new Date().getFullYear()}</span>
          <span>Cards · QR codes · Short links</span>
          <a href={appUrl("/signup")}>Start for free</a>
        </div>
        <h1 id="kompi-title" aria-label="Kompi"><span>{"Kompi".split("").map((ch,i) => <span key={ch} style={{animationDelay: i*58+"ms"}}>{ch}</span>)}</span></h1>
        <div className="kh-stage">
          <div className="kh-intro">
            <h2>One link in bio.</h2>
            <p>Bring your work, socials and contact details together on a Kompi Card that feels like you.</p>
            <HomeAnchor href="#products" className="kh-jump">Explore products <ArrowDown size={17}/></HomeAnchor>
          </div>
          <CardFan/>
          <div className="kh-start">
            <p>Make a QR code for print, shorten a link and see what people click. All in one place.</p>
            <a href={appUrl("/signup")} className="kh-cta"><ArrowRight/><span>Try Kompi</span></a>
            <span className="kh-meta">No credit card needed</span>
          </div>
        </div>
      </div>
    </section>
    <div className="kh-tape" aria-hidden="true"><div>
      {[0,1].map(i => <div key={i}>{["Kompi Cards", "QR codes", "Short links", "Analytics", "Link in bio", "Custom colours"].map(word => <span key={word}>{word}<Sparkles strokeWidth={1.45}/></span>)}</div>)}
    </div></div>
  </>;
}

function ProductArt({ index }: { index: number }) {
  return <div className={`kh-art kh-art-${index}`}>
    <Image src={products[index].image} fill alt="" sizes="(max-width: 760px) 94vw, 620px"/>
    {index === 0 && <div className="kh-bio" aria-hidden="true">
      <strong>Nico Cruz</strong><span>Stylist / London</span>
      <div>Summer edit <Camera size={17}/></div><div>Shop the looks <Globe size={17}/></div><div>Book a fitting <Mail size={17}/></div>
    </div>}
    {index === 1 && <div className="kh-sticker">
      <QRCode value="https://kompi.app/qr-code-generator" size={164} aria-label="Scan to open Kompi’s QR code generator" bgColor="#f0dd8d" fgColor="#36060b"/>
      <span>Scan to try Kompi</span>
    </div>}
    {index === 2 && <div className="kh-url" aria-label="Sample short link"><Link2 size={26}/>kompi.app/r/tennis<ArrowUpRight size={24}/></div>}
  </div>;
}

function Products() {
  return <section id="products" className="kh-wrap kh-block">
    <div className="kh-meta">(02) Products</div>
    <div className="kh-row"><h2>Sharing tools</h2><Link className="kh-cta" href="/tools"><ArrowRight/><span>All tools</span></Link></div>
    <div className="kh-stack">
      {products.map(({title,label,url,action,copy}, i) =>
        <article key={url} className="kh-product">
          <ProductArt index={i}/>
          <div className="kh-details">
            <span className="kh-index kh-meta">0{i+1} / 03</span>
            <h3>{title}</h3><span className="kh-meta">{label}</span>
            <p>{copy}</p>
            <Link href={url} className="kh-open"><ArrowUpRight/>{action}</Link>
          </div>
        </article>
      )}
    </div>
  </section>;
}

function Pricing() {
  return <section id="pricing" className="kh-wrap kh-block">
    <div className="kh-meta">(03) Pricing</div>
    <div className="kh-row"><h2>Pick a plan</h2><Link href="/pricing" className="kh-cta"><ArrowRight/><span>Compare plans</span></Link></div>
    <div className="kh-plans">
      {PLANS.map(({id,name,price}) => {
        const limits = PLAN_LIMITS[id];
        return <a key={id} className="kh-plan" href={appUrl(id === "FREE" ? "/signup" : "/signup?callbackUrl=" + encodeURIComponent("/dashboard/settings/billing"))}>
          <h3>{name}</h3>
          <p>{limits.kCards} {limits.kCards === 1 ? "Card" : "Cards"} · {limits.krCodes.toLocaleString("en-GB")} saved QR codes · {limits.links.toLocaleString("en-GB")} links</p>
          <div>£{price ? price.toFixed(2) : 0}<span> / mo</span></div>
          <ArrowUpRight aria-hidden="true"/>
        </a>;
      })}
    </div>
    <p className="kh-help">Paid plans include Card views, link visits and editable destinations. <Link href="/qr-code/dynamic">How dynamic QR codes work <ArrowUpRight size={16}/></Link></p>
  </section>;
}

export default function HomePage() {
  const free = PLAN_LIMITS.FREE;
  const statement = "Give people one place to find your work. Share it in your bio, print it on a postcard or send it in a text.";
  return <div className={`kh ${type.className}`} id="hero">
    <StudioHeader/>
    <main>
      <Hero/>
      <section id="features" className="kh-wrap kh-block kh-about">
        <div className="kh-meta">(01) About Kompi</div>
        <h2>{statement.split(" ").map((word,i) => <span key={i}>{word} </span>)}</h2>
        <div className="kh-numbers">
          {[[free.kCards, "Kompi Card"],[free.krCodes, "Saved QR codes"],[free.links, "Short links"],["£0","Per month"]].map(([value,label]) =>
            <div key={label}><strong>{value}</strong><span className="kh-meta">{label}</span></div>)}
        </div>
      </section>
      <Products/>
      <Pricing/>
      <section id="faq" className="kh-wrap kh-block">
        <div className="kh-meta">(04) FAQs</div>
        <div className="kh-row"><h2>Good to know</h2><Link className="kh-cta" href="/support"><ArrowRight/><span>Get support</span></Link></div>
        <div className="kh-faq">{faqs.map(([question,answer]) => <details key={question}>
          <summary>{question}<Plus/></summary><p>{answer}</p>
        </details>)}</div>
      </section>
      <section className="kh-wrap kh-block kh-guides" id="journal">
        <div className="kh-meta">(05) Journal</div>
        <div className="kh-row"><h2>Field notes</h2><Link className="kh-cta" href="/blog"><ArrowRight/><span>All articles</span></Link></div>
        <div className="kh-stories">{guides.map(([label,title,url,image]) => <Link href={url} key={url} prefetch={false}>
          <div><Image src={image} fill alt="" sizes="(max-width: 680px) 92vw, 370px"/></div>
          <span className="kh-meta">{label}</span>
          <h3>{title}<ArrowUpRight/></h3>
        </Link>)}</div>
      </section>
      <section className="kh-end">
        <h2>Make your<br/>Kompi Card</h2>
        <a href={appUrl("/signup")} className="kh-cta"><ArrowRight/><span>Start for free</span></a>
      </section>
    </main>
    <FooterCTA theme="dark" hideCta/>
    <HomeMotion/>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "WebSite", name: "Kompi", url: "https://kompi.app", description: "Kompi Cards, QR codes and short links in one workspace." }) }}/>
  </div>;
}
