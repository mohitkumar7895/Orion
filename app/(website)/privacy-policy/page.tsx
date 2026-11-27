import React from "react";
import { PageHeroBanner } from "@/components/website/PageHeroBanner";
import { getPageBySlug, getSiteConfig } from "@/lib/repositories/content-repository";
import { buildDynamicMetadata } from "@/lib/seo/metadata";
import { sanitizeRichHtml } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  return buildDynamicMetadata({
    entityType: "page",
    entityKey: "privacy-policy",
    fallbackTitle: "Privacy Policy | Orion One32, Sector 132 Noida",
    fallbackDescription: "Privacy policy governing enquiry data handling for the Orion One32 website.",
    path: "/privacy-policy",
  });
}

export default async function PrivacyPolicyPage() {
  const [cmsPage, config] = await Promise.all([getPageBySlug("privacy-policy"), getSiteConfig()]);

  return (
    <>
      <PageHeroBanner
        eyebrow="LEGAL & GOVERNANCE"
        title={cmsPage?.hero_title || "Privacy Policy"}
        subtitle={cmsPage?.hero_subtitle || "Commitment to confidentiality and responsible data protection."}
        imageUrl={cmsPage?.hero_image_url || undefined}
        breadcrumbs={[{ label: cmsPage?.title || "Privacy Policy" }]}
      />
      <section className="bg-[#F7F4EE] py-20 text-[#12161E]">
        <div className="mx-auto max-w-3xl space-y-6 px-5 text-sm leading-relaxed sm:px-8 sm:text-base">
          {cmsPage?.content_html ? (
            <div className="prose prose-lg max-w-none" dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(cmsPage.content_html) }} />
          ) : (
            <>
          <h2 className="font-editorial text-3xl text-[#080B10]">1. Information We Collect</h2>
          <p>
            When you submit an enquiry, book a site visit, or request project brochures on this website, we collect only the details you voluntarily provide—such as your full name, telephone number, email address, preferred space category, budget range, and message—along with standard technical metadata (IP address, UTM campaign parameters, and page source) for lead attribution and security protection.
          </p>
          <h2 className="font-editorial text-3xl text-[#080B10]">2. Purpose of Processing</h2>
          <p>
            Your information is used solely to respond to your enquiries about Orion One32 (Sector 132, Noida), share verified project documentation, schedule site visits, and provide requested commercial advisory follow-ups. We do not sell or rent your personal contact information to unrelated third parties.
          </p>
          <h2 className="font-editorial text-3xl text-[#080B10]">3. Data Security & Retention</h2>
          <p>
            All lead records are stored in access-controlled MySQL databases protected by authenticated role-based access control (RBAC) and encrypted transport. To request updates or deletion of your enquiry records, contact{" "}
            <a href={`mailto:${config.settings.email_public}`} className="font-semibold text-[#9B7954] underline">
              {config.settings.email_public}
            </a>.
          </p>
            </>
          )}
        </div>
      </section>
    </>
  );
}
