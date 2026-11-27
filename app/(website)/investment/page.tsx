import React from "react";
import { PageHeroBanner } from "@/components/website/PageHeroBanner";
import { AnimatedHeading } from "@/components/animations/AnimatedHeading";
import { SiteVisitForm } from "@/components/forms/SiteVisitForm";
import { getPageBySlug, getPaymentPlans, getSiteConfig } from "@/lib/repositories/content-repository";
import { buildDynamicMetadata } from "@/lib/seo/metadata";
import { safeJsonParse } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  return buildDynamicMetadata({
    entityType: "page",
    entityKey: "investment",
    fallbackTitle: "Commercial Investment Opportunities | Orion One32, Sector 132 Noida",
    fallbackDescription:
      "Evaluate the Sector 132 CBD business ecosystem, expressway location advantages, and transparent construction-linked payment structures at Orion One32.",
    path: "/investment",
  });
}

export default async function InvestmentPage() {
  const [cmsPage, paymentPlans, config] = await Promise.all([
    getPageBySlug("investment"),
    getPaymentPlans(),
    getSiteConfig(),
  ]);

  return (
    <>
      <PageHeroBanner
        eyebrow="COMMERCIAL REAL ESTATE PERSPECTIVE"
        title={cmsPage?.hero_title || "Investment Opportunities"}
        subtitle={cmsPage?.hero_subtitle || "Anchored in Sector 132's established corporate CBD along the Noida-Greater Noida Expressway."}
        imageUrl={cmsPage?.hero_image_url || "/photo%20orion/photo/about-freeport-office.jpg"}
        breadcrumbs={[{ label: cmsPage?.title || "Investment Opportunities" }]}
      />

      <section className="bg-[#F7F4EE] py-24 text-[#12161E]">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <AnimatedHeading eyebrow="FUNDAMENTAL DRIVERS" className="text-[#080B10]">
            Why Discerning Investors Evaluate Sector 132
          </AnimatedHeading>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[
              { title: "Operational MNC Corridor", body: "Surrounded by operational global enterprises including Adobe, Infosys, TCS, and IT/ITeS employers sustaining workspace and retail demand." },
              { title: "Integrated Mixed-Use Resilience", body: "Balanced exposure across Grade-A offices, European high-street retail, dining, and serviced studio suites within one 10-acre campus." },
              { title: "High-Density Residential Catchment", body: "Adjacent to Jaypee Wishtown, ATS sectors, and premier institutions like Step By Step School and Amity University." },
              { title: "Expressway & Metro Access", body: "~1.5 km from Noida-Greater Noida Expressway and ~5–7 mins from Aqua Line Sector 137 Metro Station." },
              { title: "Dual International Airport Link", body: "Direct corridor linkage to IGI Airport (New Delhi) and the upcoming Noida International Airport (Jewar)." },
              { title: "Statutory UP RERA Compliance", body: `Officially registered under UP RERA (${config.settings.rera_number || "UPRERAPRJ960554"}) for independent verification.` },
            ].map((item) => (
              <div key={item.title} className="border border-[#9B7954]/25 bg-white p-7">
                <h3 className="font-editorial text-2xl text-[#080B10]">{item.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-[#12161E]/75">{item.body}</p>
              </div>
            ))}
          </div>

          <div className="mt-10 border-l-2 border-[#9B7954] bg-white p-6 text-xs leading-relaxed text-[#12161E]/75">
            <strong>Regulatory & Financial Disclosure:</strong> Commercial real estate investments are subject to market risks, leasing cycles, and prevailing statutory regulations. This portal does not make guaranteed return, assured rental, or lease guarantee commitments unless expressly supported by official, signed developer documentation.
          </div>
        </div>
      </section>

      <section className="bg-white py-16 text-[#16202C]">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-6">
              <AnimatedHeading eyebrow="INDICATIVE SCHEDULES" className="text-[#0F243E]">
                Transparent Payment Plans
              </AnimatedHeading>
              {paymentPlans.map((plan) => (
                <div key={plan.id} className="border border-slate-200 bg-[#F8F6F2] p-6">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8E6A34]">{plan.plan_type}</span>
                  <h3 className="mt-1 font-editorial text-2xl font-medium text-[#0F243E]">{plan.title}</h3>
                  <ul className="mt-4 divide-y divide-slate-200 text-sm">
                    {safeJsonParse<{ stage: string; percentage: string }[]>(plan.milestones_json, []).map((m) => (
                      <li key={m.stage} className="flex justify-between py-2.5">
                        <span className="text-slate-700">{m.stage}</span>
                        <span className="font-semibold text-[#0F243E]">{m.percentage}</span>
                      </li>
                    ))}
                  </ul>
                  {plan.disclaimer && <p className="mt-3 text-xs text-slate-500">{plan.disclaimer}</p>}
                </div>
              ))}
            </div>
            <div className="lg:col-span-6">
              <div className="border border-slate-200 bg-[#F8F6F2] p-7 sm:p-9">
                <h2 className="font-editorial text-3xl font-medium text-[#0F243E]">
                  Request Commercial Investment Consultation
                </h2>
                <p className="mt-1.5 text-sm text-slate-600">
                  Receive verified price lists, unit availability, and RERA documentation directly from our advisory desk.
                </p>
                <div className="mt-5">
                  <SiteVisitForm mode="investment" theme="light" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
