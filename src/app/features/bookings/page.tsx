import type { Metadata } from "next";
import { FeatureStory } from "@/components/marketing/feature-story";

const title="Take paid bookings on your Card";
export const metadata: Metadata={title,description:"Let clients pick a time and pay for a session from a Kompi Card. Try an example appointment, review availability and connect Stripe.",alternates:{canonical:"/features/bookings"}};
export default function Page(){
  return <FeatureStory demo="booking" path="/features/bookings" title={title} intro="Add a bookable service to a Kompi Card. Set your session length, price and availability, then connect Stripe. A client can choose a time and pay to confirm the booking." action="Create a booking page"
    sections={[
  [
    "service",
    "Service",
    "What should a booking include?",
    "Describe the session, its duration and what a client will leave with. Put preparation notes next to the booking option so people can decide before checkout.",
    "For a 30-minute wardrobe review, ask the client to bring three outfits. Show the price and say how the call details will be shared."
  ],
  [
    "availability",
    "Availability",
    "Which times can clients choose?",
    "Set the days and hours you offer and check the time zone before publishing. Choose a session length that leaves enough time for preparation between bookings.",
    "For a two-hour window, four consecutive 30-minute sessions leave no break. Plan shorter blocks if you need time to write notes."
  ],
  [
    "payment",
    "Payment",
    "How do I check the booking flow?",
    "Open your published Card as a visitor. Verify the available time, price and currency before sharing it. The sample above previews the offer without charging a card.",
    "Keep booking records separate from button clicks. A visit to the booking option tells you someone showed interest. A confirmed payment tells you the session was sold."
  ]
]}
    links={[
  [
    "See all store options",
    "/features/digital-products"
  ],
  [
    "Explore a coaching Card",
    "/demo/cards/jules"
  ],
  [
    "Measure booking interest",
    "/blog/link-in-bio-analytics"
  ],
  [
    "Compare plans",
    "/pricing"
  ]
]}/>;
}
