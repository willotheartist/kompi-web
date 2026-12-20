import { PdfToImage } from "@/components/tools/PdfToImage";
import { ToolPage, toolMetadata } from "@/components/cine/tool-page";

export const metadata = toolMetadata("pdf-to-image");

export default function Page() {
  return (
    <ToolPage slug="pdf-to-image">
      <PdfToImage variant="public" />
    </ToolPage>
  );
}
