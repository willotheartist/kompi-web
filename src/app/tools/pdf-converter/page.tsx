import { PdfConverter } from "@/components/tools/PdfConverter";
import { ToolPage, toolMetadata } from "@/components/cine/tool-page";

export const metadata = toolMetadata("pdf-converter");

export default function Page() {
  return (
    <ToolPage slug="pdf-converter">
      <PdfConverter variant="public" />
    </ToolPage>
  );
}
