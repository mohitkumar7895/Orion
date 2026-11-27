import type { Metadata } from "next";
import { queryOne } from "@/lib/db/pool";
import { getSiteConfig } from "@/lib/repositories/content-repository";
import type { BlogPost, FaqItem, Property } from "@/lib/types";

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

interface SeoRecord {
  page_title: string | null;
  meta_title: string | null;
  meta_description: string | null;
  keywords: string | null;
  canonical_url: string | null;
  og_title: string | null;
  og_description: string | null;
  og_image_url: string | null;
  twitter_card: string;
  twitter_title: string | null;
  twitter_description: string | null;
  robots_index: number;
  robots_follow: number;
}

export async function buildDynamicMetadata(params: {
  entityType: "page" | "property" | "blog";
  entityKey: string;
  fallbackTitle: string;
  fallbackDescription: string;
  fallbackImage?: string;
  path?: string;
}): Promise<Metadata> {
  const config = await getSiteConfig();
  let seo: SeoRecord | null = null;
  try {
    seo = await queryOne<SeoRecord>(
      "SELECT * FROM seo_metadata WHERE entity_type = ? AND entity_key = ? LIMIT 1",
      [params.entityType, params.entityKey]
    );
  } catch {
    seo = null;
  }

  const title = seo?.meta_title || seo?.page_title || params.fallbackTitle || config.settings.default_meta_title;
  const description = seo?.meta_description || params.fallbackDescription || config.settings.default_meta_description;
  const canonical = seo?.canonical_url || `${SITE_URL}${params.path || ""}`;
  const ogImage = seo?.og_image_url || params.fallbackImage || "/images/hero/hero-main.svg";
  const absoluteOgImage = ogImage.startsWith("http") ? ogImage : `${SITE_URL}${ogImage}`;

  return {
    title,
    description,
    keywords: seo?.keywords ? seo.keywords.split(",").map((k) => k.trim()) : undefined,
    alternates: { canonical },
    robots: {
      index: seo ? seo.robots_index === 1 : true,
      follow: seo ? seo.robots_follow === 1 : true,
    },
    openGraph: {
      title: seo?.og_title || title,
      description: seo?.og_description || description,
      url: canonical,
      siteName: config.settings.site_name || "Orion One32",
      type: params.entityType === "blog" ? "article" : "website",
      images: [{ url: absoluteOgImage, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: (seo?.twitter_card as "summary_large_image" | "summary") || "summary_large_image",
      title: seo?.twitter_title || seo?.og_title || title,
      description: seo?.twitter_description || seo?.og_description || description,
      images: [absoluteOgImage],
    },
    verification: config.settings.gsc_verification
      ? { google: config.settings.gsc_verification }
      : undefined,
  };
}

export function buildOrganizationJsonLd(settings: Record<string, string>) {
  return {
    "@context": "https://schema.org",
    "@type": "RealEstateAgent",
    name: settings.site_name || "Orion One32",
    description: settings.default_meta_description,
    url: SITE_URL,
    logo: `${SITE_URL}${settings.logo_light_url || "/images/logo/orion-logo-light.svg"}`,
    address: {
      "@type": "PostalAddress",
      streetAddress: settings.project_address || "Plot No. A-9, Sector 132, Noida Expressway",
      addressLocality: "Noida",
      addressRegion: "Uttar Pradesh",
      postalCode: "201304",
      addressCountry: "IN",
    },
    identifier: settings.rera_number || "UPRERAPRJ960554",
  };
}

export function buildPropertyJsonLd(property: Property) {
  return {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    name: property.title,
    description: property.short_description,
    url: `${SITE_URL}/properties/${property.slug}`,
    image: property.featured_image_url ? `${SITE_URL}${property.featured_image_url}` : undefined,
    address: {
      "@type": "PostalAddress",
      streetAddress: "Plot No. A-9, Sector 132, Noida Expressway",
      addressLocality: "Noida",
      addressRegion: "UP",
      postalCode: "201304",
      addressCountry: "IN",
    },
  };
}

export function buildFaqJsonLd(faqs: FaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: f.answer,
      },
    })),
  };
}

export function buildBlogJsonLd(blog: BlogPost) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: blog.title,
    description: blog.excerpt,
    author: { "@type": "Person", name: blog.author_name },
    datePublished: blog.published_at,
    image: blog.featured_image_url ? `${SITE_URL}${blog.featured_image_url}` : undefined,
    mainEntityOfPage: `${SITE_URL}/blogs/${blog.slug}`,
  };
}

export function buildBreadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: `${SITE_URL}${item.path}`,
    })),
  };
}
