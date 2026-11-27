import React from "react";
import { PageHeroBanner } from "@/components/website/PageHeroBanner";
import { DynamicIcon } from "@/components/shared/DynamicIcon";
import { AnimatedHeading } from "@/components/animations/AnimatedHeading";
import { getAmenities, getPageBySlug } from "@/lib/repositories/content-repository";
import { buildDynamicMetadata } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  return buildDynamicMetadata({
    entityType: "page",
    entityKey: "amenities",
    fallbackTitle: "World-Class Amenities & Specifications | Orion One32, Sector 132 Noida",
    fallbackDescription:
      "Explore the 12,000 sq. m. central courtyard, LEED Gold sustainability features, IBMS automation, multi-level basement parking, and 24x7 security at Orion One32.",
    path: "/amenities",
  });
}

export default async function AmenitiesPage() {
  const [cmsPage, amenities] = await Promise.all([getPageBySlug("amenities"), getAmenities()]);
  const groups = Array.from(new Set(amenities.map((a) => a.category)));

  return (
    <>
      <PageHeroBanner
        eyebrow="AMENITIES & ENGINEERING"
        title={cmsPage?.hero_title || "World-Class Amenities & Specifications"}
        subtitle={
          cmsPage?.hero_subtitle ||
          "Every space across Orion One32 is engineered for effortless 24x7 enterprise productivity, architectural serenity, and high-street hospitality."
        }
        imageUrl={cmsPage?.hero_image_url || "/images/amenities/central-courtyard.jpg"}
        breadcrumbs={[{ label: cmsPage?.title || "Amenities & Specifications" }]}
      />

      <section className="bg-white py-16 text-[#16202C]">
        <div className="mx-auto max-w-[1400px] space-y-14 px-5 sm:px-8 lg:px-12">
          {groups.map((group) => (
            <div key={group}>
              <AnimatedHeading eyebrow="CATEGORY" className="text-3xl text-[#0F243E] sm:text-4xl">
                {group}
              </AnimatedHeading>
              <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {amenities
                  .filter((a) => a.category === group)
                  .map((amenity) => (
                    <article
                      key={amenity.id}
                      className="border border-slate-200 bg-[#F8F6F2] p-6 transition hover:border-[#B88E4A]"
                    >
                      <span className="flex h-11 w-11 items-center justify-center bg-[#0F243E] text-[#E6C88B]">
                        <DynamicIcon name={amenity.icon_name} className="h-5 w-5" />
                      </span>
                      <h3 className="mt-4 font-editorial text-2xl font-medium text-[#0F243E]">{amenity.title}</h3>
                      {amenity.description && (
                        <p className="mt-2 text-sm leading-relaxed text-slate-600">
                          {amenity.description}
                        </p>
                      )}
                    </article>
                  ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
