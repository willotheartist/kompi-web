import type { Metadata } from "next";
import { FeatureStory } from "@/components/marketing/feature-story";
import { storeFeePercent } from "@/lib/store";
const title="Sell digital products from your bio";
export const metadata: Metadata={title,description:"Downloadable products, paid links and tips on a Kompi Card. See a sample store, check seller fees and learn how customers receive their purchase.",alternates:{canonical:"/features/digital-products"}};
export default function Page(){
  return <FeatureStory demo="shop" path="/features/digital-products" title={title} intro="Add a digital product to your Kompi Card and connect Stripe for paid orders. Customers can choose a file or a private link, pay and get access from the same page you share in your bio." action="Create a shop"
    sections={[
  [
    "downloads",
    "Downloads",
    "How do I sell a file?",
    "Add a download to the Card, upload the finished file and show the price and format before checkout. Give buyers a preview that explains what they will receive.",
    "In the sample shop, the £12 styling guide shows how to build twelve outfits from eight pieces. The cover describes the result. The file becomes available after payment."
  ],
  [
    "email",
    "Email signups",
    "Can I offer a free download?",
    "Use a free file to collect an email address without asking for payment. Describe the file and what you will use the email address for.",
    "A photographer can offer a one-page checklist before a shoot. Explain how the visitor will receive it and keep any optional newsletter signup clear."
  ],
  [
    "paid-links",
    "Paid links",
    "When is a paid link a better fit?",
    "Use a paid link for content already hosted elsewhere, such as a recorded workshop or a private resource page. Payment reveals the destination.",
    "Before sharing, open the destination in a signed-out browser. Check that buyers have permission to view it and that you understand how the destination handles forwarded links."
  ],
  [
    "tips",
    "Tips",
    "How does a tip jar work?",
    "A tip lets a supporter choose how much to contribute. Set the minimum and explain what their support helps you make.",
    "A DJ might put a tip option underneath a free mix. Use a paid download instead if payment is required to receive a file."
  ],
  [
    "fees",
    "Fees",
    "What does a sale cost?",
    `Kompi charges ${storeFeePercent("FREE")}% on Free and ${storeFeePercent("STARTER")}% on paid plans. Stripe processing fees apply separately.`,
    "The sample shop shows the current plan fees above. Compare expected sales with the monthly plan price and account for Stripe processing separately."
  ]
]}
    links={[
  [
    "Take paid bookings",
    "/features/bookings"
  ],
  [
    "See a stylist’s Card",
    "/demo/cards/nico"
  ],
  [
    "Explore link in bio pages",
    "/features/kompi-cards"
  ],
  [
    "Compare plans",
    "/pricing"
  ]
]}/>;
}
