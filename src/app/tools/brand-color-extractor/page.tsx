import { BrandColorExtractor } from "@/components/tools/BrandColorExtractor";
import { ToolPage, toolMetadata } from "@/components/cine/tool-page";

export const metadata = toolMetadata("brand-color-extractor");

export default function Page() {
  return (
    <ToolPage slug="brand-color-extractor">
      <BrandColorExtractor />
    </ToolPage>
  );
}
