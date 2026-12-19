import type { NextConfig } from "next";

// cacheComponents stays off: nearly every page shows one person's private data,
// so nothing should be prerendered or cached by default.
const nextConfig: NextConfig = {
  turbopack: {
    root: __dirname,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
