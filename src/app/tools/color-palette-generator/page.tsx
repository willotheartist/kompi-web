import { ColorPaletteGenerator } from "@/components/tools/ColorPaletteGenerator";
import { ToolPage, toolMetadata } from "@/components/cine/tool-page";

export const metadata = toolMetadata("color-palette-generator");

export default function Page() {
  return (
    <ToolPage slug="color-palette-generator">
      <ColorPaletteGenerator />
    </ToolPage>
  );
}
