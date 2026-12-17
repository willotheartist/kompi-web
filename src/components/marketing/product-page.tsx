import { Related } from "./guide-layout";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { FooterCTA } from "@/components/footer-cta";
import { ProductArt } from "./product-art";
import "./launch.css";
export function ProductPage({label,title,accent,description,cta,href,image,steps,questions}:{label:string;title:string;accent:string;description:string;cta:string;href:string;image:string;steps:string[][];questions:string[][]}){return <><main className="kompi-marketing"><section className="kompi-hero kompi-container"><div className="kompi-hero-copy"><p className="kompi-eyebrow">{label}</p><h1>{title}<br/><em>{accent}</em></h1><p>{description}</p><div className="kompi-hero-actions"><a href={href} className="kompi-button">{cta}<ArrowUpRight size={19}/></a></div><p className="kompi-hero-note">Start free. Make it your own.</p></div>{label==="KOMPI CARDS"?<ProductArt/>:<div className="kompi-hero-art flex items-center justify-center"><Image src={image} alt={`${label} example`} width={560} height={500} className="h-[80%] w-[80%] object-contain" priority/></div>}</section><section className="kompi-band kompi-section"><div className="kompi-container"><h2>Simple to make.<br/><em>Ready to share.</em></h2><div className="kompi-steps">{steps.map(([h,d],i)=><div key={h}><p className="kompi-step-number">0{i+1}</p><h3>{h}</h3><p>{d}</p></div>)}</div></div></section><section className="kompi-section kompi-container"><div className="kompi-faq"><h2>Know before <em>you share.</em></h2>{questions.map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div></section><div className="kg kg-compact">
    <div className="kg-wrap">
      <h2>Where to go next</h2>
      <Related links={label==="KOMPI CARDS"?[
        ["Explore live example Cards","/#examples"],["Link in bio guides","/blog/link-in-bio-hub"],
        ["Sell digital products","/features/digital-products"],["Take bookings","/features/bookings"]
      ]:label==="SHORT LINKS"?[
        ["Build a campaign URL","/tools/utm-builder"],["UTM tracking guides","/blog/utm"],
        ["Compare link visits","/features/analytics#links"],["Make an editable QR code","/qr-code/dynamic"]
      ]:[
        ["Static QR codes","/qr-code/static"],["Dynamic QR codes","/qr-code/dynamic"],
        ["Add your logo","/qr-code/with-logo"],["Email QR codes","/qr-code/email"],
        ["Restaurant menus","/qr-code/for-restaurant"],["QR ideas by industry","/blog/qr-codes"]
      ]}/>
    </div>
  </div></main><FooterCTA/></>;}
