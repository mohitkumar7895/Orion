import React from "react";
import { MapPin } from "lucide-react";
import { PageHeroBanner } from "@/components/website/PageHeroBanner";
import { AnimatedHeading } from "@/components/animations/AnimatedHeading";
import { getLocationLandmarks, getPageBySlug, getSiteConfig } from "@/lib/repositories/content-repository";
import { buildDynamicMetadata } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  return buildDynamicMetadata({
    entityType: "page",
    entityKey: "location",
    fallbackTitle: "Location & Connectivity | Orion One32, Sector 132 Noida",
    fallbackDescription:
      "Strategically located at Plot No. A-9, Sector 132, Noida Expressway near Step By Step School, Jaypee Hospital, Sector 137 Metro, IGI Airport, and Jewar Airport.",
    path: "/location",
  });
}

export default async function LocationPage() {
  const [cmsPage, landmarks, config] = await Promise.all([
    getPageBySlug("location"),
    getLocationLandmarks(),
    getSiteConfig(),
  ]);

  return (
    <>
      <PageHeroBanner
        eyebrow="SECTOR 132 CBD · NOIDA EXPRESSWAY"
        title={cmsPage?.hero_title || "Strategic Location & Connectivity"}
        subtitle={cmsPage?.hero_subtitle || config.settings.project_address}
        imageUrl={cmsPage?.hero_image_url || "/photo%20orion/photo/about-freeport-office.jpg"}
        breadcrumbs={[{ label: cmsPage?.title || "Location & Connectivity" }]}
      />

      <section className="bg-white py-16 text-[#16202C] sm:py-20">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-2">
            <div className="flex items-center justify-center overflow-hidden border border-slate-200 bg-white p-3 shadow-sm">
              <img
                src="/images/location/location-map.jpg"
                alt="Orion One32 Sector 132 Noida Official Location & Proximity Map"
                className="h-auto w-full bg-[#F8F6F2] object-contain"
              />
            </div>
            <div className="min-h-[380px] overflow-hidden border border-slate-200 bg-slate-100 shadow-sm">
              <iframe
                title="Orion One32 Sector 132 Noida Interactive Google Map"
                src={
                  config.settings.map_embed_url ||
                  "https://www.google.com/maps?q=Orion+One32+Sector+132+Noida&output=embed"
                }
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-full min-h-[380px] w-full border-0"
              />
            </div>
          </div>

          <div className="mt-14">
            <AnimatedHeading eyebrow="KEY DISTANCES & TRANSIT" className="text-[#0F243E]">
              Surrounded by NCR&apos;s Premier Institutions & Hubs
            </AnimatedHeading>

            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {landmarks.map((lm) => (
                <article
                  key={lm.id}
                  className="border border-slate-200 bg-[#F8F6F2] p-5 transition hover:border-[#B88E4A]"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8E6A34]">
                      {lm.category.replace("_", " ")}
                    </span>
                    <span className="bg-[#0F243E] px-2.5 py-0.5 text-xs font-medium text-[#E6C88B]">
                      {lm.travel_time_label}
                    </span>
                  </div>
                  <h3 className="mt-2.5 font-editorial text-xl font-medium text-[#0F243E]">{lm.name}</h3>
                  <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-slate-700">
                    <MapPin className="h-3.5 w-3.5 text-[#B88E4A]" />
                    <span>{lm.distance_label}</span>
                  </p>
                  {lm.description && <p className="mt-2 text-xs text-slate-600">{lm.description}</p>}
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
