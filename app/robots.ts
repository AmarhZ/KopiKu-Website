import type { MetadataRoute } from "next";
import { urlSitus } from "@/lib/situs";

export default function robots(): MetadataRoute.Robots {
  const dasar = urlSitus().origin;
  return { rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api/admin"] }, sitemap: `${dasar}/sitemap.xml`, host: dasar };
}
