import type { MetadataRoute } from "next";

const BASE_URL =
  process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000";

export default function sitemap(): MetadataRoute.Sitemap {
  const sekarang = new Date();
  const rute = [
    "",
    "/bengkel",
    "/sparepart",
    "/mitra",
    "/mitra/daftar",
    "/masuk",
    "/daftar",
  ];
  return rute.map((r) => ({
    url: `${BASE_URL}${r}`,
    lastModified: sekarang,
    changeFrequency: r === "" ? "daily" : "weekly",
    priority: r === "" ? 1 : 0.7,
  }));
}
