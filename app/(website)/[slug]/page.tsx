import React from "react";
import { notFound } from "next/navigation";
import { PageHeroBanner } from "@/components/website/PageHeroBanner";
import { SectionRenderer } from "@/components/sections/SectionRenderer";
import { getHomepageData, getPageBySlug, getSiteConfig } from "@/lib/repositories/content-repository";
import { buildDynamicMetadata } from "@/lib/seo/metadata";
import { sanitizeRichHtml } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (slug.includes(".")) return { title: "Page Not Found" };
  const page = await getPageBySlug(slug);
  if (!page) return { title: "Page Not Found" };
  return buildDynamicMetadata({
    entityType: "page",
    entityKey: page.slug,
    fallbackTitle: `${page.title} | Orion One32, Sector 132 Noida`,
    fallbackDescription: page.excerpt || page.hero_subtitle || page.title,
    fallbackImage: page.hero_image_url || undefined,
    path: `/${page.slug}`,
  });
}

export default async function DynamicCustomCmsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (slug.includes(".")) notFound();
  const page = await getPageBySlug(slug);
  if (!page) notFound();

  const [config, homeData] = await Promise.all([getSiteConfig(), getHomepageData()]);

  return (
    <>
      <PageHeroBanner
        eyebrow="ORION ONE32 · SECTOR 132, NOIDA"
        title={page.hero_title || page.title}
        subtitle={page.hero_subtitle || page.excerpt}
        imageUrl={page.hero_image_url}
        breadcrumbs={[{ label: page.title }]}
      />

      {page.content_html && (
        <section className="bg-[#F7F4EE] py-20 text-[#12161E]">
          <div
            className="prose prose-lg mx-auto max-w-4xl px-5 sm:px-8 prose-headings:font-editorial prose-headings:font-normal prose-headings:text-[#080B10]"
            dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(page.content_html) }}
          />
        </section>
      )}

      {page.sections && page.sections.length > 0 && (
        <SectionRenderer
          sections={page.sections}
          data={{
            config,
            heroBanners: homeData.heroBanners,
            highlights: homeData.highlights,
            categories: homeData.categories,
            properties: homeData.properties,
            amenities: homeData.amenities,
            gallery: homeData.gallery,
            floorPlans: homeData.floorPlans,
            paymentPlans: homeData.paymentPlans,
            brochures: homeData.brochures,
            constructionUpdates: homeData.constructionUpdates,
            landmarks: homeData.landmarks,
            faqs: homeData.faqs,
          }}
        />
      )}
    </>
  );
}
