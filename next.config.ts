import type { NextConfig } from "next";
import path from "node:path";
import { securityHeaders } from "./lib/security";
const config: NextConfig = {
  turbopack: { root: path.resolve(".") },
  images: { formats: ["image/avif", "image/webp"], qualities: [60, 75, 82] },
  poweredByHeader: false,
  headers: async () => [
    { source: "/:path*", headers: securityHeaders(process.env.NODE_ENV === "development") },
    { source: "/:dir(walk|plates|glass|column|build)/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
  ],
};
export default config;
