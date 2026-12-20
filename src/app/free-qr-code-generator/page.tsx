import { QrPage, qrMetadata } from "@/components/cine/qr-page";

export const metadata = qrMetadata("free-qr-code-generator");

export default function Page() {
  return <QrPage page="free-qr-code-generator" />;
}
