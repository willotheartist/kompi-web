import type { Metadata } from "next";
import CommunitiesCustomersClient from "./CommunitiesCustomersClient";
import { FooterCTA } from "@/components/footer-cta";

export const metadata: Metadata = {
  alternates: { canonical: "https://kompi.app/customers/communities" },
  title: "Kompi for Communities & Memberships",
  description: "Put the next meetup, joining form and member portal on a Kompi Card. Print its QR code on posters and update the page as dates change.",
};

export default function CommunitiesCustomersPage() {
  return (
    <> 
      <CommunitiesCustomersClient />
      <FooterCTA />
    </>
  );
}
