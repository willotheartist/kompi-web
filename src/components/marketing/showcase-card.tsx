"use client";

import Link from "next/link";
import { useState, useRef, useEffect } from "react";
import { getImageProps } from "next/image";
import { ArrowUpRight, ArrowLeft, ArrowRight, Check, X, Download, RotateCcw } from "lucide-react";
import type { KCardSticker } from "@/components/k-cards/kcard-stickers";
import { KCardPreview } from "@/components/k-cards/KCardPreview";
import { DEFAULT_KCARD_THEME } from "@/components/k-cards/kcard-theme-presets";
import { STANDARD_THEMES } from "@/components/k-cards/kcard-standard-themes";
import { PRO_SKIN_THEMES } from "@/components/k-cards/kcard-pro-themes";
import { kcardButtonStyles, kcardWallpaperStyle } from "@/components/k-cards/kcard-style";
import { cardProductPrice, type CardProduct } from "@/components/k-cards/CardProductsPanel";
import { ProductThumb } from "@/components/store/store-ui";
import { getKCardFontClass } from "@/lib/fonts";
import { PRODUCT_TYPES } from "@/lib/store";
import { appUrl } from "@/lib/urls";
import { colourNames, colours, creators, demoPath, demoURL, type Creator } from "./showcase-data";
import { CloudLine } from "./cloud-line";
import "./showcase-card.css";

const presets = [...STANDARD_THEMES, ...PRO_SKIN_THEMES];
const looks = ["cobalt", "ivory", "win95", "terminal"];
const compactImage = (src: string, width: number) =>
  getImageProps({ src, alt:"", width, height:width, loading:"eager" }).props.src;

