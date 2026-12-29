import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  transpilePackages: [
    'dexie',
    'dexie-react-hooks',
    'framer-motion',
    'lucide-react',
    'music-metadata-browser',
    'jszip',
    'clsx',
    'tailwind-merge',
  ],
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
