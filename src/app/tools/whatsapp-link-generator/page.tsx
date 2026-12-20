import ContactLinkGenerator from "@/components/tools/ContactLinkGenerator";
import { ToolPage, toolMetadata } from "@/components/cine/tool-page";

export const metadata = toolMetadata("whatsapp-link-generator");

export default function Page() {
  return (
    <ToolPage slug="whatsapp-link-generator">
      <ContactLinkGenerator variant="compact" />
    </ToolPage>
  );
}
