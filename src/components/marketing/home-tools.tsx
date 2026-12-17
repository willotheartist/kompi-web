"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import Image from "next/image";
import QRCode from "react-qr-code";
import { ArrowUpRight, Check, ChevronRight, Download, Link2, Copy, ArrowDown, CalendarDays, FileDown, Gift, Heart, Lock } from "lucide-react";
import { cardProductPrice } from "@/components/k-cards/CardProductsPanel";
import { appUrl } from "@/lib/urls";
import { storeFeePercent } from "@/lib/store";
import { offers, offerNames } from "./showcase-data";
import { ProductDetails } from "./showcase-card";
import { CloudLine } from "./cloud-line";
import "./home-tools.css";

const shopIcons = [FileDown, CalendarDays, Gift, Lock, Heart];

export function ShopDemo({ initial = 0 }: {initial?: number}) {
  const [index, setIndex] = useState(initial);
  const [open, setOpen] = useState(false);
  const item = offers[index];
  return <section className="kh-section ks-store" id="store">
    <div className="kh-wrap kh-split">
      <div className="kh-copy">
        <span className="ks-kicker">Products & payments</span>
        <h2><CloudLine word="Sell" after="straight"/><br/><span>from your bio.</span></h2>
        <p>Turn a follower into a customer without sending them to another shop. Add a product to your Card and connect Stripe to get paid.</p>
        <div className="ks-catalogue" role="group" aria-label="Explore product types">
          {offerNames.map((name,i)=>{
            const Icon = shopIcons[i];
            return <button key={name} onClick={()=>setIndex(i)} aria-pressed={i===index}>
              <Icon size={23}/>{name}{i===index ? <ArrowUpRight/> : <ChevronRight size={20}/>}
            </button>;
          })}
        </div>
      </div>
      <div className="kh-art">
        <article className="ks-offer" key={index} aria-live="polite">
          <div className="ks-cover"><Image src={item.coverImage!} fill sizes="(max-width: 760px) 90vw, 485px" alt=""/><span>Sample product</span></div>
          <div className="ks-offer-body">
            <div><h3>{item.title}</h3><strong>{cardProductPrice(item)}</strong></div>
            <p>{item.subtitle}</p>
            <button className="kh-cta" onClick={()=>setOpen(true)}>Preview {["download","booking","free offer","paid link","tip jar"][index]} <ArrowUpRight size={19}/></button>
          </div>
        </article>
        <p className="ks-fees">{storeFeePercent("FREE")}% Kompi fee on Free. {storeFeePercent("STARTER")}% on paid plans. Stripe fees apply.</p>
      </div>
    </div>
    {open && <div className="ks-render"><ProductDetails product={item} close={()=>setOpen(false)}/></div>}
  </section>;
}

const daily = [61,54,73,54,70,92,69,78,58,68,84,74,81,64,80,89,73,91,112,76,84,90,107,111,84,78,106,121,89,110];
const samples = Array.from({length:90},(_,i)=>{
  const clicks = i>=60 ? daily[i-60] : 25 + (i*19+i*i)%49 + Math.floor(i/4);
  return [clicks, Math.floor(clicks/9)+i%5, Math.floor(clicks/19)+i%3];
});
const metrics = ["Link clicks", "Subscribers", "Card messages"];
const breakdowns = [
  { label:"Source", names:["Instagram","Direct","YouTube"], parts:[.54,.29] },
  { label:"Device", names:["Mobile","Desktop","Tablet"], parts:[.74,.21] },
  { label:"Campaign", names:["Spring launch","Studio flyers","Newsletter"], parts:[.46,.35] },
  { label:"Country", names:["United Kingdom","United States","France"], parts:[.48,.39] },
];
const format = (n:number) => n.toLocaleString("en-GB");

