import { QrPage, qrMetadata } from "@/components/cine/qr-page";
// Duplicate URL kept live; its canonical points to the page it duplicates.
export const metadata = qrMetadata("free-qr-code-generator");

export default function Page() {
  return <QrPage page="free-qr-code-generator" />;
}
