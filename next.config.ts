import type { NextConfig } from "next";
import path from "node:path";
const config: NextConfig = {
  turbopack: { root: path.resolve(".") },
  images: { formats: ["image/avif", "image/webp"], qualities: [60, 75] },
  poweredByHeader: false,
};
export default config;
