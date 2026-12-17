import type { Metadata } from "next";
import EventsCustomersClient from "./EventsCustomersClient";
import { FooterCTA } from "@/components/footer-cta";

export const metadata: Metadata = {
  alternates: { canonical: "https://kompi.app/customers/events" },
  title: "Kompi for Events & Venues",
  description: "Share a schedule, venue map and sponsor links on one Card. Print a QR code on each badge and edit the page if a session moves.",
};

export default function EventsCustomersPage() {
  return (
    <> 
      <EventsCustomersClient />
      <FooterCTA />
    </>
  );
}
