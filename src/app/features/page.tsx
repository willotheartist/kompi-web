import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { FooterCTA } from "@/components/footer-cta";
import { Trail, Related } from "@/components/marketing/guide-layout";

export const metadata: Metadata = {
  title:"Kompi features for creators and businesses",
  description:"Explore Kompi Cards, digital products, booking pages, QR codes, short links and analytics. Choose a feature and try a working example.",
  alternates:{canonical:"/features"}
};
const products=[
  ["Kompi Cards","Create a link in bio with a portfolio, contact options, social links and products.","/features/kompi-cards"],
  ["Digital products","Sell downloads, offer a free file, accept tips or put a private link behind a payment.","/features/digital-products"],
  ["Bookings","Let clients choose and pay for an available session on your Card.","/features/bookings"],
  ["QR codes","Print a direct code or keep the destination editable with a dynamic one.","/qr-code-generator"],
  ["Short links","Make a shareable address and keep the destination current.","/features/url-shortener"],
  ["Analytics","Compare Card views, visits and the links people click.","/features/analytics"]
];
export default function Features(){
  return <><main className="kg"><div className="kg-wrap">
    <Trail items={[["Features","/features"]]}/>
    <h1>What can you do with Kompi?</h1>
    <p className="kg-lede">Build a page for your audience, take a payment and find out which post, message or printed sign brought someone to you.</p>
    <div className="kg-topics">{products.map(([title,copy,url])=><Link key={url} href={url}><ArrowUpRight/><h2>{title}</h2><p>{copy}</p></Link>)}</div>
    <section><h2>Try it before you sign up</h2>
      <Related links={[["Design a sample Card","/#cards"],["Browse live examples","/#examples"],["Make a free QR code","/free-qr-code-generator"],["Tag a campaign URL","/tools/utm-builder"],["Explore the sample dashboard","/#analytics"],["Compare plans","/pricing"]]}/>
    </section>
  </div></main><FooterCTA/></>;
}
