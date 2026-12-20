import { InstagramBioGenerator } from "@/components/tools/InstagramBioGenerator";
import { ToolPage, toolMetadata } from "@/components/cine/tool-page";

export const metadata = toolMetadata("instagram-bio-generator");

export default function Page() {
  return (
    <ToolPage slug="instagram-bio-generator">
      <InstagramBioGenerator variant="public" />
    </ToolPage>
  );
}
