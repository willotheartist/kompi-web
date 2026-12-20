// src/app/sitemap.ts
import type { MetadataRoute } from "next";
import { TOOL_DEFINITIONS } from "@/lib/tools-config";

import { getAllPSEOPages } from "@/lib/pseo/dataset";
import { industrySlugs } from "@/content/marketing/industries";

export const dynamic = "force-dynamic";

function parseISODateOrFallback(value: unknown, fallback: Date): Date {
  if (typeof value !== "string") return fallback;
  // Expect "YYYY-MM-DD"
  const iso = value.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return fallback;

  const d = new Date(iso);
  // Guard invalid date
  if (Number.isNaN(d.getTime())) return fallback;
  return d;
}

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://kompi.app";

  // Stable date string (avoid locale variance)
  const lastModified = new Date("2026-11-26");

  const entries: MetadataRoute.Sitemap = [];

  // Core static marketing + product routes
  entries.push(
    { url: `${baseUrl}/`, lastModified, changeFrequency: "weekly", priority: 1.0 },
    { url: `${baseUrl}/pricing`, lastModified: new Date("2026-12-20"), changeFrequency: "monthly", priority: 0.9 },
    { url: `${baseUrl}/customers`, lastModified, changeFrequency: "monthly", priority: 0.8 },
    ...["creators", "small-business", "brands", "agencies", "communities", "events"].map(slug => ({ url: `${baseUrl}/customers/${slug}`, lastModified: new Date("2026-12-20"), changeFrequency: "monthly" as const, priority: 0.8 })),
    ...industrySlugs.map(slug => ({ url: `${baseUrl}/solutions/industry/${slug}`, lastModified: new Date("2026-12-20"), changeFrequency: "monthly" as const, priority: 0.7 })),
    { url: `${baseUrl}/chat`, lastModified: new Date("2026-12-20"), changeFrequency: "monthly", priority: 0.6 },
    ...["/creator-studio", "/creator-tools", "/landing-page-creator"].map(path => ({ url: `${baseUrl}${path}`, lastModified: new Date("2026-12-20"), changeFrequency: "monthly" as const, priority: 0.7 })),

    { url: `${baseUrl}/features/kompi-cards`, lastModified: new Date("2026-12-20"), changeFrequency: "monthly", priority: 0.9 },
    // Product pages
    { url: `${baseUrl}/kompi-suite`, lastModified: new Date("2026-12-20"), changeFrequency: "monthly", priority: 0.7 },

    // Growth / analytics
    { url: `${baseUrl}/features/url-shortener`, lastModified: new Date("2026-12-20"), changeFrequency: "weekly", priority: 0.75 },

    // QR landers
    { url: `${baseUrl}/qr-code-generator`, lastModified: new Date("2026-12-20"), changeFrequency: "weekly", priority: 0.85 },
    { url: `${baseUrl}/free-qr-code-generator`, lastModified: new Date("2026-12-20"), changeFrequency: "weekly", priority: 0.85 },
    { url: `${baseUrl}/qr-code/dynamic`, lastModified: new Date("2026-12-20"), changeFrequency: "weekly", priority: 0.85 },
    { url: `${baseUrl}/qr-code/static`, lastModified: new Date("2026-12-20"), changeFrequency: "weekly", priority: 0.8 },
    { url: `${baseUrl}/qr-code/with-logo`, lastModified: new Date("2026-12-20"), changeFrequency: "weekly", priority: 0.8 },
    { url: `${baseUrl}/qr-code/email`, lastModified: new Date("2026-12-20"), changeFrequency: "weekly", priority: 0.7 },
    { url: `${baseUrl}/qr-code/for-restaurant`, lastModified: new Date("2026-12-20"), changeFrequency: "weekly", priority: 0.8 },

    // Tools hub
    { url: `${baseUrl}/tools`, lastModified: new Date("2026-12-20"), changeFrequency: "weekly", priority: 0.75 },

    // Blog hub + manually routed editorial articles
    { url: `${baseUrl}/blog`, lastModified, changeFrequency: "weekly", priority: 0.8 },
    {
      url: `${baseUrl}/blog/how-kompi-was-built-wall-and-fifth`,
      lastModified: new Date("2026-09-08"),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/blog/how-to-build-a-smart-link-platform`,
      lastModified: new Date("2026-09-08"),
      changeFrequency: "monthly",
      priority: 0.7,
    }
  );

  // Tools (available only)
  for (const tool of TOOL_DEFINITIONS.filter((t) => t.status === "available")) {
    entries.push({
      url: `${baseUrl}${tool.publicPath}`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.65,
    });
  }

  // PSEO blog pages (dataset-controlled)
  // IMPORTANT: Do NOT gate sitemap on quality heuristics — it prevents discovery.
  const inputs = getAllPSEOPages();

  for (const input of inputs) {
    if (!input.index) continue;

    const pseoLastModified = parseISODateOrFallback(
      input.updatedAt ?? input.publishedAt,
      lastModified
    );

    entries.push({
      url: `${baseUrl}/blog/${input.slug}`,
      lastModified: pseoLastModified,
      changeFrequency: "monthly",
      priority: 0.6,
    });
  }

  return [...new Map(entries.map(entry => [entry.url, entry])).values()];
}
