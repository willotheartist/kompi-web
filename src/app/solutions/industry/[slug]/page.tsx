import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MarketingPage, marketingMetadata } from "@/components/cine/page-kit";
import { industryPage, industrySlugs } from "@/content/marketing/industries";

type Params = { slug: string };

export function generateStaticParams(): Params[] {
  return industrySlugs.map(slug => ({ slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const page = industryPage((await params).slug);
  return page ? marketingMetadata(page) : {};
}

export default async function IndustryPage({ params }: { params: Promise<Params> }) {
  const page = industryPage((await params).slug);
  if (!page) notFound();
  return <MarketingPage page={page} />;
}
