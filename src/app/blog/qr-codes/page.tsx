import type { Metadata } from "next";
import { GuideHub } from "@/components/marketing/guide-layout";
import { topics } from "@/lib/guides";

export const metadata: Metadata = {
  title: "QR code ideas by industry and placement",
  description: topics.qr.intro,
  alternates: {canonical:"/blog/qr-codes"},
};
export default function Page() { return <GuideHub topic="qr"/>; }
