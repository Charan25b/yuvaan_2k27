import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/siteUrl";

const pages = ["", "/events", "/schedule", "/merchandise", "/sponsors", "/team", "/gallery", "/contact", "/about", "/game-world"];

export default function sitemap(): MetadataRoute.Sitemap {
  return pages.map((page) => ({ url: `${siteUrl}${page}` }));
}
