import { qrNotes } from "./qr";
import { utmNotes } from "./utm";
import { bioNotes } from "./bio";

export const topics = {
  bio: {slug:"link-in-bio-hub", name:"Link in bio", intro:"Choose your first button, organise a Card for your audience and measure the next action after a profile visit.", link:"/features/kompi-cards", action:"Explore Kompi Cards"},
  qr: {slug:"qr-codes", name:"QR codes", intro:"Start with a real print placement. Each guide pairs a suggested destination with a short caption, a downloadable QR code and a way to test it.", link:"/qr-code-generator", action:"Compare QR options"},
  utm: {slug:"utm", name:"UTM tracking", intro:"Follow a click from the original post, email or printed code. Build a tagged URL for your channel with a consistent source, medium and campaign.", link:"/tools/utm-builder", action:"Open the UTM builder"},
};
export type Topic = keyof typeof topics;
export const topicIds = Object.keys(topics) as Topic[];
export const editorial = [
  ["link-in-bio-best-practices","How to organise a link in bio page","bio"],
  ["qr-code-generator-that-people-actually-scan","A practical guide to printing QR codes","qr"],
  ["url-link-shortener-tool","When to use a short link","utm"],
  ["how-to-build-a-smart-link-platform","How link redirects and analytics work","utm"],
  ["instagram-hashtag-strategy-2026","Planning an Instagram hashtag strategy","bio"],
  ["instagram-hashtag-mistakes-2026","Common Instagram hashtag mistakes","bio"],
  ["how-kompi-was-built-wall-and-fifth","How Wall & Fifth built Kompi","company"],
];
export const qrGroups = ["Food & drink","Retail & local services","Culture & creators","Events & travel","Education & community","Campaigns & access"];
const qrGroup = [0,0,0,1,1,1,3,3,1,1,2,2,2,2,2,2,5,5,5,5,5,0,0,0,3,1,1,1,1,1,1,1,2,2,3,3,4,4,4,4,1,0,0,3,1,1,2,2,0,0,0,0,0,0];
export const entries = [
  ...qrNotes.map(([key,subject,placement,prompt,destination,second,example,test],i)=>({
    topic:"qr" as const,slug:"qr-code-ideas-for-"+key, title:"QR code ideas for "+(/^(YouTube|Instagram)/.test(subject) ? subject : subject[0].toLowerCase()+subject.slice(1)),
    group:qrGroups[qrGroup[i]],subject,placement,prompt,destination,second,answer:example,test,
  })),
  ...utmNotes.map(([slug,title,source,medium,campaign,first,second,answer,test])=>({
    topic:"utm" as const,slug,title,source,medium,campaign,first,second,answer,test,
    group:({email:"Email",social:"Organic social",video:"Organic social",messaging:"Messaging",paid_social:"Paid media",cpc:"Paid media"} as Record<string,string>)[medium] || "Partners & print",
  })),
  ...bioNotes.map(([slug,title,answer,example,first,second,third,demo,test])=>({
    topic:"bio" as const,slug,title,answer,example,first,second,third,demo,test,
    group:slug.startsWith("link-in-bio-for-") ? "Profiles & audiences" : /analytics|track|utm|conversion/.test(slug) ? "Measurement" : "Page design",
  })),
];
export type Entry = typeof entries[number];
export function guideDescription(entry: Entry) {
  const sentence = entry.answer.split(/(?<=\.) /)[0];
  return entry.topic === "qr"
    ? entry.title + ". Compare two placements, from " + entry.placement.toLowerCase() + " to " + entry.second.toLowerCase() + ". Create a code and test the destination."
    : sentence.length > 155 ? entry.answer.slice(0,151).replace(/\s+\S*$/, "")+"…" : sentence;
}
