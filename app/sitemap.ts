import type { MetadataRoute } from "next";
import { getSitemapEntries } from "@/lib/data/public";
import { SITE } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { posts, jobs } = await getSitemapEntries();
  const pages = ["", "/tentang", "/program", "/lowongan", "/berita", "/galeri", "/kontak"].map((p) => ({
    url: `${SITE.url}${p}`,
    changeFrequency: "weekly" as const,
    priority: p === "" ? 1 : 0.8,
  }));
  return [
    ...pages,
    ...jobs.map((j) => ({ url: `${SITE.url}/lowongan/${j.slug}`, lastModified: j.updatedAt, priority: 0.7 })),
    ...posts.map((p) => ({ url: `${SITE.url}/berita/${p.slug}`, lastModified: p.updatedAt, priority: 0.6 })),
  ];
}
