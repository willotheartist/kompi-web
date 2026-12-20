"use client";
import { usePathname } from "next/navigation";
import { SiteHeader } from "./cine/site-header";
const paths = ["/pricing", "/qr-code-generator", "/free-qr-code-generator", "/features", "/qr-code", "/blog", "/tools", "/customers", "/solutions", "/legal", "/support", "/demo", "/growth", "/kompi-suite", "/barcode-generator", "/whatsapp-link-generator", "/creator-tools", "/qr-gen-online", "/creator-studio", "/hashtag-generator", "/free-qr-code", "/case-converter-online", "/landing-page-creator", "/chat", "/KR-Codes-QR-Code-Generator", "/landing"];
export function NavbarGate() { const path = usePathname() || "/"; if (path.startsWith("/demo/cards/")) return null; return paths.some(p => path === p || path.startsWith(`${p}/`)) ? <SiteHeader/> : null; }
