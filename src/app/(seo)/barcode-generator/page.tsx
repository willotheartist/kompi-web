import { BarcodeGenerator } from "@/components/tools/BarcodeGenerator";
import { ToolPage, toolMetadata } from "@/components/cine/tool-page";

// Duplicate URL kept live; its canonical points to /tools/barcode-generator.
export const metadata = toolMetadata("barcode-generator");

export default function Page() {
  return (
    <ToolPage slug="barcode-generator">
      <BarcodeGenerator />
    </ToolPage>
  );
}
