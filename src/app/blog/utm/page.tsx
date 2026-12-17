import type { Metadata } from "next";
import { GuideHub } from "@/components/marketing/guide-layout";
import { topics } from "@/lib/guides";

export const metadata: Metadata = {
  title: "UTM tracking guides and campaign URL examples",
  description: topics.utm.intro,
  alternates: {canonical:"/blog/utm"},
};
export default function Page() { return <GuideHub topic="utm"/>; }
