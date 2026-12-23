//src/app/layout.tsx
import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/components/providers";
import { NavbarGate } from "@/components/navbar-gate";
import { interTight, instrumentSerif, cineType, cineBody } from "@/lib/fonts";

export const metadata: Metadata = {
 title: { default: "Kompi — Cards, QR Codes & Short Links", template: "%s | Kompi" },
 description: "Create Kompi Cards, design QR codes and shorten links in one simple workspace.",
 metadataBase: new URL("https://kompi.app"),
 openGraph: { type: "website", siteName: "Kompi", images: ["/kompicollage.png"] },
 twitter: { card: "summary_large_image", images: ["/kompicollage.png"] },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${interTight.variable} ${instrumentSerif.variable} ${cineType.variable} ${cineBody.variable}`}
    >
      <body className="wf-root antialiased">
        <Providers>
          <NavbarGate />
          {children}
        </Providers>
        <script async src="https://app.videngine.io/site/e755d85b-71bd-4ee9-a8e3-1529b13dee3d.js" />
      </body>
    </html>
  );
}
