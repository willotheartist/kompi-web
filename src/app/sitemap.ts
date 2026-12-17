import type { MetadataRoute } from "next";
import { TOOL_DEFINITIONS } from "@/lib/tools-config";
import { entries, editorial, topics, topicIds } from "@/lib/guides";

const routes = [
  "/", "/pricing", "/customers", "/features", "/kompi-suite", "/support", "/chat",
  "/features/kompi-cards", "/features/url-shortener", "/features/analytics",
  "/features/digital-products", "/features/bookings",
  "/qr-code-generator", "/free-qr-code-generator",
  "/qr-code/dynamic", "/qr-code/static", "/qr-code/with-logo", "/qr-code/email", "/qr-code/for-restaurant",
  "/customers/creators", "/customers/small-business", "/customers/agencies",
  "/customers/brands", "/customers/communities", "/customers/events",
  "/tools", "/blog",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = new Set([
    ...routes,
    ...TOOL_DEFINITIONS.filter(t => t.status === "available").map(t => t.publicPath),
    ...topicIds.map(id => "/blog/" + topics[id].slug),
    ...editorial.map(([slug]) => "/blog/" + slug),
    ...entries.map(({slug}) => "/blog/" + slug),
  ]);
  return Array.from(paths, path => ({ url: new URL(path, "https://kompi.app").href }));
}
