import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { FooterCTA } from "@/components/footer-cta";
import { GuideBuilder } from "@/components/marketing/guide-builder";
import { Related, Trail } from "@/components/marketing/guide-layout";
import { entries, guideDescription, topics } from "@/lib/guides";

type Props={params:Promise<{slug:string}>};
const site="https://kompi.app";
export function generateStaticParams(){return entries.map(({slug})=>({slug}));}
export async function generateMetadata({params}:Props):Promise<Metadata>{
  const {slug}=await params;
  const entry=entries.find(e=>e.slug===slug);
  if(!entry)return {};
  const url=site+"/blog/"+slug,description=guideDescription(entry);
  return {title:entry.title,description,alternates:{canonical:url},openGraph:{type:"article",title:entry.title,description,url,images:["/kompicollage.png"]}};
}

export default async function Guide({params}:Props){
  const {slug}=await params;
  const e=entries.find(g=>g.slug===slug);
  if(!e)notFound();
  const topic=topics[e.topic];
  const same=entries.filter(g=>g.topic===e.topic && g.group===e.group);
  const pos=same.findIndex(g=>g.slug===e.slug);
  const suggestions=same.slice(pos+1).concat(same.slice(0,pos)).slice(0,3);
  const schema={
    "@context":"https://schema.org","@type":"Article",headline:e.title,description:guideDescription(e),
    mainEntityOfPage:site+"/blog/"+slug,articleSection:topic.name,
    author:{"@type":"Organization",name:"Kompi",url:site},publisher:{"@type":"Organization",name:"Kompi",url:site}
  };
  return <><main className={"kg kg-"+e.topic}>
    <article className="kg-wrap">
      <Trail items={[["Journal","/blog"],[topic.name,"/blog/"+topic.slug],[e.title,"/blog/"+slug]]}/>
      <h1>{e.title}</h1>
      <p className="kg-lede">{e.answer}</p>
      <div className="kg-split">
        <div className="kg-prose">
          {e.topic==="qr"&&<>
            <h2>What to print</h2>
            <blockquote>{e.prompt}</blockquote>
            <dl><dt>First placement</dt><dd>{e.placement}</dd><dt>Comparison</dt><dd>{e.second}</dd>
              <dt>Example path</dt><dd>/{e.destination}</dd></dl>
            <h2>How to test this placement</h2><p>{e.test}</p>
            <p>{e.destination==="guest-wifi"?"The builder makes a web link to the instructions. Use the full QR designer for network credentials.":e.destination==="payment"?"Only use the public checkout option here. Verify the provider link before printing.":"For a public site you control, enable campaign tags and switch the placement before downloading the second code. The labels show up in compatible website analytics. A direct QR code does not send scan counts to Kompi."}</p>
            <Link href="/qr-code/dynamic">When to choose a dynamic QR code</Link>
          </>}
          {e.topic==="utm"&&<>
            <h2>Example campaign</h2>
            <dl><dt>utm_source</dt><dd>{e.source}</dd><dt>utm_medium</dt><dd>{e.medium}</dd><dt>utm_campaign</dt><dd>{e.campaign}</dd><dt>utm_content</dt><dd>{e.first} or {e.second}</dd></dl>
            <code>https://example.com/offer?utm_source={e.source}&amp;utm_medium={e.medium}&amp;utm_campaign={e.campaign}&amp;utm_content={e.first}</code>
            <h2>Before you publish</h2><p>{e.test}</p>
            <p>UTM labels are visible in the address. Use public campaign names and keep personal details out of the link. The destination needs compatible analytics to report the labels.</p>
            <Link href="/features/url-shortener">How to share a tagged URL as a short link</Link>
          </>}
          {e.topic==="bio"&&<>
            <h2>How to arrange the page</h2><p>{e.example}</p>
            <h2>What to check</h2><p>{e.test}</p>
            <p>On a Kompi Card you can combine external links with a product, a booking or a free download. Keep one main action high on the page and use the other options for visitors with a different goal.</p>
            <Link href="/features/analytics">How Kompi measures clicks</Link>
          </>}
          <div><Link className="kg-pill" href={topic.link}>{topic.action} <ArrowUpRight size={19}/></Link></div>
        </div>
        {e.topic==="bio"?<aside className="kg-sample">
          <h2>Example button order</h2>
          <ol>{[e.first,e.second,e.third].map(t=><li key={t}>{t}</li>)}</ol>
          <Link href={e.slug.endsWith("restaurants")?"/qr-code/for-restaurant":"/demo/cards/"+e.demo}>{e.slug.endsWith("restaurants")?"Explore QR menus":"Open a sample Kompi Card"} ↗</Link>
        </aside>:e.topic==="qr"?
          <GuideBuilder key={slug} qr source={e.destination.replaceAll("-","_")} medium="qr" campaign="print" labels={[e.placement,e.second]} caption={e.prompt}/>:
          <GuideBuilder key={slug} source={e.source} medium={e.medium} campaign={e.campaign} labels={[e.first,e.second]}/>}
      </div>
      <section><h2>{e.topic==="qr"?"More QR code ideas":e.topic==="utm"?"More UTM examples":"More link in bio guides"}</h2>
        <Related links={[...suggestions.map(g=>[g.title,"/blog/"+g.slug]),[e.topic==="qr"?"All QR code guides":"All "+topic.name+" guides","/blog/"+topic.slug]]}/>
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema).replace(/</g,"\\u003c")}}/>
    </article>
  </main><FooterCTA/></>;
}
