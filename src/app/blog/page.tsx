import { BlogIndex } from "@/components/cine/blog-index";
import { MarketingPage, marketingMetadata } from "@/components/cine/page-kit";
import { blogHub } from "@/content/marketing/blog-hub";

export const metadata = marketingMetadata(blogHub);

export default function BlogPage() {
  return (
    <MarketingPage page={blogHub}>
      <BlogIndex />
    </MarketingPage>
  );
}
