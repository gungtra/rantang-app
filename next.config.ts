import { hostname } from "node:os";
import type { NextConfig } from "next";
import { devOrigins } from "./src/lib/dev-origins";

const nextConfig: NextConfig = {
  // Self-contained server bundle for the Docker image (node .next/standalone/server.js).
  output: "standalone",
  // A second dev server (e.g. screenshots against data/demo.db) needs its own build folder.
  distDir: process.env.RANTANG_DIST_DIR || ".next",
  // The floating dev badge covers the bottom navigation on phones.
  devIndicators: false,
  // Allow `next dev` to be opened from other devices at home or over Tailscale (phones/tablets).
  // Comma-separated extra hosts via RANTANG_DEV_ORIGINS.
  allowedDevOrigins: devOrigins(hostname(), process.env.RANTANG_DEV_ORIGINS),
  cacheComponents: true,
  partialPrefetching: true,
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
