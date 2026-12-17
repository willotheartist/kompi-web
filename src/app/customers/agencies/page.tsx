import type { Metadata } from "next";
import AgenciesCustomersClient from "./AgenciesCustomersClient";
import { FooterCTA } from "@/components/footer-cta";

export const metadata: Metadata = {
  alternates: { canonical: "https://kompi.app/customers/agencies" },
  title: "Kompi for Studios & Agencies",
  description: "Give each client a campaign name, tag every destination and use separate short links for each placement. Compare visits before you hand over the report.",
};

export default function AgenciesCustomersPage() {
  return (
    <> 
      <AgenciesCustomersClient />
      <FooterCTA />
    </>
  );
}
