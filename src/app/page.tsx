import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Instrument_Serif } from "next/font/google";
import QRCode from "react-qr-code";
import { ArrowRight, ArrowUpRight, Plus, Link2 } from "lucide-react";
import { FooterCTA } from "@/components/footer-cta";
import { HomeMotion } from "@/components/marketing/home-motion";
import { CreatorGallery, HandleForm, StudioHeader, StyleDemo } from "@/components/marketing/home-studio";
import { appUrl } from "@/lib/urls";
import { PLANS, PLAN_LIMITS } from "@/lib/plan-limits";
import "@/components/marketing/home.css";
import "@/components/marketing/home-effects.css";

const display = Instrument_Serif({ weight: "400", subsets: ["latin"], variable: "--kh-display", display: "swap" });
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
  ["Where can I find more Kompi tools?", "Choose Free tools in the menu for the full collection. The journal has guides to choosing and using them."],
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
        <h1 id="kh-title">Your world,<br/><span>in one link.</span></h1>
        <p>Build a link in bio for your work, your socials and your shop. Share your Kompi Card anywhere and see what people click.</p>
        <HandleForm id="kh-hero-message"/>
      </div>
      <CreatorGallery hero/>
    </div>
  </section>;
}

const products = [
  {id:"cards", title:<>Make your bio<br/>feel like you.</>, text:"Pick a colour, add a photo and put your most important links up front. Try the colours on Nico’s Card to see how it works.", url:"/features/kompi-cards", action:"Explore Kompi Cards"},
  {id:"codes", title:<>Take it off<br/>the screen.</>, text:"Print a QR code on a poster, menu or product label. When plans change, update the destination of a dynamic code without printing it again.", url:"/qr-code-generator",action:"Create a QR code"},
  {id:"links", title:<>Short link.<br/>Big match.</>, text:"Turn a long booking URL into a link that fits on a flyer. Point it to the next event and track how many visits it brings in.", url:"/features/url-shortener",action:"Explore short links"},
];

function Products() {
  return <div id="products">{products.map(({id,title,text,url,action},i) =>
    <section key={id} id={id} className={"kh-section kh-" + id}>
      <div className="kh-wrap kh-split">
        <div className="kh-copy">
          <h2>{title}</h2><p>{text}</p>
          <Link className="kh-cta" href={url}>{action}<ArrowUpRight size={21}/></Link>
        </div>
        <div className="kh-art">
          {i === 0 ? <StyleDemo/> : <>
            <Image alt="" fill sizes="(max-width: 900px) 95vw, 640px" src={i === 1 ? "/solutions/solutions25.png" : "/kompifour.png"}/>
            {i === 1 ? <div className="kh-sticker">
              <QRCode value="https://kompi.app/qr-code-generator" size={180} aria-label="Scan to open Kompi’s QR generator" bgColor="#ffe16a" fgColor="#171717"/>
              <span>Try Kompi</span>
            </div> : <div className="kh-url" aria-label="Sample link"><Link2/>kompi.app/r/tennis<ArrowUpRight/></div>}
          </>}
        </div>
      </div>
    </section>
  )}</div>;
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
  return <div className={`kh ${display.variable}`} id="hero">
    <StudioHeader/>
    <main>
      <Hero/>
      <Products/>
      <section className="kh-wrap kh-block" id="examples">
        <div className="kh-row">
          <h2>Find your style.</h2>
          <Link href="/customers" className="kh-cta"><ArrowRight/><span>Explore use cases</span></Link>
        </div>
        <CreatorGallery/>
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
        <h2>Make it yours.</h2>
        <HandleForm id="kh-bottom-message"/>
      </section>
    </main>
    <FooterCTA theme="dark" hideCta/>
    <HomeMotion/>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "WebSite", name: "Kompi", url: "https://kompi.app", description: "Kompi Cards, QR codes and short links in one workspace." }) }}/>
  </div>;
}
