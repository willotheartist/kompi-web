"use client";

import type { CSSProperties, ReactNode } from "react";
import Image from "next/image";
import QRCode from "react-qr-code";
import { ArrowUpRight, ChartNoAxesColumn, Heart, Link2 } from "lucide-react";
import { cardProductPrice } from "@/components/k-cards/CardProductsPanel";
import { HomeAnchor } from "./home-studio";
import { colours, creators, demoPath, offers } from "./showcase-data";
import "./stack-folders.css";

// Where each item rests inside the folder, and where it fans out to when the folder opens.
// [restX, restY, restRotate, openX, openY, openRotate] at a 200px folder; wider folders scale the x values.
const fan = [
  [-34, 26, -10, -74, -78, -16],
  [-10, 12, -3, -26, -126, -6],
  [14, 16, 5, 28, -128, 6],
  [36, 28, 11, 76, -76, 15],
];

function folderPath(w: number) {
  const t = Math.round(w * .44);
  return `M0 18Q0 0 18 0H${t}C${t + 20} 0 ${t + 26} 28 ${t + 48} 28H${w - 18}Q${w} 28 ${w} 46V152Q${w} 170 ${w - 18} 170H18Q0 170 0 152Z`;
}

function Folder({ width, colour, items, href, external, wide, label, children }: {
  width: number; colour: string; items: ReactNode[]; href: string; external?: boolean; wide?: boolean; label: string; children: ReactNode;
}) {
  const scale = width / 200;
  const inside = <>
    <span className="kf-items" aria-hidden="true">
      {items.map((item, i) => {
        const [a, b, c, x, y, r] = fan[i];
        return <span key={i} className="kf-item" style={{
          "--a": a * scale + "px", "--b": b + "px", "--c": c + "deg",
          "--x": x * scale + "px", "--y": y + "px", "--r": r + "deg", "--d": i * .04 + "s",
        } as CSSProperties}>{item}</span>;
      })}
    </span>
    <span className="kf-body">
      <svg viewBox={`0 0 ${width} 170`} aria-hidden="true"><path d={folderPath(width)} fill={colour}/></svg>
      <span className="kf-text">{children}</span>
    </span>
  </>;
  const props = { className: "kf" + (wide ? " kf-wide" : ""), style: { "--w": width + "px" } as CSSProperties, "aria-label": label };
  return external
    ? <a {...props} href={href} target="_blank" rel="noreferrer">{inside}</a>
    : <HomeAnchor {...props} href={href}>{inside}</HomeAnchor>;
}

const Photo = ({ src, w = 64, h = 64 }: { src: string; w?: number; h?: number }) =>
  <Image className="kf-photo" src={src} alt="" width={w} height={h} sizes={w * 2 + "px"} style={{ width: w, height: h }}/>;
const Tile = ({ children }: { children: ReactNode }) => <span className="kf-tile">{children}</span>;
const Stat = ({ label, value }: { label: string; value: string }) => <span className="kf-stat"><small>{label}</small><b>{value}</b></span>;

const inks = ["#171717", "#203983", "#712454", "#164824"];

const tools = [
  { href: "#cards", title: "Kompi Cards", text: "Your link in bio, styled with themes and stickers.", colour: colours[1],
    items: creators.map(p => <Photo key={p.slug} src={p.image}/>) },
  { href: "#store", title: "Sell products", text: "Downloads, bookings, paid links and tips.", colour: colours[0],
    items: [<Photo key="a" src={offers[0].coverImage!} w={60} h={76}/>, <Photo key="b" src={offers[1].coverImage!} w={60} h={76}/>,
      <Tile key="c">£12</Tile>, <Tile key="d"><Heart size={24} color="#d6336c"/></Tile>] },
  { href: "#analytics", title: "Analytics", text: "See which link, code or post made them click.", colour: colours[2],
    items: [<Stat key="a" label="Link clicks" value="2,481"/>,
      <Tile key="b"><svg viewBox="0 0 44 24" width="44" height="24"><polyline points="0,20 8,16 15,18 22,10 30,12 37,5 44,3" fill="none" stroke="#4a63e0" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg></Tile>,
      <Stat key="c" label="Subscribers" value="323"/>, <Tile key="d"><ChartNoAxesColumn size={24} color="#4a63e0"/></Tile>] },
  { href: "#codes", title: "QR codes", text: "Print once. Change the destination any time.", colour: colours[3],
    items: inks.map(ink => <Tile key={ink}><QRCode value="https://kompi.app" size={46} level="L" fgColor={ink} bgColor="#ffffff"/></Tile>) },
  { href: "#links", title: "Short links", text: "Short, memorable and tracked per channel.", colour: "#f4efe3",
    items: ["summer", "insta", "flyer", "news"].map(code => <span key={code} className="kf-link"><Link2 size={16}/>/r/{code}</span>) },
];

export function ToolFolders() {
  return <section className="kf-band" aria-labelledby="kf-tools-title">
    <div className="kh-wrap">
      <div className="kf-head">
        <h2 id="kf-tools-title">Five tools.<br/>One dashboard.</h2>
        <p>Everything you make in Kompi, filed in one place. Open a folder to look inside.</p>
      </div>
      <div className="kf-row kh-folders">
        {tools.map(t => <Folder key={t.href} width={200} colour={t.colour} items={t.items} href={t.href} label={t.title}>
          <b>{t.title}</b><small>{t.text}</small>
        </Folder>)}
      </div>
    </div>
  </section>;
}

export function CreatorFolders() {
  return <div className="kf-row kf-creators kh-folders">
    {creators.map(p => {
      const product = p.products[0];
      return <Folder key={p.slug} width={260} wide colour={colours[p.tone]} href={demoPath(p)} external label={"Open " + p.name + "’s sample Card"}
        items={[...p.work.map(src => <Photo key={src} src={src} w={84} h={104}/>),
          <span key="product" className="kf-product"><b>{product.title}</b><small>{cardProductPrice(product)}</small></span>]}>
        <span className="kf-person">
          <Image src={p.image} alt="" width={36} height={36} sizes="72px"/>
          <span><b>{p.name}</b><small>{p.role}</small></span>
        </span>
        <span className="kf-open">Open Card <ArrowUpRight size={16}/></span>
      </Folder>;
    })}
  </div>;
}
