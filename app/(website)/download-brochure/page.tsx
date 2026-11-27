import React from "react";
import { PageHeroBanner } from "@/components/website/PageHeroBanner";
import { BrochureVaultClient } from "@/components/website/BrochureVaultClient";
import { getBrochures, getPageBySlug } from "@/lib/repositories/content-repository";
import { buildDynamicMetadata } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  return buildDynamicMetadata({
    entityType: "page",
    entityKey: "download-brochure",
    fallbackTitle: "Download Brochure & Official Dossiers | Orion One32, Sector 132 Noida",
    fallbackDescription:
      "Download the official Orion One32 project brochure, floor plan compendium, technical specifications, and payment schedule.",
    path: "/download-brochure",
  });
}

export default async function DownloadBrochurePage() {
  const [cmsPage, brochures] = await Promise.all([
    getPageBySlug("download-brochure"),
    getBrochures(),
  ]);

  return (
    <>
      <PageHeroBanner
        eyebrow="OFFICIAL DOCUMENT VAULT"
        title={cmsPage?.hero_title || "Download Brochure & Dossiers"}
        subtitle={
          cmsPage?.hero_subtitle ||
          "Access official architectural brochures, floor plans, specifications, and payment plan schedules."
        }
        imageUrl={cmsPage?.hero_image_url || "/photo%20orion/photo/images%20(3).jpg"}
        breadcrumbs={[{ label: cmsPage?.title || "Download Brochure" }]}
      />

      <section className="bg-[#F7F4EE] py-20 text-[#12161E] sm:py-28">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <BrochureVaultClient brochures={brochures} />
        </div>
      </section>
    </>
  );
}
