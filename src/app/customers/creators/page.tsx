import type { Metadata } from "next";
import CreatorsCustomersClient from "./CreatorsCustomersClient";
import { FooterCTA } from "@/components/footer-cta";


export const metadata: Metadata = {
  alternates: { canonical: "https://kompi.app/customers/creators" },
  title: "Kompi for Creators & Personal Brands",
  description: "Publish your work, digital downloads and paid sessions on a Kompi Card. Share the same page on your social profiles and see which buttons people use.",
};

export default function CreatorsCustomersPage() {
  return (
    <> 
      <CreatorsCustomersClient />
      <FooterCTA />
    </>
  );
}
