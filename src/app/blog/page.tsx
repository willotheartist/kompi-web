import type { Metadata } from "next";
import { GuideHub } from "@/components/marketing/guide-layout";


export const metadata: Metadata = {
  title: "Link in bio, QR code and campaign guides",
  description: "Find examples for Kompi Cards, QR codes and campaign links. Create a printable code or build a tagged link while you read.",
  alternates: {canonical:"/blog"},
};
export default function Page() { return <GuideHub/>; }