export function AnalyticsDemo() {
  const [range,setRange]=useState(30);
  const [group,setGroup]=useState(0);
  const [metric,setMetric]=useState(0);
  const [day,setDay]=useState<number|null>(null);
  const period = samples.slice(-range);
  const totals = metrics.map((_,i)=>period.reduce((sum,d)=>sum+d[i],0));
  const breakdown = breakdowns[group];
  const first = Math.round(totals[0]*(breakdown.parts[0]+(range === 7 ? .05 : range === 90 ? -.03 : 0)));
  const second = Math.round(totals[0]*breakdown.parts[1]);
  const counts = [first,second,totals[0]-first-second];
  const values=period.map(row=>row[metric]);
  const max=Math.max(...values);
  const points=values.map((n,i)=>[i/(range-1)*480,134-124*n/max]);
  const path=points.map(([x,y],i)=>(i?"L":"M")+x+" "+y).join(" ");
  const cursor=day===null?range-1:Math.min(day,range-1);
  return <section className="kh-section ks-analytics" id="analytics">
    <div className="kh-wrap kh-split">
      <div className="kh-copy">
        <span className="ks-kicker">Analytics</span>
        <h2><span>What made</span><br/><CloudLine before="them" word="click?"/></h2>
        <p>Compare the link in your Instagram bio with the QR code on a flyer. Track clicks, Card views, new subscribers and messages over 7, 30 or 90 days.</p>
        <p>Find your best traffic sources, see which devices people use and compare campaigns before you run the next one.</p>
        <a className="kh-cta" href={appUrl("/signup?callbackUrl=%2Fanalytics")}>Start tracking <ArrowUpRight size={19}/></a>
      </div>
      <div className="kh-art">
        <div className="ks-stats">
          <div className="ks-stat-top"><strong>Sample analytics</strong>
            <div role="group" aria-label="Time range">{[7,30,90].map(n=><button key={n} aria-pressed={range===n} onClick={()=>{setDay(null);setRange(n)}}>{n}d</button>)}</div>
          </div>
          <div className="ks-totals" role="group" aria-label="Chart metric">
            {metrics.map((m,i)=><button key={m} aria-pressed={metric===i} onClick={()=>setMetric(i)}><span>{m}</span><b>{format(totals[i])}</b></button>)}
          </div>
          <div className="ks-chart">
            <svg viewBox="0 0 480 134" preserveAspectRatio="none" aria-hidden="true">
              <defs><linearGradient id="ks-fill" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#6986ee" stopOpacity=".56"/><stop offset="100%" stopColor="#6986ee" stopOpacity=".02"/></linearGradient></defs>
              {[14,54,94,134].map(y=><path key={y} d={"M0 "+y+"h480"} stroke="#e5e5e5" strokeDasharray="4 4"/>)}
              <path d={path+" L480 134 H0Z"} fill="url(#ks-fill)"/>
              <path d={path} fill="none" stroke="#3859ce" strokeWidth={range===90?2.4:3.6} strokeLinejoin="round"/>
              <path d={"M"+points[cursor][0]+" 0v134"} stroke="#3859ce" strokeDasharray="4 4"/>
              <circle cx={points[cursor][0]} cy={points[cursor][1]} r={5} stroke="white" strokeWidth="2" fill="#3859ce"/>
            </svg>
            <input type="range" min={0} max={range-1} value={cursor} aria-label="Explore daily values" aria-valuetext={"Day "+(cursor+1)+", "+values[cursor]+" "+metrics[metric]} onChange={e=>setDay(+e.target.value)}
              onPointerMove={e=>{if(e.pointerType==="mouse"){const box=e.currentTarget.getBoundingClientRect();setDay(Math.max(0,Math.round((e.clientX-box.left)/box.width*(range-1))));}}}/>
          </div>
          <div className="ks-axis"><span>Last {range} days</span><b>Day {cursor+1} · {values[cursor]} {metrics[metric].toLowerCase()}</b></div>
          <div className="ks-measure" role="group" aria-label="Break down link clicks by">
            {breakdowns.map(({label},i)=><button key={label} aria-pressed={i===group} onClick={()=>setGroup(i)}>{label}</button>)}
          </div>
          <div className="ks-bars" aria-label="Link clicks" aria-live="polite">
            {breakdown.names.map((n,i)=><div key={n}><i style={{width:counts[i]/totals[0]*100+"%"}}/><span>{n}</span><b>{format(counts[i])} clicks</b></div>)}
          </div>
        </div>
      </div>
    </div>
  </section>;
}

function webURL(value: string) {
  try {
    const url = new URL(value.trim());
    if ((url.protocol === "https:" || url.protocol === "http:") && !url.username && !url.password) return url;
  } catch { /* incomplete while typing */ }
  return null;
}

const inks = [["Black","#171717"],["Navy","#203983"],["Plum","#712454"],["Forest","#164824"]];

