import { QrPage, qrMetadata } from "@/components/cine/qr-page";

export const metadata = qrMetadata("qr-code/email");

export default function Page() {
  return <QrPage page="qr-code/email" />;
}
