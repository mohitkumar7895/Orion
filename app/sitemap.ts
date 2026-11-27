import type { MetadataRoute } from "next";
import { query } from "@/lib/db/pool";

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPaths = [
    "",
    "/about",
    "/project-overview",
    "/office-spaces",
    "/retail-shops",
    "/studio-apartments",
    "/coworking-spaces",
    "/food-court-restaurants",
    "/investment",
    "/amenities",
    "/master-plan",
    "/floor-plans",
    "/location",
    "/gallery",
    "/construction-updates",
    "/price-payment-plans",
    "/download-brochure",
    "/blogs",
    "/contact",
    "/book-site-visit",
    "/privacy-policy",
    "/terms-and-conditions",
    "/disclaimer",
  ];

  const entries: MetadataRoute.Sitemap = staticPaths.map((p) => ({
    url: `${SITE_URL}${p}`,
    lastModified: new Date(),
    changeFrequency: p === "" ? "weekly" : "monthly",
    priority: p === "" ? 1 : 0.8,
  }));

  try {
    const [properties, blogs, customPages] = await Promise.all([
      query<{ slug: string; updated_at: string }>("SELECT slug, updated_at FROM properties WHERE is_published = 1"),
      query<{ slug: string; updated_at: string }>("SELECT slug, updated_at FROM blogs WHERE status = 'published'"),
      query<{ slug: string; updated_at: string }>(
        "SELECT slug, updated_at FROM pages WHERE status = 'published' AND is_system = 0 AND show_in_sitemap = 1"
      ),
    ]);

    for (const p of properties) {
      entries.push({
        url: `${SITE_URL}/properties/${p.slug}`,
        lastModified: new Date(p.updated_at || Date.now()),
        changeFrequency: "weekly",
        priority: 0.85,
      });
    }
    for (const b of blogs) {
      entries.push({
        url: `${SITE_URL}/blogs/${b.slug}`,
        lastModified: new Date(b.updated_at || Date.now()),
        changeFrequency: "monthly",
        priority: 0.7,
      });
    }
    for (const c of customPages) {
      entries.push({
        url: `${SITE_URL}/${c.slug}`,
        lastModified: new Date(c.updated_at || Date.now()),
        changeFrequency: "monthly",
        priority: 0.75,
      });
    }
  } catch {
    // Fallback to core routes if DB unavailable during build
  }

  return entries;
}
