import { ArrowUpRight } from "lucide-react";
import { appUrl } from "@/lib/urls";
import { FooterCTA } from "@/components/footer-cta";
import { AnalyticsDemo, ShopDemo } from "./home-tools";
import { Trail, Related } from "./guide-layout";
import "./home.css";
import "./home-effects.css";
import "./showcase-card.css";

export function FeatureStory({ title, path, intro, action, sections, links, demo }:{
  title:string;path:string;intro:string;action:string;sections:string[][];links:string[][];demo:"shop"|"analytics"|"booking";
}){
  return <>
    <main>
      <div className="kg"><div className="kg-wrap">
        <Trail items={[["Features","/features"],[title,path]]}/>
        <h1>{title}</h1><p className="kg-lede">{intro}</p>
        <a className="kg-pill" href={appUrl(demo==="analytics"?"/signup?callbackUrl=%2Fanalytics":"/signup?callbackUrl=%2Fk-cards")}>{action} <ArrowUpRight size={20}/></a>
        <nav className="kg-index" aria-label="On this page">{sections.map(([key,label])=><a key={key} href={"#"+key}>{label}</a>)}</nav>
      </div></div>
      <div className="kh">{demo==="analytics"?<AnalyticsDemo/>:<ShopDemo initial={demo==="booking"?1:0}/>}</div>
      <div className="kg kg-compact"><div className="kg-wrap">
        {sections.map(([key,,heading,body,example])=><section className="kg-detail" key={key} id={key}><h2>{heading}</h2><div><p>{body}</p><p>{example}</p></div></section>)}
        <section><h2>Where to go next</h2><Related links={links}/></section>
      </div></div>
    </main>
    <FooterCTA/>
  </>;
}
