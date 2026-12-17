import type { Metadata } from "next";
import SmallBusinessCustomersClient from "./SmallBusinessCustomersClient";
import { FooterCTA } from "@/components/footer-cta";

export const metadata: Metadata = {
  alternates: { canonical: "https://kompi.app/customers/small-business" },
  title: "Kompi for Small Businesses",
  description: "Link a table sign to your menu, a window poster to your booking page and a receipt to a return offer. A dynamic QR code lets you change the destination after printing.",
};

export default function SmallBusinessCustomersPage() {
  return (
    <> 
      <SmallBusinessCustomersClient />
      <FooterCTA />
    </>
  );
}