export function ProductDetails({ product, close }: { product: CardProduct; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [pick, setPick] = useState("");
  useEffect(() => { ref.current?.showModal(); }, []);
  const choices = product.type === "BOOKING" ? ["10:00","12:30","15:00"] : product.type === "TIP" ? ["£3","£5","£10"] : [];
  const file = product.type === "LEAD_MAGNET" ? "checklist" : product.type === "DOWNLOAD" ? (product.title==="The serve workbook" ? "serve" : "style") : null;
  return <dialog ref={ref} className="ks-product-dialog" onClose={close} aria-label="Example product" onClick={e => {
    if (e.target === e.currentTarget) ref.current?.close();
  }}>
    <div>
      <div className="ks-product-bar"><strong>Sample product</strong><button type="button" onClick={() => ref.current?.close()} aria-label="Close product"><X/></button></div>
      <ProductThumb type={product.type} cover={product.coverImage?.endsWith(".png")?compactImage(product.coverImage,192):product.coverImage} size={96}/>
      <h3>{product.title}</h3>
      <strong>{cardProductPrice(product)} · {PRODUCT_TYPES[product.type].label}</strong>
      <p>{product.subtitle}</p>
      {choices.length > 0 && <div className="ks-choices" role="group" aria-label={product.type === "TIP" ? "Example tip" : "Example appointment times"}>
        {choices.map(choice => <button key={choice} type="button" aria-pressed={pick === choice} onClick={() => setPick(choice)}>{choice}</button>)}
      </div>}
      {file && <a className="ks-sample-file" download href={"/demo/cards/files/"+file}><Download size={18}/> Download sample PDF</a>}
      {product.type === "PAID_LINK" && <details className="ks-access"><summary>Preview private content</summary>
        <p>My opening set starts at 96 BPM. I keep the drums light until the room fills, then mix into a track with the same bass note at 100 BPM.</p>
      </details>}
      <p className="ks-notice">{pick && `${pick} selected. `}This demo won’t take a payment, book a slot or collect an email.</p>
      <a className="ks-start" href={appUrl("/signup")}>Add products to your Card <ArrowUpRight size={19}/></a>
    </div>
  </dialog>;
}

const stickersFor = (person:Creator):KCardSticker[] => [
  { id:"main",s:person.sticker,x:83,y:91,r:14,size:61 },
  { id:"accent",s:"sparkle",x:-85,y:52,r:-15,size:44 },
];

export function ExampleCard({person, tone=person.tone, preset="", name, decals=stickersFor(person), onStickersChange, shop=true, compact=false}: {
  person: Creator; tone?: number; preset?: string; name?: string; decals?: KCardSticker[]; onStickersChange?: (stickers:KCardSticker[])=>void; shop?: boolean; compact?: boolean;
}) {
  const [item,setItem] = useState<CardProduct|null>(null);
  const theme = presets.find(t=>t.id===preset)?.theme ?? {
    ...DEFAULT_KCARD_THEME, wallpaper:"none", pageBackground:colours[tone], titleColor:"#151515",
    pageTextColor:"#202020",buttonColor:tone===2 ? "#171717" : "#fffdf8",buttonTextColor:tone===2 ? "#ffffff" : "#171717",
    buttonRadius: [12,34,15,32][tone], buttonStyle:"solid" as const,buttonShadow:"none" as const,
    buttonBorder:tone===0 ? "#171717" : "transparent", titleFont:"system" as const, pageFont:"system" as const
  };
  const share = demoURL(person);
  return <div className="ks-render" data-theme-preview={preset}>
    <KCardPreview key={person.slug} variant="public"
      title={name?.trim() || person.name} subtitle={person.bio} titleSize="large" _profileLayout="classic"
      titleColor={theme.titleColor} pageTextColor={theme.pageTextColor}
      wallpaperStyle={kcardWallpaperStyle(theme)} pageBackground={theme.pageBackground}
      previewTitleFont={getKCardFontClass(theme.titleFont)} previewBodyFont={getKCardFontClass(theme.pageFont)}
      skin={theme.skin} buttonBaseStyles={kcardButtonStyles(theme)}
      avatarSize="medium" avatarShadow="flat" avatarPreview={compactImage(person.image,190)} headerTextSize="large"
      stickers={decals} onStickersChange={onStickersChange}
      socials={[]} shareUrl={share} showKompiBadge
      visibleLinks={[{id:"work",title:person.project,url:share+"#work",enabled:true}]}
      products={shop ? person.products.map(p => ({...p,coverImage:p.coverImage && compactImage(p.coverImage,112)})) : []}
      onProductPreview={setItem}
      contact={{enabled:!compact,buttonLabel:"Message me",intents:[{key:"work",label:"Work together"},{key:"other",label:"Something else"}]}}
    />
    {item && <ProductDetails product={item} close={()=>setItem(null)}/>}
  </div>;
}

export function HeroCard() {
  const [active,setActive]=useState(1);
  const person=creators[active];
  return <div className="ks-hero-card">
    <div className="ks-device">
      <div className="ks-screen" key={person.slug}>
        <ExampleCard person={person}/>
      </div>
    </div>
    <div className="ks-switch">
      <button aria-label="Previous Card" onClick={()=>setActive(i=>(i+3)%4)}><ArrowLeft size={20}/></button>
      <a href={demoPath(person)} target="_blank" rel="noreferrer">Open example Card <ArrowUpRight size={17}/></a>
      <button aria-label="Next Card" onClick={()=>setActive(i=>(i+1)%4)}><ArrowRight size={20}/></button>
    </div>
  </div>;
}

export function CardEditor() {
  const [tone,setTone] = useState(0);
  const [preset,setPreset] = useState("");
  const [name,setName] = useState(creators[0].name);
  const [stickers,setStickers] = useState(()=>stickersFor(creators[0]));
  const [shop,setShop] = useState(true);
  return <div className="kh-wrap kh-split ks-editor">
    <div className="kh-copy">
      <span className="ks-kicker">Kompi Cards</span>
      <h2><span>Style your</span><br/><CloudLine before="link in" word="bio."/></h2>
      <p>Try your name on a Kompi Card. Switch themes, drag or resize the stickers and see how a free download looks next to your links.</p>
      <div className="ks-controls">
        <label>Display name<input value={name} placeholder={creators[0].name} onChange={e=>setName(e.target.value)} maxLength={32}/></label>
        <div className="ks-colours" role="group" aria-label="Card background">
          {colourNames.map((c,i)=><button key={c} style={{background:colours[i]}} aria-label={c} aria-pressed={tone===i&&!preset} onClick={()=>{setTone(i);setPreset("")}}>{tone===i&&!preset&&<Check size={18}/>}</button>)}
        </div>
        <div className="ks-presets" role="group" aria-label="Card themes">
          {looks.map(id => <button key={id} aria-pressed={preset===id} onClick={()=>setPreset(p=>p===id?"":id)}>{presets.find(p=>p.id===id)?.name}</button>)}
        </div>
        <div className="ks-options"><label><input type="checkbox" checked={stickers.length>0} onChange={e=>setStickers(e.target.checked ? stickersFor(creators[0]) : [])}/> Stickers</label>
          <label><input type="checkbox" checked={shop} onChange={e=>setShop(e.target.checked)}/> Product</label>
          <button type="button" onClick={()=>{setTone(0);setPreset("");setName(creators[0].name);setStickers(stickersFor(creators[0]));setShop(true)}}><RotateCcw size={16}/>Reset</button>
        </div>
      </div>
      <small>Preview only. Windows 95 and Terminal are paid themes.</small>
      <Link className="kh-cta" href="/features/kompi-cards">Explore Kompi Cards <ArrowUpRight size={19}/></Link>
    </div>
    <div className="ks-device ks-edit-device">
      <div className="ks-screen"><ExampleCard person={creators[0]} name={name} tone={tone} preset={preset} decals={stickers} onStickersChange={setStickers} shop={shop}/></div>
    </div>
  </div>;
}

export function CardGallery(){
  return <div className="kh-gallery kh-examples">
    {creators.map(p=><div className="ks-example" key={p.slug}>
      <div className="ks-thumb" inert><ExampleCard person={p} compact/></div>
      <a href={demoPath(p)} target="_blank" rel="noreferrer" aria-label={"Open " + p.name + "’s sample Card"}>
        <span>{p.role}</span><ArrowUpRight size={21}/>
      </a>
    </div>)}
  </div>;
}
