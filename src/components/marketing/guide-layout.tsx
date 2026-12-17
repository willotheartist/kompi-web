import Link from "next/link";
import { ArrowUpRight, ChevronRight } from "lucide-react";
import { FooterCTA } from "@/components/footer-cta";
import { editorial, entries, topicIds, topics, type Topic } from "@/lib/guides";
import "./guide.css";

const site="https://kompi.app";
export function Trail({items}:{items:[string,string][]}){
  const all=[["Kompi","/"],...items];
  return <>
    <nav className="kg-trail" aria-label="Breadcrumb">{all.map(([name,url],i)=>
      i===all.length-1?<span key={url} aria-current="page">{name}</span>:
      <Link key={url} href={url}>{name}<ChevronRight size={15}/></Link>)}</nav>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({
      "@context":"https://schema.org","@type":"BreadcrumbList",
      itemListElement:all.map(([name,url],i)=>({"@type":"ListItem",position:i+1,name,item:new URL(url,site).href}))
    }).replace(/</g,"\\u003c")}}/>
  </>;
}
export function Related({links}:{links:string[][]}){
  return <div className="kg-links">{links.map(([title,href])=><Link key={href} href={href} prefetch={false}>{title}<ArrowUpRight size={20}/></Link>)}</div>
}
export function GuideHub({topic}:{topic?: Topic}){
  const t=topic&&topics[topic];
  const list=entries.filter(e=>e.topic===topic);
  const groups=Array.from(new Set(list.map(e=>e.group)));
  const editorials=editorial.filter(([, ,category])=>!topic||category===topic);
  return <><main className="kg">
    <div className="kg-wrap">
      <Trail items={t?[["Journal","/blog"],[t.name,"/blog/"+t.slug]]:[["Journal","/blog"]]}/>
      <h1>{topic==="qr"?"QR code ideas by industry":t?t.name+" guides":"The Kompi journal"}</h1>
      <p className="kg-lede">{t?.intro||"Choose a destination, share it with a link or a printed code, then see which placement helped. Start with a guide for the job you have in mind."}</p>
      {t&&<Link className="kg-pill" href={t.link}>{t.action}<ArrowUpRight size={19}/></Link>}
      <div className="kg-topics">{topicIds.map(id=><Link key={id} aria-current={id===topic?"page":undefined} href={"/blog/"+topics[id].slug}>
        <ArrowUpRight/><h2>{topics[id].name}</h2><p>{topics[id].intro}</p>
      </Link>)}</div>
      {t&&<nav aria-label="Jump to a category" className="kg-index">{groups.map((group,i)=><a key={group} href={"#group-"+i}>{group}</a>)}</nav>}
      {groups.map((group,i)=><section key={group} id={"group-"+i}><h2>{group}</h2>
        <Related links={list.filter(e=>e.group===group).map(e=>[e.topic==="qr"?e.subject:e.title,"/blog/"+e.slug])}/>
      </section>)}
      {!t&&<section><h2>Where to start</h2><Related links={[
        ["Build your first bio page","/blog/link-in-bio"],["Track an Instagram link","/blog/utm-builder-instagram"],
        ["QR codes for a restaurant","/blog/qr-code-ideas-for-restaurants"],["Compare a Card with a website","/blog/link-in-bio-vs-website"],
        ["Sell a digital product","/features/digital-products"],["Understand clicks and visits","/features/analytics"]
      ]}/></section>}
      <section><h2>From the editors</h2><Related links={editorials.map(([title,label])=>[label,"/blog/"+title])}/></section>
    </div>
  </main><FooterCTA/></>;
}
