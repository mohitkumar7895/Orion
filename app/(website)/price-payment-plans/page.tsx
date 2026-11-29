import React from "react";
import { PageHeroBanner } from "@/components/website/PageHeroBanner";
import { SiteVisitForm } from "@/components/forms/SiteVisitForm";
import { RegistrationPriceGate } from "@/components/website/RegistrationPriceGate";
import { getPageBySlug, getPaymentPlans } from "@/lib/repositories/content-repository";
import { buildDynamicMetadata } from "@/lib/seo/metadata";
import { safeJsonParse } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  return buildDynamicMetadata({
    entityType: "page",
    entityKey: "price-payment-plans",
    fallbackTitle: "Price & Payment Plans | Orion One32, Sector 132 Noida",
    fallbackDescription:
      "Review indicative construction-linked and milestone payment plans for Orion One32 and request the latest developer-authorized unit price sheet.",
    path: "/price-payment-plans",
  });
}

export default async function PricePaymentPlansPage() {
  const [cmsPage, plans] = await Promise.all([
    getPageBySlug("price-payment-plans"),
    getPaymentPlans(),
  ]);

  return (
    <>
      <PageHeroBanner
        eyebrow="TRANSPARENT STRUCTURES"
        title={cmsPage?.hero_title || "Price & Payment Plans"}
        subtitle={
          cmsPage?.hero_subtitle ||
          "Request the latest developer-authorized price sheet and review indicative milestone payment schedules."
        }
        imageUrl={cmsPage?.hero_image_url || "/images/retail/food-court-dining.jpg"}
        breadcrumbs={[{ label: cmsPage?.title || "Price & Payment Plans" }]}
      />

      <section className="bg-[#F7F4EE] py-20 text-[#12161E] sm:py-28">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <RegistrationPriceGate
            title="Unlock Verified Price List & Payment Plans"
            subtitle="Please register your contact details below or via our quick form to unlock unit pricing tables, payment plan milestones, and downloadable schedules."
            ctaLabel="Register to Unlock Price & Payment Plans"
            brochureId={2}
            brochureTitle="Verified Price List & Availability Sheet"
          >
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
              {plans.map((plan) => (
                <div key={plan.id} className="border border-[#9B7954]/25 bg-white p-8">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#9B7954]">
                      {plan.plan_type}
                    </span>
                    {plan.property_category && (
                      <span className="bg-[#F7F4EE] px-3 py-1 text-xs text-[#080B10]">
                        {plan.property_category}
                      </span>
                    )}
                  </div>
                  <h2 className="mt-3 font-editorial text-3xl text-[#080B10]">{plan.title}</h2>
                  {plan.summary && <p className="mt-2 text-sm text-[#12161E]/75">{plan.summary}</p>}

                  <div className="mt-6 overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-[#9B7954]/25 text-[11px] uppercase tracking-[0.18em] text-[#9B7954]">
                        <tr>
                          <th className="py-3">Milestone Stage</th>
                          <th className="py-3 text-right">Allocation</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#9B7954]/15">
                        {safeJsonParse<{ stage: string; percentage: string; note?: string }[]>(
                          plan.milestones_json,
                          []
                        ).map((m) => (
                          <tr key={m.stage}>
                            <td className="py-3.5 pr-4">
                              <span className="block font-medium text-[#080B10]">{m.stage}</span>
                              {m.note && <span className="text-xs text-[#12161E]/60">{m.note}</span>}
                            </td>
                            <td className="py-3.5 text-right font-semibold text-[#9B7954]">
                              {m.percentage}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {plan.disclaimer && (
                    <p className="mt-6 border-t border-[#9B7954]/15 pt-4 text-xs text-[#12161E]/60">
                      {plan.disclaimer}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </RegistrationPriceGate>

          <div className="mx-auto mt-14 max-w-3xl border border-slate-200 bg-white p-7 text-[#16202C] shadow-md sm:p-10">
            <h2 className="font-editorial text-3xl font-medium text-[#0F243E]">Request Verified Price List</h2>
            <p className="mt-1.5 text-sm text-slate-600">
              Pricing varies by floor level, frontage, unit area, and current developer schedule. Submit your details for the official price sheet.
            </p>
            <div className="mt-6">
              <SiteVisitForm mode="contact" theme="light" />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
