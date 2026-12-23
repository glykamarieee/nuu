import type { MetadataRoute } from "next";
import { cafe, isConcept } from "@/data/cafe";
// Crawling stays allowed for a concept so search engines can read the noindex tag.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" }, sitemap: isConcept ? undefined : `${cafe.url}/sitemap.xml` };
}
