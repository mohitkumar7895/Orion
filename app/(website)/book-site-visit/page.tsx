import React from "react";
import { PageHeroBanner } from "@/components/website/PageHeroBanner";
import { SiteVisitForm } from "@/components/forms/SiteVisitForm";
import { getPageBySlug } from "@/lib/repositories/content-repository";
import { buildDynamicMetadata } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  return buildDynamicMetadata({
    entityType: "page",
    entityKey: "book-site-visit",
    fallbackTitle: "Book a Private Site Visit | Orion One32, Sector 132 Noida",
    fallbackDescription:
      "Schedule a guided private site visit to Orion One32, Sector 132, Noida Expressway with our senior commercial advisors.",
    path: "/book-site-visit",
  });
}

export default async function BookSiteVisitPage() {
  const cmsPage = await getPageBySlug("book-site-visit");

  return (
    <>
      <PageHeroBanner
        eyebrow="PRIVATE CONCIERGE TOUR"
        title={cmsPage?.hero_title || "Book a Site Visit"}
        subtitle={
          cmsPage?.hero_subtitle ||
          "Experience the 10-acre campus, European promenade, and Grade-A commercial formats firsthand in Sector 132, Noida."
        }
        imageUrl={cmsPage?.hero_image_url || "/images/amenities/central-courtyard.jpg"}
        breadcrumbs={[{ label: cmsPage?.title || "Book a Site Visit" }]}
      />

      <section className="bg-[#F8F6F2] py-16 text-[#16202C] sm:py-20">
        <div className="mx-auto max-w-4xl px-5 sm:px-8">
          <div className="border border-slate-200 bg-white p-7 shadow-md sm:p-10">
            <h2 className="font-editorial text-3xl font-medium text-[#0F243E] sm:text-4xl">
              Reserve Your Hosted Site Appointment
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Select your preferred date and time slot below. Our site concierge will confirm your visit shortly.
            </p>
            <div className="mt-6">
              <SiteVisitForm mode="site_visit" theme="light" />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
