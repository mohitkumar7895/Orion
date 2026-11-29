import React from "react";
import { Clock, Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import { PageHeroBanner } from "@/components/website/PageHeroBanner";
import { SiteVisitForm } from "@/components/forms/SiteVisitForm";
import { getPageBySlug, getSiteConfig } from "@/lib/repositories/content-repository";
import { buildDynamicMetadata } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  return buildDynamicMetadata({
    entityType: "page",
    entityKey: "contact",
    fallbackTitle: "Contact Us | Orion One32, Sector 132 Noida",
    fallbackDescription:
      "Connect with the Orion One32 commercial advisory desk at Plot No. A-9, Sector 132, Noida Expressway.",
    path: "/contact",
  });
}

export default async function ContactPage() {
  const [cmsPage, config] = await Promise.all([getPageBySlug("contact"), getSiteConfig()]);
  const { settings } = config;

  return (
    <>
      <PageHeroBanner
        eyebrow="PRIVATE ADVISORY & CONCIERGE"
        title={cmsPage?.hero_title || "Contact Us"}
        subtitle={
          cmsPage?.hero_subtitle ||
          "Reach our commercial real estate specialists for verified unit availability, floor plans, and private consultations."
        }
        imageUrl={cmsPage?.hero_image_url || "/images/project/architectural-experience.jpg"}
        breadcrumbs={[{ label: cmsPage?.title || "Contact Us" }]}
      />

      <section className="bg-[#F8F6F2] py-16 text-[#16202C] sm:py-20">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-5">
              <div className="border border-slate-200 bg-white p-7 shadow-sm">
                <h2 className="font-editorial text-3xl font-medium text-[#0F243E]">Site & Advisory Office</h2>
                <ul className="mt-5 space-y-4 text-sm text-slate-700">
                  <li className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#B88E4A]" />
                    <span>{settings.project_address}</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <Phone className="h-5 w-5 shrink-0 text-[#B88E4A]" />
                    <a href={`tel:${settings.phone_tel || "+918287569844"}`} className="hover:text-[#0F243E]">
                      {settings.phone_display || "+91 82875 69844"}
                    </a>
                  </li>
                  <li className="flex items-center gap-3">
                    <Mail className="h-5 w-5 shrink-0 text-[#B88E4A]" />
                    <a
                      href={`mailto:${settings.email_redirect || "growthrealtechnoida@gmail.com"}`}
                      className="hover:text-[#0F243E]"
                    >
                      {settings.email_public || "enquiry@orion132noida.in"}
                    </a>
                  </li>
                  <li className="flex items-center gap-3">
                    <Clock className="h-5 w-5 shrink-0 text-[#B88E4A]" />
                    <span>{settings.office_hours}</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <ShieldCheck className="h-5 w-5 shrink-0 text-[#B88E4A]" />
                    <span>UP RERA: {settings.rera_number || "UPRERAPRJ960554"}</span>
                  </li>
                </ul>
              </div>

              <div className="overflow-hidden border border-slate-200 bg-white p-2 shadow-sm">
                <p className="px-2 pb-2 pt-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8E6A34]">
                  Official Location &amp; Proximity Map
                </p>
                <img
                  src="/images/location/location-map.jpg"
                  alt="Orion One32 Sector 132 Noida Official Location Map"
                  className="h-auto w-full bg-[#F8F6F2] object-contain"
                />
              </div>

              <div className="overflow-hidden border border-slate-200 bg-white">
                <iframe
                  title="Orion One32 Sector 132 Noida Map"
                  src={settings.map_embed_url || "https://www.google.com/maps?q=Orion+One32+Sector+132+Noida&output=embed"}
                  loading="lazy"
                  className="h-64 w-full border-0"
                />
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="border border-slate-200 bg-white p-7 shadow-sm sm:p-9">
                <h2 className="font-editorial text-3xl font-medium text-[#0F243E]">Send a Direct Enquiry</h2>
                <p className="mt-1.5 text-sm text-slate-600">
                  Every enquiry is logged securely in our CRM with a unique reference number.
                </p>
                <div className="mt-6">
                  <SiteVisitForm mode="contact" theme="light" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
