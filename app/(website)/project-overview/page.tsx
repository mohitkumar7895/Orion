import React from "react";
import { PageHeroBanner } from "@/components/website/PageHeroBanner";
import { PropertyShowcase } from "@/components/website/PropertyShowcase";
import { AnimatedHeading } from "@/components/animations/AnimatedHeading";
import { getPageBySlug, getProperties, getPropertyCategories, getProjectHighlights } from "@/lib/repositories/content-repository";
import { buildDynamicMetadata } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  return buildDynamicMetadata({
    entityType: "page",
    entityKey: "project-overview",
    fallbackTitle: "Project Overview | Orion One32, Sector 132 Noida",
    fallbackDescription:
      "Explore the complete 10-acre commercial ecosystem of Orion One32: Grade-A offices, European high-street retail, studio suites, coworking, and dining.",
    path: "/project-overview",
  });
}

export default async function ProjectOverviewPage() {
  const [cmsPage, properties, categories, highlights] = await Promise.all([
    getPageBySlug("project-overview"),
    getProperties(),
    getPropertyCategories(),
    getProjectHighlights(),
  ]);

  return (
    <>
      <PageHeroBanner
        eyebrow="PROJECT OVERVIEW"
        title={cmsPage?.hero_title || "A 10-Acre Integrated Commercial Ecosystem"}
        subtitle={
          cmsPage?.hero_subtitle ||
          "Combining LEED Gold-rated IT/ITeS workspace towers, European open-air retail boulevards, culinary pavilions, and serviced studio suites in Sector 132, Noida."
        }
        imageUrl={cmsPage?.hero_image_url || "/images/project/architectural-experience.jpg"}
        breadcrumbs={[{ label: cmsPage?.title || "Project Overview" }]}
      />

      <section className="border-b border-slate-200 bg-white py-10">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {highlights.slice(0, 4).map((h) => (
              <div key={h.id} className="border border-slate-200 bg-[#F8F6F2] p-5">
                <p className="font-editorial text-3xl font-semibold text-[#0F243E]">
                  {h.prefix}
                  {h.value_number}
                  {h.suffix}
                </p>
                <p className="mt-1 text-xs font-semibold uppercase tracking-[0.14em] text-slate-600">{h.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#F8F6F2] py-16 text-[#16202C]">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
          <AnimatedHeading
            eyebrow="ALL COMMERCIAL FORMATS"
            subtitle="Filter across every asset class available within the Orion One32 campus."
            className="text-[#0F243E]"
          >
            Commercial Spaces Directory
          </AnimatedHeading>
          <div className="mt-10">
            <PropertyShowcase properties={properties} categories={categories} />
          </div>
        </div>
      </section>
    </>
  );
}
