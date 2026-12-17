"use client";
import { useRef, useState } from "react";
import QRCode from "react-qr-code";
import { Check, Copy, Download } from "lucide-react";

type Props = { qr?: boolean; source: string; medium: string; campaign: string; labels: string[]; caption?: string };
const clean = (s:string)=>s.trim().toLowerCase().replace(/[^a-z0-9]+/g,"_").replace(/^_|_$/g,"");

export function GuideBuilder({ qr=false, source, medium, campaign, labels, caption }:Props) {
  const [destination,setDestination] = useState("");
  const [name,setName] = useState(campaign);
  const [choice,setChoice] = useState(0);
  const [tag,setTag] = useState(!qr);
  const [message,setMessage] = useState("");
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  let result = "";
  const target = destination.trim();
  try {
    const url = new URL(target);
    if (["http:","https:"].includes(url.protocol) && !url.username && !url.password && (!tag || clean(name))) {
      if(tag) for(const [k,v] of Object.entries({source,medium,campaign:clean(name),content:clean(labels[choice])})) {
        url.searchParams.set("utm_"+k,v);
      }
      result = tag ? url.href : target;
    }
  } catch { /* Show the validation message under the field. */ }
  const usable = !!result && (!qr || new TextEncoder().encode(result).length < 900);
  async function copy() {
    if (!usable) {input.current?.focus();return;}
    try {await navigator.clipboard.writeText(result);setMessage("Link copied");}
    catch {setMessage("Select the address above to copy it manually.");}
  }
  function download(){
    const svg=box.current?.querySelector("svg");
    if(!svg || !usable)return;
    const file = svg.cloneNode(true) as SVGSVGElement;
    const size=file.viewBox.baseVal.width || svg.viewBox.baseVal.width;
    file.setAttribute("viewBox",[-4,-4,size+8,size+8].join(" "));
    file.setAttribute("width","1024");file.setAttribute("height","1024");
    const background = document.createElementNS("http://www.w3.org/2000/svg","rect");
    for(const [key,val] of Object.entries({x:-4,y:-4,width:size+8,height:size+8,fill:"white"}))background.setAttribute(key,String(val));
    file.prepend(background);
    const href = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(file)],{type:"image/svg+xml"}));
    const a=document.createElement("a");a.href=href;a.download="kompi-"+clean(labels[choice])+".svg";a.click();
    setTimeout(()=>URL.revokeObjectURL(href),1500);
    setMessage("SVG ready. Scan a printed proof before making copies.");
  }
  return <div className="kg-builder" onChange={()=>setMessage("")}>
    <h2>{qr?"Make a direct QR code":"Build this campaign link"}</h2>
    <label>Destination URL<input type="url" ref={input} value={destination} onChange={e=>setDestination(e.target.value)} placeholder="https://yourwebsite.com/page"/></label>
    {qr&&<label className="kg-check"><input type="checkbox" checked={tag} onChange={e=>setTag(e.target.checked)}/>Add UTM tags for a public website</label>}
    {tag&&<>
      <label>Campaign<input value={name} maxLength={90} onChange={e=>setName(e.target.value)}/></label>
      <div className="kg-options">{labels.map((label,i)=><button type="button" key={label} onClick={()=>{setChoice(i);setMessage("")}} aria-pressed={choice===i}>{label.replaceAll("_"," ")}</button>)}</div>
    </>}
    {target&&!usable&&<p role="alert">{!result?"Enter a full HTTP or HTTPS URL and a campaign name using letters or numbers.":"This link is too long for a print-friendly code. Shorten it first."}</p>}
    {usable&&<output>{result}</output>}
    {qr&&usable&&<div ref={box} className="kg-qr"><QRCode size={184} value={result} level="M"/><strong>{caption}</strong></div>}
    <div className="kg-buttons">
      {qr&&<button disabled={!usable} onClick={download}><Download size={17}/>Download SVG</button>}
      <button onClick={copy} disabled={!usable}><Copy size={17}/>Copy link</button>
    </div>
    <small role="status">{message ? <><Check size={15}/>{message}</> : qr?"Direct codes encode the address as printed. Use a dynamic code if you need to replace it later.":"The link keeps existing parameters and replaces the four campaign labels shown here."}</small>
  </div>;
}
