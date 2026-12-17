import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { storeFeePercent } from "@/lib/store";
import QRCode from "react-qr-code";
import { ArrowRight, ArrowUpRight, Plus, Link2, ContactRound, ShoppingBag, ChartNoAxesColumn, QrCode } from "lucide-react";
import { FooterCTA } from "@/components/footer-cta";
import { CloudLine } from "@/components/marketing/cloud-line";
import { HomeMotion } from "@/components/marketing/home-motion";
import { HomeAnchor, HandleForm, StudioHeader } from "@/components/marketing/home-studio";
import { appUrl } from "@/lib/urls";
import { PLANS, PLAN_LIMITS } from "@/lib/plan-limits";
import "@/components/marketing/home.css";
import "@/components/marketing/home-effects.css";

import { HeroCard, CardEditor, CardGallery } from "@/components/marketing/showcase-card";
import { ShopDemo, AnalyticsDemo, QRDemo, LinkDemo } from "@/components/marketing/home-tools";
export const metadata: Metadata = {
  title: { absolute: "Kompi — Link in Bio, Digital Store, QR Codes & Short Links" },
  description: "Build a link in bio, sell downloads and take bookings with a Kompi Card. Create QR codes and short links, then track clicks, traffic sources and signups.",
  alternates: { canonical: "https://kompi.app" },
};
const faqs = [
  ["What can I make with Kompi?", "Create a Kompi Card for your links and contact details, design and save QR codes, and turn long URLs into short links. Manage everything from your dashboard."],
  ["What can I sell on my Card?", "Sell downloads, book paid sessions, put a private link behind a one-time payment or accept tips. You can also offer a free download in exchange for an email address."],
  ["How do payments work?", `Connect Stripe to accept payments. Kompi charges a ${storeFeePercent("FREE")}% platform fee on the Free plan and ${storeFeePercent("STARTER")}% on paid plans. Stripe’s payment processing fees apply separately.`],
  ["Can I start for free?", "Yes. Free includes one Kompi Card, five saved QR codes and twenty short links. You can also generate a direct QR code without an account. No card details needed."],
  ["Can I change a QR destination after printing?", "Yes, if you create a saved dynamic QR code. Update its destination in your dashboard and keep using the same printed code. A direct QR code stores its content in the image, so changing that content requires a new code."],
  ["What can I see in my analytics?", "Compare Card views, short link clicks, subscribers and messages over time. Break traffic down by campaign, country, device or referrer. A visit to a dynamic QR destination can come from a scan or a shared link, and repeat visits count."],
  ["How do I shorten a link?", "Paste a destination into the short link builder and choose an available code. You can give each channel a different short link to compare clicks, even if all of them lead to the same page."],
  ["Can I cancel my subscription?", "You can manage or cancel your subscription through the billing portal in Settings. Your current paid plan remains available until the end of its billing period."],
];

const guides = [
  ["Cards", "What belongs in your bio?", "/blog/link-in-bio-best-practices", "/kompiphoto.png"],
  ["QR codes", "Design a code people can scan", "/blog/qr-code-generator-that-people-actually-scan", "/tips/two.png"],
  ["Short links", "Make long links easier to share", "/blog/url-link-shortener-tool", "/kompiimage19.png"],
];


function Hero() {
  return <section className="kh-hero" aria-labelledby="kh-title">
    <div className="kh-wrap kh-split">
      <div className="kh-intro">
        <h1 id="kh-title">Your links.<br/>Your shop.<br/><CloudLine before="One" word="Card."/></h1>
        <p>Build a Kompi Card for your link in bio. Sell digital products, take bookings and collect emails. Share QR codes and short links, then track clicks in one dashboard.</p>
        <HandleForm id="kh-hero-message"/>
      </div>
      <div className="ks-stage">
        <HeroCard/>
        <HomeAnchor className="ks-ticket" href="#codes" aria-label="Try the QR code generator">
          <QRCode value="https://kompi.app/qr-code-generator" level="M" size={116} fgColor="#171717" bgColor="#ffe16a"/>
          <span>Make a QR code <ArrowUpRight size={16}/></span>
        </HomeAnchor>
        <HomeAnchor className="ks-snapshot" href="#analytics">
          <span>Link clicks <ArrowUpRight size={20}/></span>
          <b>2,481</b>
          <svg viewBox="0 0 167 43" fill="none" aria-hidden="true"><path d="M2 37 18 33 27 24 39 34 49 30 62 32 80 15 91 24 103 16 113 13 123 19 135 7 150 13 164 3" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/></svg>
          <small>Sample analytics</small>
        </HomeAnchor>
      </div>
    </div>
    <nav className="kh-wrap ks-shortcuts" aria-label="Explore Kompi">
      <HomeAnchor href="#cards"><ContactRound/>Kompi Cards</HomeAnchor>
      <HomeAnchor href="#store"><ShoppingBag/>Sell products</HomeAnchor>
      <HomeAnchor href="#analytics"><ChartNoAxesColumn/>Analytics</HomeAnchor>
      <HomeAnchor href="#codes"><QrCode/>QR codes</HomeAnchor>
      <HomeAnchor href="#links"><Link2/>Short links</HomeAnchor>
    </nav>
  </section>;
}

function Pricing() {
  return <section id="pricing" className="kh-wrap kh-block">
    <div className="kh-row"><h2>Start free. Grow from there.</h2><Link href="/pricing" className="kh-cta"><ArrowRight/><span>Compare plans</span></Link></div>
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
  return <div className="kh" id="hero">
    <StudioHeader/>
    <main>
      <Hero/>
      <section className="kh-section kh-cards" id="cards"><CardEditor/></section>
      <ShopDemo/>
      <AnalyticsDemo/>
      <QRDemo/>
      <LinkDemo/>
      <section className="kh-wrap kh-block" id="examples">
        <div className="kh-row">
          <h2>Explore example Cards.</h2>
          <Link href="/customers" className="kh-cta"><ArrowRight/><span>Explore use cases</span></Link>
        </div>
        <CardGallery/>
      </section>
      <Pricing/>
      <section id="faq" className="kh-wrap kh-block">
        <div className="kh-row"><h2>Questions, answered.</h2><Link className="kh-cta" href="/support"><ArrowRight/><span>Get support</span></Link></div>
        <div className="kh-faq">{faqs.map(([question,answer]) => <details key={question}>
          <summary>{question}<Plus/></summary><p>{answer}</p>
        </details>)}</div>
      </section>
      <section className="kh-wrap kh-block kh-guides" id="journal">
        <div className="kh-row"><h2>The Kompi journal</h2><Link className="kh-cta" href="/blog"><ArrowRight/><span>All articles</span></Link></div>
        <div className="kh-stories">{guides.map(([label,title,url,image]) => <Link href={url} key={url} prefetch={false}>
          <div><Image src={image} fill alt="" sizes="(max-width: 680px) 92vw, 370px"/></div>
          <span className="kh-label">{label}</span>
          <h3>{title}<ArrowUpRight/></h3>
        </Link>)}</div>
      </section>
      <section className="kh-end">
        <h2><CloudLine before="Get your" word="Card."/></h2>
        <HandleForm id="kh-bottom-message"/>
      </section>
    </main>
    <FooterCTA theme="dark" hideCta/>
    <HomeMotion/>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "WebSite", name: "Kompi", url: "https://kompi.app", description: "Kompi Cards, QR codes and short links in one workspace." }) }}/>
  </div>;
}
