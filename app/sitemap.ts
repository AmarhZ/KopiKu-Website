import type { MetadataRoute } from "next";
import { urlSitus } from "@/lib/situs";

export default function sitemap(): MetadataRoute.Sitemap {
  const dasar = urlSitus().origin;
  const sekarang = new Date();
  return [
    { url: `${dasar}/`, lastModified: sekarang, changeFrequency: "weekly", priority: 1 },
    { url: `${dasar}/menu`, lastModified: sekarang, changeFrequency: "weekly", priority: 0.9 },
    { url: `${dasar}/about`, lastModified: sekarang, changeFrequency: "monthly", priority: 0.5 },
    { url: `${dasar}/ulasan`, lastModified: sekarang, changeFrequency: "weekly", priority: 0.5 },
    { url: `${dasar}/kontak`, lastModified: sekarang, changeFrequency: "monthly", priority: 0.6 },
  ];
}
