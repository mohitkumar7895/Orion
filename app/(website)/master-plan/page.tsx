import React from "react";
import { CheckCircle2 } from "lucide-react";
import { PageHeroBanner } from "@/components/website/PageHeroBanner";
import { LuxuryButton } from "@/components/ui/LuxuryButton";
import { GatedDownloadButton } from "@/components/website/GatedDownloadButton";
import { getMasterPlans, getPageBySlug } from "@/lib/repositories/content-repository";
import { buildDynamicMetadata } from "@/lib/seo/metadata";
import { safeJsonParse } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  return buildDynamicMetadata({
    entityType: "page",
    entityKey: "master-plan",
    fallbackTitle: "Master Site Plan | Orion One32, Sector 132 Noida",
    fallbackDescription:
      "Inspect the ~10-acre master site plan of Orion One32 featuring ~70% open landscaped plazas, central courtyard, office towers, and high-street retail zoning.",
    path: "/master-plan",
  });
}

export default async function MasterPlanPage() {
  const [cmsPage, plans] = await Promise.all([getPageBySlug("master-plan"), getMasterPlans()]);
  const plan = plans[0];
  const zones = safeJsonParse<string[]>(plan?.zones_json, []);

  return (
    <>
      <PageHeroBanner
        eyebrow="SPATIAL ARCHITECTURE"
        title={cmsPage?.hero_title || plan?.title || "Campus Master Plan"}
        subtitle={cmsPage?.hero_subtitle || plan?.subtitle || "Plot No. A-9, Sector 132, Noida Expressway"}
        imageUrl={cmsPage?.hero_image_url || "/images/gallery/highlights2.jpg"}
        breadcrumbs={[{ label: cmsPage?.title || "Master Plan" }]}
      />

      <section className="bg-[#F7F4EE] py-24 text-[#12161E]">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <div className="overflow-hidden border border-[#9B7954]/30 bg-white p-3 shadow-sm">
                <img
                  src={plan?.image_url || "/images/floor-plans/site-layout-plan.jpg"}
                  alt={plan?.title || "Orion One32 Official Site Layout Plan"}
                  className="w-full object-contain"
                />
              </div>
            </div>
            <div className="space-y-6 lg:col-span-4">
              <div className="border border-[#9B7954]/25 bg-white p-7">
                <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#9B7954]">
                  Campus Metrics
                </span>
                <div className="mt-4 grid grid-cols-2 gap-4 border-b border-[#9B7954]/15 pb-5">
                  <div>
                    <span className="block text-xs opacity-60">Land Area</span>
                    <span className="font-editorial text-2xl text-[#080B10]">{plan?.total_area_label || "~10 Acres"}</span>
                  </div>
                  <div>
                    <span className="block text-xs opacity-60">Open Space</span>
                    <span className="font-editorial text-2xl text-[#080B10]">{plan?.open_space_label || "~70% Open"}</span>
                  </div>
                </div>
                {plan?.description && <p className="mt-5 text-sm leading-relaxed text-[#12161E]/80">{plan.description}</p>}
                {zones.length > 0 && (
                  <ul className="mt-6 space-y-3 text-sm">
                    {zones.map((z) => (
                      <li key={z} className="flex items-start gap-2.5">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#9B7954]" />
                        <span>{z}</span>
                      </li>
                    ))}
                  </ul>
                )}
                <div className="mt-8 flex flex-col gap-3">
                  <LuxuryButton href="/floor-plans" variant="dark" className="w-full">
                    Explore Floor Plans
                  </LuxuryButton>
                  <GatedDownloadButton
                    label="Unlock & Download Master Plan PDF"
                    title="Unlock Master Site Plan & Dossier (PDF)"
                    subtitle="Register your contact details to download the official Orion One32 Master Plan PDF."
                    brochureId={1}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
