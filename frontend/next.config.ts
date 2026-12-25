import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    deviceSizes: [640, 828, 1200, 1920, 2560],
    imageSizes: [64, 128, 256, 384],
    qualities: [60, 75],
    minimumCacheTTL: 2678400,
  },
  headers() {
    return [{
      source: "/:path*",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "SAMEORIGIN" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
      ],
    }, {
      source: "/:file((?!media/|_next/).*\\.(?:webp|png|jpe?g|JPG|svg|glb|woff2?|mp3))",
      headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }],
    }];
  },
  // Match legacy event slugs without redirecting artwork under /events/*.webp.
  redirects() {
    return [{ source: "/events/:slug([a-z0-9-]+)", destination: "/events?event=:slug", permanent: true }];
  },
  serverExternalPackages: ["pg", "@electric-sql/pglite"],
  experimental: {
    serverActions: { bodySizeLimit: "5mb" },
    agentFeedback: true,
    agentUpgrade: "security",
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      // Only the Tailwind entry needs this loader. Reclassifying *.module.css
      // as plain CSS removes its scoped class exports.
      "globals.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
