import React from "react";
import { PageHeroBanner } from "@/components/website/PageHeroBanner";
import { GalleryLightbox } from "@/components/website/GalleryLightbox";
import { getGalleryData, getPageBySlug } from "@/lib/repositories/content-repository";
import { buildDynamicMetadata } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  return buildDynamicMetadata({
    entityType: "page",
    entityKey: "gallery",
    fallbackTitle: "Photo & Video Gallery | Orion One32, Sector 132 Noida",
    fallbackDescription:
      "Explore exterior elevations, central courtyard landscapes, office spaces, high-street retail, studio suites, and night views of Orion One32.",
    path: "/gallery",
  });
}

export default async function GalleryPage() {
  const [cmsPage, gallery] = await Promise.all([getPageBySlug("gallery"), getGalleryData()]);

  return (
    <>
      <PageHeroBanner
        eyebrow="VISUAL ANTHOLOGY"
        title={cmsPage?.hero_title || "Photo & Video Gallery"}
        subtitle={
          cmsPage?.hero_subtitle ||
          "Browse curated architectural views across exterior elevations, interiors, retail boulevards, workspaces, and site milestones."
        }
        imageUrl={cmsPage?.hero_image_url || "/photo%20orion/photo/images%20(2).jpg"}
        breadcrumbs={[{ label: cmsPage?.title || "Gallery" }]}
      />

      <section className="bg-[#F7F4EE] py-20 text-[#12161E] sm:py-28">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <GalleryLightbox categories={gallery.categories} images={gallery.images} theme="light" />
        </div>
      </section>
    </>
  );
}