export function QRDemo(){
  const [value,setValue]=useState("https://kompi.app");
  const [ink,setInk]=useState(0);
  const url=webURL(value);
  const valid=url&&url.href.length<=500;
  const preview=useRef<HTMLDivElement>(null);
  function download() {
    const svg=preview.current?.querySelector("svg");
    if (!svg || !valid) return;
    // Preserve the quiet zone in the downloaded file as well as on screen.
    const side=svg.viewBox.baseVal.width;
    const size=side+8;
    const output=svg.cloneNode(true) as SVGSVGElement;
    output.setAttribute("viewBox", "-4 -4 "+size+" "+size);
    output.setAttribute("width","1024");
    output.setAttribute("height","1024");
    output.setAttribute("xmlns","http://www.w3.org/2000/svg");
    const background=document.createElementNS("http://www.w3.org/2000/svg","rect");
    for(const [attr,val] of Object.entries({x:"-4",y:"-4",width:String(size),height:String(size),fill:"white"}))background.setAttribute(attr,val);
    output.prepend(background);
    const file=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(output)],{type:"image/svg+xml"}));
    const a=document.createElement("a");
    a.href=file;
    a.download="kompi-qr.svg";
    a.click();
    window.setTimeout(()=>URL.revokeObjectURL(file),5000);
  }
  return <section id="codes" className="kh-section kh-codes">
    <div className="kh-wrap kh-split">
      <div className="kh-copy">
        <span className="ks-kicker">QR code generator</span>
        <h2><span>From print</span><br/><CloudLine before="to your" word="page."/></h2>
        <p>Put a menu, a booking page or your Kompi Card on a poster. Paste a URL and download a print-ready SVG for free.</p>
        <p>Need to change the destination later? Create a dynamic code in Kompi to edit the link and measure visits after printing.</p>
        <Link className="kh-cta" href="/qr-code-generator">Open the full generator <ArrowUpRight size={19}/></Link>
      </div>
      <div className="kh-art">
        <div className="ks-panel ks-qr">
          <label>Destination URL<input type="url" value={value} maxLength={500} placeholder="https://yourwebsite.com" spellCheck={false} aria-invalid={!valid} aria-describedby="ks-qr-hint" onChange={e=>setValue(e.target.value)}/></label>
          <div className="ks-scan" ref={preview}>{valid ? <QRCode value={url.href} size={216} level="M" fgColor={inks[ink][1]} bgColor="#ffffff" title="Your QR code"/> : <p>Enter an http or https URL up to 500 characters long.</p>}</div>
          <div className="ks-colours" role="group" aria-label="QR colour">{inks.map(([colour,hex],i)=><button key={hex} style={{background:hex,color:"white"}} aria-label={colour} aria-pressed={i===ink} onClick={()=>setInk(i)}>{ink===i&&<Check size={18}/>}</button>)}</div>
          <button className="kh-cta" onClick={download} disabled={!valid}><Download size={20}/>Download SVG</button>
          <small id="ks-qr-hint">Static QR code · Fixed destination · No tracking</small>
        </div>
      </div>
    </div>
  </section>;
}

const sources=["instagram","newsletter","flyer"];
export function LinkDemo(){
  const [destination,setDestination] = useState("https://example.com/shop/summer-collection");
  const [code,setCode]=useState("summer");
  const [source,setSource]=useState("instagram");
  const [copied,setCopied]=useState("");
  const url=webURL(destination);
  if(url)url.searchParams.set("utm_source",source);
  const valid=/^[a-zA-Z0-9][a-zA-Z0-9_-]{2,47}$/.test(code);
  const tagged=url?.href;
  async function copy() {
    if(!tagged)return;
    try { await navigator.clipboard.writeText(tagged); setCopied(tagged); }
    catch { setCopied("manual"); }
  }
  return <section className="kh-section kh-links" id="links">
    <div className="kh-wrap kh-split">
      <div className="kh-copy">
        <span className="ks-kicker">Link shortener</span>
        <h2><CloudLine before="Shorten" word="links."/><br/><span>Track clicks.</span></h2>
        <p>Give a long address a name people can remember. Use a different campaign link for each channel to see where clicks come from.</p>
        <p>Try a custom code and copy the tagged destination here. Sign up to check availability and publish a short link.</p>
        <a className="kh-cta" href={appUrl("/signup?callbackUrl=%2Flinks%2Fnew")}>Create a short link <ArrowUpRight size={19}/></a>
      </div>
      <div className="kh-art">
        <div className="ks-panel ks-link">
          <label>Long URL<input type="url" spellCheck={false} value={destination} aria-invalid={!tagged} onChange={e=>{setDestination(e.target.value);setCopied("")}} placeholder="https://yourwebsite.com"/></label>
          <div className="ks-presets" role="group" aria-label="Campaign source">{sources.map(s=><button key={s} onClick={()=>{setSource(s);setCopied("")}} aria-pressed={s===source}>{s}</button>)}</div>
          <div className="ks-tagged">{tagged || "Enter a full http or https URL."}</div>
          <button className="ks-copy-link" disabled={!tagged} onClick={copy}>{copied===tagged?<Check size={16}/>:<Copy size={16}/>}{copied===tagged?"Tagged URL copied":copied==="manual"?"Select and copy the URL above":"Copy tagged URL"}</button>
          <ArrowDown className="ks-down"/>
          <label>Custom code<input value={code} autoComplete="off" spellCheck={false} maxLength={48} aria-invalid={!valid} onChange={e=>setCode(e.target.value.replace(/\s+/g,"-"))}/></label>
          <div className="ks-short" aria-live="polite"><Link2/>{valid && tagged ? "kompi.app/r/"+code : "Preview unavailable"}</div>
          <small>{valid?"Preview only. This short link hasn’t been created.":"Use 3–48 letters, numbers, hyphens or underscores. Start with a letter or number."}</small>
        </div>
      </div>
    </div>
  </section>;
}
