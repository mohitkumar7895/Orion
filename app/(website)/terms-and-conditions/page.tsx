import React from "react";
import { PageHeroBanner } from "@/components/website/PageHeroBanner";
import { getPageBySlug, getSiteConfig } from "@/lib/repositories/content-repository";
import { buildDynamicMetadata } from "@/lib/seo/metadata";
import { sanitizeRichHtml } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  return buildDynamicMetadata({
    entityType: "page",
    entityKey: "terms-and-conditions",
    fallbackTitle: "Terms & Conditions | Orion One32, Sector 132 Noida",
    fallbackDescription: "Terms and conditions for accessing the Orion One32 informational real estate website.",
    path: "/terms-and-conditions",
  });
}

export default async function TermsConditionsPage() {
  const [cmsPage, config] = await Promise.all([getPageBySlug("terms-and-conditions"), getSiteConfig()]);

  return (
    <>
      <PageHeroBanner
        eyebrow="LEGAL & GOVERNANCE"
        title={cmsPage?.hero_title || "Terms & Conditions"}
        subtitle={cmsPage?.hero_subtitle || "Governing use of this informational real estate portal."}
        imageUrl={cmsPage?.hero_image_url || undefined}
        breadcrumbs={[{ label: cmsPage?.title || "Terms & Conditions" }]}
      />
      <section className="bg-[#F7F4EE] py-20 text-[#12161E]">
        <div className="mx-auto max-w-3xl space-y-6 px-5 text-sm leading-relaxed sm:px-8 sm:text-base">
          {cmsPage?.content_html ? (
            <div className="prose prose-lg max-w-none" dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(cmsPage.content_html) }} />
          ) : (
            <>
          <h2 className="font-editorial text-3xl text-[#080B10]">1. Informational Purpose Only</h2>
          <p>
            Content, architectural imagery, unit sizes, floor layouts, and indicative payment schedules published on this website are provided solely for general informational purposes and do not constitute an offer to sell, solicitation, or binding legal agreement.
          </p>
          <h2 className="font-editorial text-3xl text-[#080B10]">2. Independent Verification</h2>
          <p>
            All prospective buyers and commercial lessees are advised to independently verify specifications, statutory approvals, delivery timelines, and terms directly against the official UP RERA portal ({config.settings.rera_number || "UPRERAPRJ960554"}) and the formal Builder-Buyer Agreement before making any financial commitment.
          </p>
          <h2 className="font-editorial text-3xl text-[#080B10]">3. Intellectual Property</h2>
          <p>
            Website layout, bespoke software architecture, and custom editorial materials remain protected under applicable copyright laws. Official project trademarks belong to their respective registered owners.
          </p>
            </>
          )}
        </div>
      </section>
    </>
  );
}
