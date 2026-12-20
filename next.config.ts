import type { NextConfig } from "next";
import { withPayload } from "@payloadcms/next/withPayload";

const nextConfig: NextConfig = {
  cacheComponents: true,
  // Off: the Payload admin reads cookies in its metadata, which partial
  // prefetching flags. The one-page site gains nothing from it.
  partialPrefetching: false,
  images: {
    // Photos uploaded through the CMS are served from /api/media/file/…
    localPatterns: [{ pathname: "/api/media/file/**" }, { pathname: "/_next/static/media/**" }],
    remotePatterns: [
      new URL("https://images.unsplash.com/**"),
      // Photos uploaded to Vercel Blob in production
      { protocol: "https", hostname: "*.public.blob.vercel-storage.com" },
    ],
    qualities: [75, 85],
  },
  // "Load starter content" reads the prototype photos from disk on the server.
  outputFileTracingIncludes: {
    "/api/[...slug]": ["./src/assets/images/**/*"],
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
