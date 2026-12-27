import type { NextConfig } from "next";
import path from "node:path";
const config: NextConfig = {
  turbopack: { root: path.resolve(".") },
  images: { formats: ["image/avif", "image/webp"], qualities: [60, 75, 82] },
  poweredByHeader: false,
  headers: async () => [{ source: "/:dir(walk|plates|glass|column|build)/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] }],
};
export default config;
