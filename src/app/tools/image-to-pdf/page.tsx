import { ImageToPdf } from "@/components/tools/ImageToPdf";
import { ToolPage, toolMetadata } from "@/components/cine/tool-page";

export const metadata = toolMetadata("image-to-pdf");

export default function Page() {
  return (
    <ToolPage slug="image-to-pdf">
      <ImageToPdf variant="public" />
    </ToolPage>
  );
}
