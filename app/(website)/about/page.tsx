import React from "react";
import { PageHeroBanner } from "@/components/website/PageHeroBanner";
import { AnimatedHeading } from "@/components/animations/AnimatedHeading";
import { ImageReveal } from "@/components/animations/ImageReveal";
import { AnimatedCounter } from "@/components/animations/AnimatedCounter";
import { LuxuryButton } from "@/components/ui/LuxuryButton";
import { getPageBySlug, getProjectHighlights, getSiteConfig } from "@/lib/repositories/content-repository";
import { buildDynamicMetadata } from "@/lib/seo/metadata";
import { sanitizeRichHtml } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  return buildDynamicMetadata({
    entityType: "page",
    entityKey: "about",
    fallbackTitle: "About Orion One32 | Sector 132, Noida Expressway",
    fallbackDescription:
      "Discover the architectural vision, European high-street planning, Vaastu five-element concept, and LEED Gold sustainability focus behind Orion One32, Sector 132 Noida.",
    path: "/about",
  });
}

export default async function AboutPage() {
  const [cmsPage, highlights, config] = await Promise.all([
    getPageBySlug("about"),
    getProjectHighlights(),
    getSiteConfig(),
  ]);

  return (
    <>
      <PageHeroBanner
        eyebrow="ABOUT ORION ONE32"
        title={cmsPage?.hero_title || "The Architecture of Global Enterprise"}
        subtitle={
          cmsPage?.hero_subtitle ||
          "A ~10-acre mixed-use commercial landmark in Sector 132, Noida Expressway conceived around openness, European boulevards, and 24x7 corporate performance."
        }
        imageUrl={cmsPage?.hero_image_url || "/photo%20orion/photo/about-freeport-office.jpg"}
        breadcrumbs={[{ label: cmsPage?.title || "About Orion One32" }]}
      />
      {cmsPage?.content_html && (
        <section className="border-b border-[#9B7954]/20 bg-white py-12 text-[#12161E]">
          <div
            className="prose prose-lg mx-auto max-w-5xl px-5 sm:px-8"
            dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(cmsPage.content_html) }}
          />
        </section>
      )}

      <section className="bg-[#F7F4EE] py-24 text-[#12161E]">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <ImageReveal
                src="/photo%20orion/photo/images%20(3).jpg"
                alt="Orion One32 India's First Freeport Retail European Promenade"
                aspectClass="aspect-[4/5]"
                parallax
              />
            </div>
            <div className="lg:col-span-6 space-y-6">
              <AnimatedHeading eyebrow="VISION & PHILOSOPHY" className="text-[#080B10]">
                Designed Around the Five Elements of Nature
              </AnimatedHeading>
              <p className="text-base leading-relaxed text-[#12161E]/80">
                Positioned at Plot No. A-9 in Sector 132 along the Noida-Greater Noida Expressway, Orion One32 reimagines the traditional IT/ITeS office park into an atmospheric, walkable European high-street and business sanctuary.
              </p>
              <p className="text-base leading-relaxed text-[#12161E]/80">
                With roughly 70% open landscaped space anchored by an expansive ~12,000 sq. m. central courtyard and serene reflection water bodies, the master layout harmonizes Vaastu-compliant spatial alignment with modern LEED Gold-rated sustainability goals.
              </p>
              <div className="border-l-2 border-[#9B7954] bg-white p-6">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9B7954]">
                  Statutory Transparency
                </p>
                <p className="mt-2 text-sm text-[#12161E]/80">
                  UP RERA Registration: <strong>{config.settings.rera_number || "UPRERAPRJ960554"}</strong> · Developer Reference: {config.settings.developer_name}
                </p>
              </div>
              <div className="flex flex-wrap gap-4 pt-2">
                <LuxuryButton href="/project-overview" variant="dark">
                  Explore Project Overview
                </LuxuryButton>
                <LuxuryButton href="/book-site-visit" variant="gold">
                  Book Private Tour
                </LuxuryButton>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-slate-200 bg-[#F8F6F2] py-14 text-[#16202C]">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {highlights.slice(0, 4).map((h) => (
              <div key={h.id} className="border border-slate-200 bg-white p-5">
                <div className="font-editorial text-3xl font-semibold text-[#0F243E]">
                  <AnimatedCounter value={h.value_number} prefix={h.prefix} suffix={h.suffix} />
                </div>
                <p className="mt-1 text-xs font-semibold uppercase tracking-[0.14em] text-slate-600">{h.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
