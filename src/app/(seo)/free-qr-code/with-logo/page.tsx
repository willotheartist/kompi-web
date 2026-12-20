import { QrPage, qrMetadata } from "@/components/cine/qr-page";
// Duplicate URL kept live; its canonical points to the page it duplicates.
export const metadata = qrMetadata("qr-code/with-logo");

export default function Page() {
  return <QrPage page="qr-code/with-logo" />;
}
