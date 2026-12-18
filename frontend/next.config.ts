import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Match legacy event slugs without redirecting artwork under /events/*.webp.
  redirects() {
    return [{ source: "/events/:slug([a-z0-9-]+)", destination: "/events?event=:slug", permanent: true }];
  },
  experimental: {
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
