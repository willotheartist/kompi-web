import type { Metadata } from "next";
import { GuideHub } from "@/components/marketing/guide-layout";
import { topics } from "@/lib/guides";

export const metadata: Metadata = {
  title: "Link in bio guides, examples and analytics",
  description: topics.bio.intro,
  alternates: {canonical:"/blog/link-in-bio-hub"},
};
export default function Page() { return <GuideHub topic="bio"/>; }
