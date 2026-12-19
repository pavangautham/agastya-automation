import type { NextConfig } from "next";
import { withPayload } from "@payloadcms/next/withPayload";

const nextConfig: NextConfig = {
  cacheComponents: true,
  images: {
    // Photos uploaded through the CMS are served from /api/media/file/…
    localPatterns: [{ pathname: "/api/media/file/**" }, { pathname: "/_next/static/media/**" }],
    remotePatterns: [new URL("https://images.unsplash.com/**")],
    qualities: [75, 85],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default withPayload(nextConfig, { devBundleServerPackages: false });
