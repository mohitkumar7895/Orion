import React from "react";
import { PageHeroBanner } from "@/components/website/PageHeroBanner";
import { FloorPlanViewer } from "@/components/website/FloorPlanViewer";
import { getFloorPlans, getPageBySlug } from "@/lib/repositories/content-repository";
import { buildDynamicMetadata } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  return buildDynamicMetadata({
    entityType: "page",
    entityKey: "floor-plans",
    fallbackTitle: "Interactive Floor Plans | Orion One32, Sector 132 Noida",
    fallbackDescription:
      "Explore interactive office, high-street retail, studio suite, and master site floor plans for Orion One32, Sector 132, Noida with zoom and PDF download.",
    path: "/floor-plans",
  });
}

export default async function FloorPlansPage() {
  const [cmsPage, floorPlans] = await Promise.all([getPageBySlug("floor-plans"), getFloorPlans()]);

  return (
    <>
      <PageHeroBanner
        eyebrow="ARCHITECTURAL BLUEPRINTS"
        title={cmsPage?.hero_title || "Floor Plans & Spatial Layouts"}
        subtitle={
          cmsPage?.hero_subtitle ||
          "Inspect typical Grade-A office floor plates, double-height high-street retail bays, and executive studio suite layouts."
        }
        imageUrl={cmsPage?.hero_image_url || "/images/project/architectural-experience.jpg"}
        breadcrumbs={[{ label: cmsPage?.title || "Floor Plans" }]}
      />

      <section className="bg-[#F7F4EE] py-20 text-[#12161E] sm:py-28">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <FloorPlanViewer plans={floorPlans} />
        </div>
      </section>
    </>
  );
}
