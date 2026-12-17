import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { FooterCTA } from "@/components/footer-cta";
import { Trail, Related } from "@/components/marketing/guide-layout";

export const metadata: Metadata = {
  title:"Link in bio and QR solutions for creators and businesses",
  description:"Explore six ways to use Kompi. Share a portfolio, sell a download, collect event signups or compare campaign links across clients and channels.",
  alternates:{canonical:"/customers"}
};
const audiences=[
  ["Creators","Give followers one place to buy a guide, book a session or find your latest work.","creators"],
  ["Small businesses","Connect a window sign to a menu, a store or a service enquiry.","small-business"],
  ["Agencies","Separate client campaigns with named short links and a consistent tracking plan.","agencies"],
  ["Brands","Compare visits from a product insert, a creator partnership and an email launch.","brands"],
  ["Events & venues","Send guests from a poster to tickets and update the destination when the doors open.","events"],
  ["Communities","Keep a joining form, an events calendar and member resources on one Card.","communities"]
];
export default function Customers(){
  return <><main className="kg"><div className="kg-wrap">
    <Trail items={[["Solutions","/customers"]]}/>
    <h1>Who uses Kompi?</h1>
    <p className="kg-lede">Start with the action you want someone to take after a tap or a scan. Choose the closest example to see how to set it up.</p>
    <div className="kg-topics">{audiences.map(([title,copy,key])=><Link key={key} href={"/customers/"+key}><ArrowUpRight/><h2>{title}</h2><p>{copy}</p></Link>)}</div>
    <section><h2>Try a specific project</h2><Related links={[
      ["Build a restaurant menu code","/qr-code/for-restaurant"],["Browse example Cards","/#examples"],
      ["Sell a digital download","/features/digital-products"],["Set up a paid session","/features/bookings"],
      ["Tag a campaign URL","/tools/utm-builder"],["Compare the features","/features"]
    ]}/></section>
  </div></main><FooterCTA/></>
}
