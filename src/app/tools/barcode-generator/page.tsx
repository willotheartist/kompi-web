import { BarcodeGenerator } from "@/components/tools/BarcodeGenerator";
import { ToolPage, toolMetadata } from "@/components/cine/tool-page";

export const metadata = toolMetadata("barcode-generator");

export default function Page() {
  return (
    <ToolPage slug="barcode-generator">
      <BarcodeGenerator />
    </ToolPage>
  );
}
