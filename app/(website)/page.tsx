import React from "react";
import { getHomepageData, getSiteConfig } from "@/lib/repositories/content-repository";
import { buildDynamicMetadata, buildFaqJsonLd } from "@/lib/seo/metadata";
import { SectionRenderer } from "@/components/sections/SectionRenderer";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  return buildDynamicMetadata({
    entityType: "page",
    entityKey: "home",
    fallbackTitle: "Orion One32, Sector 132 Noida | Luxury Commercial Offices, Retail & Studio Suites",
    fallbackDescription:
      "Discover Grade-A IT/ITeS office spaces, European high-street retail, and luxury serviced studio suites at Orion One32, Sector 132, Noida Expressway (UPRERAPRJ960554).",
    path: "/",
  });
}

export default async function HomePage() {
  const [config, homeData] = await Promise.all([getSiteConfig(), getHomepageData()]);
  const faqSchema = buildFaqJsonLd(homeData.faqs);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <SectionRenderer
        sections={homeData.sections}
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
    </>
  );
}
