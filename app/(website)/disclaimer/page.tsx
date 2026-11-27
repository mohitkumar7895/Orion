import React from "react";
import { ExternalLink, ShieldCheck } from "lucide-react";
import { PageHeroBanner } from "@/components/website/PageHeroBanner";
import { getPageBySlug, getSiteConfig } from "@/lib/repositories/content-repository";
import { buildDynamicMetadata } from "@/lib/seo/metadata";
import { sanitizeRichHtml } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  return buildDynamicMetadata({
    entityType: "page",
    entityKey: "disclaimer",
    fallbackTitle: "RERA & Legal Disclaimer | Orion One32, Sector 132 Noida",
    fallbackDescription: "Statutory UP RERA disclosure and legal disclaimer for Orion One32 (UPRERAPRJ960554).",
    path: "/disclaimer",
  });
}

export default async function DisclaimerPage() {
  const [cmsPage, config] = await Promise.all([getPageBySlug("disclaimer"), getSiteConfig()]);
  const { settings } = config;

  return (
    <>
      <PageHeroBanner
        eyebrow="STATUTORY DISCLOSURE"
        title={cmsPage?.hero_title || "RERA & Legal Disclaimer"}
        subtitle={cmsPage?.hero_subtitle || `UP RERA Registration Reference: ${settings.rera_number || "UPRERAPRJ960554"}`}
        imageUrl={cmsPage?.hero_image_url || undefined}
        breadcrumbs={[{ label: cmsPage?.title || "Disclaimer" }]}
      />
      <section className="bg-[#F7F4EE] py-20 text-[#12161E]">
        <div className="mx-auto max-w-3xl space-y-6 px-5 text-sm leading-relaxed sm:px-8 sm:text-base">
          {cmsPage?.content_html ? (
            <div className="prose prose-lg max-w-none" dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(cmsPage.content_html) }} />
          ) : null}
          <div className="border border-[#9B7954]/35 bg-white p-6">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#9B7954]">
              <ShieldCheck className="h-4 w-4" />
              <span>Official UP RERA Reference</span>
            </div>
            <p className="mt-2 font-mono text-lg text-[#080B10]">
              {settings.rera_number || "UPRERAPRJ960554"}
            </p>
            <a
              href={settings.rera_verification_url || "https://www.up-rera.in/projects"}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#9B7954] hover:underline"
            >
              <span>Verify Directly on UP RERA Portal</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
          <p>{settings.footer_disclaimer}</p>
          <p>
            All placeholder architectural graphics labeled as temporary placeholders are purely visual wireframes until replaced with official developer-approved project photography through the CMS Media Library. No guaranteed financial returns, assured rental yields, or binding commercial offers are implied on this platform.
          </p>
        </div>
      </section>
    </>
  );
}
