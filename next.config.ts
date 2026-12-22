// next.config.ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // keep your existing config here…
  typedRoutes: false, // same behavior, but in the new location
  // Prisma's query compiler (engineType = "client") loads a .wasm file at runtime,
  // which file tracing can't see. Ship it with every server function.
  outputFileTracingIncludes: {
    "/**": [
      "./node_modules/.pnpm/@prisma+client@*/node_modules/.prisma/client/*.wasm",
      "./node_modules/.prisma/client/*.wasm",
    ],
  },
  // QR routes read logos from public/, so tracing pulls in the whole folder.
  // The static marketing sites' films and images are never read by server code.
  outputFileTracingExcludes: {
    "/**": ["./public/cinematic/**", "./public/customers-site/**", "./public/course-art/**"],
  },
  // The homepage is the static Cinematic 3D site in public/cinematic.
  async redirects() {
    return [
      { source: "/solutions/industry/creators", destination: "/customers/creators", permanent: true },
      { source: "/solutions/industry/agencies", destination: "/customers/agencies", permanent: true },
    ];
  },
  async rewrites() {
    return { beforeFiles: [
        { source: "/", destination: "/cinematic/index.html" },
        // Customer pages are static, built by scripts/customer-pages/build.py.
        { source: "/customers", destination: "/customers-site/customers.html" },
        { source: "/customers/:slug(creators|small-business|brands|agencies|communities|events)", destination: "/customers-site/:slug.html" },
      ], afterFiles: [], fallback: [] };
  },
  async headers() {
    return ["cinematic/assets", "cinematic/motion", "cinematic/film", "customers-site/assets", "customers-site/motion", "customers-site/film", "course-art"].map((dir) => ({
      source: `/${dir}/:path*`,
      headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }],
    }));
  },
  experimental: {
    // Keep recently visited / hover-prefetched dashboard pages in the client cache
    // briefly, so going back and forth between pages is instant.
    staleTimes: { dynamic: 30, static: 60 },
  },
};

export default nextConfig;
