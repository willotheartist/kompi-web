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
  // The homepage is the static Cinematic 3D site in public/cinematic.
  async rewrites() {
    return { beforeFiles: [{ source: "/", destination: "/cinematic/index.html" }], afterFiles: [], fallback: [] };
  },
  async headers() {
    return ["assets", "motion", "film"].map((dir) => ({
      source: `/cinematic/${dir}/:path*`,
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
