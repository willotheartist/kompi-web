"use client";
import { usePathname } from "next/navigation";
import { Navbar } from "./navbar";
const paths = ["/chat", "/pricing", "/qr-code-generator", "/free-qr-code-generator", "/features", "/qr-code", "/blog", "/tools", "/customers", "/solutions", "/legal", "/support", "/demo", "/growth", "/kompi-suite", "/barcode-generator", "/whatsapp-link-generator", "/creator-tools", "/qr-gen-online", "/creator-studio", "/hashtag-generator", "/free-qr-code", "/case-converter-online", "/landing-page-creator"];
export function NavbarGate() { const path = usePathname() || "/"; if (path.startsWith("/demo/cards/")) return null; return paths.some(p => path === p || path.startsWith(`${p}/`)) ? <Navbar/> : null; }
