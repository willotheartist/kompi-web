import type { CardProduct } from "@/components/k-cards/CardProductsPanel";
import { PRODUCT_TYPES, type ProductTypeId } from "@/lib/store";
import { PUBLIC_SITE_URL } from "@/lib/urls";

export const colours = ["#ffe16a", "#eda9dd", "#6986ee", "#79aa72"];
export const colourNames = ["Yellow", "Pink", "Blue", "Green"];

function product(type: ProductTypeId, title: string, price: number, image: string, subtitle: string, buttonLabel: string): CardProduct {
  return {
    type, title, subtitle, buttonLabel, coverImage:image,
    slug:type.toLowerCase(), id:"sample-" + type.toLowerCase(),
    durationMin:type === "BOOKING" ? 30 : null,
    priceCents:price * 100, currency:"gbp", payWhatYouWant:type === "TIP",
  };
}

export const offers = [
  product("DOWNLOAD", "The styling guide", 12, "/kompiimage8.png", "A digital guide to building twelve outfits from eight pieces. Buyers get their download after payment.", "Buy"),
  product("BOOKING", "Personal styling call", 45, "/kompiimage2.png", "A 30-minute wardrobe consultation. Customers choose a time from your availability and pay to confirm.", "Book"),
  product("LEAD_MAGNET", "Shoot checklist", 0, "/solutions/solutions23.png", "A printable checklist for portrait sessions. Offer a free file in return for an email signup.", "Get"),
  product("PAID_LINK", "My warm-up set", 7, "/kompiimage1.png", "An annotated DJ set. A single payment unlocks a private page with my track list and mixing notes.", "Unlock"),
  product("TIP", "Support my music", 3, "/kompiimage19.png", "A tip jar with a £3 minimum. Supporters can choose to give more.", "Tip"),
];

export const offerNames = offers.map(o => PRODUCT_TYPES[o.type].label);
export const creators = [
  { slug:"theo", name:"Theo Bennett", city:"Brooklyn", role:"Portrait photographer", image:"/solutions/solutions23.png",
    bio:"Portraits and personal projects on 35mm film.", tone:0, sticker:"smiley", project:"Portrait series",
    work:["/kompiimage7.png","/kompiimage8.png","/kompiimage18.png"], products:[offers[2]], intro:"Three portraits in natural light. Shoot wide, then step in close enough to see a reflection." },
  { slug:"nico", name:"Nico Cruz", city:"London", role:"Stylist & creative director", image:"/kompiimage18.png",
    bio:"Personal styling and vintage finds in London.", tone:1, sticker:"heart", project:"My summer lookbook",
    work:["/kompiimage8.png","/kompiimage2.png","/kompiimage5.png"], products:offers.slice(0,2), intro:"A capsule wardrobe in three colours. Start with one bright piece, then pick up the colour again in an accessory." },
  { slug:"maya", name:"Maya Reed", city:"Los Angeles", role:"DJ & producer", image:"/kompiimage7.png",
    bio:"Late sets, studio sessions and new music.", tone:2, sticker:"cassette", project:"Tour diary",
    work:["/kompiimage1.png","/kompitwo.png","/kompifive.png"], products:offers.slice(3), intro:"Friends at the closing party, a blur of stage lights and the view on the way home." },
  { slug:"jules", name:"Jules Carter", city:"Melbourne", role:"Tennis coach", image:"/kompifour.png",
    bio:"Small groups and one-to-one tennis coaching.", tone:3, sticker:"star", project:"A day on court",
    work:["/kompifour.png","/faces/face84.png","/faces/face85.png"], products:[
      product("BOOKING","Private lesson",35,"/faces/face84.png","A 30-minute session on footwork and first serves. Players pick an available time before checkout.","Book"),
      product("DOWNLOAD","The serve workbook",8,"/kompifour.png","A digital workbook with drills for a more consistent ball toss and first serve.","Buy")
    ],intro:"Start at the service line, work on the toss and finish with a tie-break. These are the people behind our weekend sessions." },
];
export type Creator = typeof creators[number];
export const demoPath = (person: Creator) => "/demo/cards/" + person.slug;
export const demoURL = (person: Creator) => PUBLIC_SITE_URL + demoPath(person);
