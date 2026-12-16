import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // Photos live in Supabase Storage; Next resizes them and serves WebP/AVIF (free tier on Vercel).
  images: {
    remotePatterns: [
      new URL("https://gdskslttxcxjptcrkadw.supabase.co/storage/v1/object/public/**"),
      // Home mood photos (Pexels, free license)
      new URL("https://images.pexels.com/photos/**"),
    ],
    qualities: [75],
    formats: ["image/avif", "image/webp"],
  },
  partialPrefetching: true,
  // Moments: the recipient uploads a photo (up to 5 MB) through a server action (default limit is 1 MB)
  experimental: { serverActions: { bodySizeLimit: "6mb" } },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
