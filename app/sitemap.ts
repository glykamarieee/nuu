import type { MetadataRoute } from "next";
import { cafe, isConcept } from "@/data/cafe";
export default function sitemap(): MetadataRoute.Sitemap {
  return isConcept ? [] : ["", "/menu", "/about", "/visit", "/faq", "/partner", "/privacy"].map((p) => ({ url: cafe.url + p }));
}
