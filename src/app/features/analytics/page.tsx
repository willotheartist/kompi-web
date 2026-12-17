import type { Metadata } from "next";
import { FeatureStory } from "@/components/marketing/feature-story";

const title="Analytics for Cards, links and QR codes";
export const metadata: Metadata={title,description:"See which Card buttons people click, compare short link visits and measure dynamic QR destinations. Try the interactive sample dashboard.",alternates:{canonical:"/features/analytics"}};
export default function Page(){
  return <FeatureStory demo="analytics" path="/features/analytics" title={title} intro="Kompi counts views of your Card, clicks on its buttons and visits to tracked links. Use the sample dashboard to compare dates and traffic sources before opening your own reports." action="Set up tracking"
    sections={[
  [
    "cards",
    "Card views",
    "What does a Card view tell me?",
    "A page view records a visit to your Card. A button click records an action on the page. Neither figure alone gives the number of people who bought a product.",
    "For example, 60 clicks across 300 views is 20 clicks per 100 views. One visitor may open the page twice or click more than one button."
  ],
  [
    "links",
    "Link visits",
    "Which link drove the visit?",
    "Use separate short links for different placements if you want a separate visit count for each. Add UTM labels to the destination when you also need the traffic source in your website analytics.",
    "For a launch, use one address in a newsletter and another on the product insert. Keep the destination the same and record the date each version went out."
  ],
  [
    "scans",
    "QR tracking",
    "Does a QR visit mean someone scanned it?",
    "A dynamic QR code opens a redirect that Kompi can count. Sharing that same link in a message can also generate a visit. A direct QR code bypasses the Kompi redirect.",
    "Keep one dynamic address exclusively for each printed placement. Check the paper proof before launch and separate test visits from the reporting window."
  ],
  [
    "limits",
    "Plan access",
    "Which reports are available?",
    "Paid plans include reporting on Card views and link visits. Use the plan comparison to check current limits before starting a campaign.",
    "The interactive chart uses sample figures. Compare your own visits with the destination’s completed orders or enquiries for the same date range."
  ]
]}
    links={[
  [
    "Create a short link",
    "/features/url-shortener"
  ],
  [
    "Track a printed code",
    "/qr-code/dynamic"
  ],
  [
    "Build a campaign URL",
    "/tools/utm-builder"
  ],
  [
    "Compare plans",
    "/pricing"
  ]
]}/>;
}
