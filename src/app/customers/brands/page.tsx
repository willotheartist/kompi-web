import type { Metadata } from "next";
import BrandsCustomersClient from "./BrandsCustomersClient";
import { FooterCTA } from "@/components/footer-cta";

export const metadata: Metadata = {
  alternates: { canonical: "https://kompi.app/customers/brands" },
  title: "Kompi for Brands & Marketing Teams",
  description: "Give the product insert, creator post and launch email distinct campaign links. Compare visits in Kompi and check orders in your shop.",
};

export default function BrandsCustomersPage() {
  return (
    <> 
      <BrandsCustomersClient />
      <FooterCTA />
    </>
  );
}
