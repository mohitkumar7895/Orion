"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Building2,
  CheckCircle2,
  FileText,
  Lock,
  MapPin,
  ShieldCheck,
} from "lucide-react";
import { LuxuryHero } from "@/components/website/LuxuryHero";
import { AnimatedHeading } from "@/components/animations/AnimatedHeading";
import { ImageReveal } from "@/components/animations/ImageReveal";
import { AnimatedCounter } from "@/components/animations/AnimatedCounter";
import { LuxuryButton } from "@/components/ui/LuxuryButton";
import { PropertyShowcase } from "@/components/website/PropertyShowcase";
import { FloorPlanViewer } from "@/components/website/FloorPlanViewer";
import { GalleryLightbox } from "@/components/website/GalleryLightbox";
import { FaqAccordion } from "@/components/website/FaqAccordion";
import { SiteVisitForm } from "@/components/forms/SiteVisitForm";
import { DynamicIcon } from "@/components/shared/DynamicIcon";
import { RegistrationPriceGate } from "@/components/website/RegistrationPriceGate";
import { useEnquiryModal } from "@/lib/context/enquiry-context";
import type {
  Amenity,
  Brochure,
  ConstructionUpdate,
  FaqItem,
  FloorPlan,
  GalleryCategory,
  GalleryImage,
  HeroBanner,
  LocationLandmark,
  PageSection,
  PaymentPlan,
  ProjectHighlight,
  Property,
  PropertyCategory,
  SiteConfigBundle,
} from "@/lib/types";
import { formatDate, safeJsonParse } from "@/lib/utils";

export interface SectionRendererData {
  config: SiteConfigBundle;
  heroBanners: HeroBanner[];
  highlights: ProjectHighlight[];
  categories: PropertyCategory[];
  properties: Property[];
  amenities: Amenity[];
  gallery: { categories: GalleryCategory[]; images: GalleryImage[] };
  floorPlans: FloorPlan[];
  paymentPlans: PaymentPlan[];
  brochures: Brochure[];
  constructionUpdates: ConstructionUpdate[];
  landmarks: LocationLandmark[];
  faqs: FaqItem[];
}

export function SectionRenderer({
  sections,
  data,
}: {
  sections: PageSection[];
  data: SectionRendererData;
}) {
  const { openEnquiry } = useEnquiryModal();
  const { settings } = data.config;

  return (
    <>
      {sections
        .filter((s) => s.is_enabled === 1)
        .map((section) => {
          switch (section.section_type) {
            case "hero_banner":
              return (
                <LuxuryHero
                  key={section.id}
                  banners={data.heroBanners}
                  reraNumber={settings.rera_number || "UPRERAPRJ960554"}
                />
              );

            case "project_highlights":
              return (
                <section
                  id="highlights"
                  key={section.id}
                  className="border-b border-slate-200 bg-white py-10 sm:py-12"
                >
                  <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
                    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                      {data.highlights.slice(0, 4).map((item) => (
                        <div
                          key={item.id}
                          className="flex items-start gap-3.5 border border-slate-200 bg-[#F8F6F2] p-4 sm:p-5"
                        >
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center bg-[#0F243E] text-[#E6C88B]">
                            <DynamicIcon name={item.icon_name} className="h-4 w-4" />
                          </div>
                          <div className="min-w-0">
                            <div className="font-editorial text-2xl font-semibold text-[#0F243E] sm:text-3xl">
                              <AnimatedCounter
                                value={item.value_number}
                                prefix={item.prefix}
                                suffix={item.suffix}
                              />
                            </div>
                            <p className="mt-0.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-600">
                              {item.label}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>
              );

            case "about_editorial":
              return (
                <section key={section.id} className="bg-white py-16 text-[#16202C] sm:py-20">
                  <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
                    <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
                      <div className="lg:col-span-5">
                        <ImageReveal
                          src={section.background_image_url || "/photo%20orion/photo/images%20(3).jpg"}
                          alt={section.title || "About Orion One32"}
                          aspectClass=""
                          fit="contain"
                          className="border-slate-200 bg-[#F8F6F2]"
                        />
                      </div>
                      <div className="lg:col-span-7">
                        <AnimatedHeading
                          eyebrow={section.eyebrow || "ABOUT ORION ONE32"}
                          subtitle={section.subtitle || undefined}
                          className="text-[#0F243E]"
                        >
                          {section.title || "An Icon of European High-Street & Grade-A Enterprise"}
                        </AnimatedHeading>

                        {section.description && (
                          <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
                            {section.description}
                          </p>
                        )}

                        <div className="mt-6 grid grid-cols-1 gap-4 border-y border-slate-200 py-5 sm:grid-cols-2">
                          <div>
                            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8E6A34]">
                              European High-Street
                            </p>
                            <p className="mt-1 text-sm text-slate-600">
                              India&apos;s First Freeport Retail with lake-facing plazas and 12,000 sq. m. courtyard.
                            </p>
                          </div>
                          <div>
                            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8E6A34]">
                              LEED Gold Workspaces
                            </p>
                            <p className="mt-1 text-sm text-slate-600">
                              Column-free Grade-A IT/ITeS floor plates designed for 24x7 global operations.
                            </p>
                          </div>
                        </div>

                        <div className="mt-7 flex flex-wrap gap-3">
                          <LuxuryButton href={section.cta_primary_url || "/about"} variant="dark">
                            <span>{section.cta_primary_label || "Read More"}</span>
                            <ArrowUpRight className="h-4 w-4 text-[#E6C88B]" />
                          </LuxuryButton>
                          <LuxuryButton href="/master-plan" variant="ivory">
                            Master Plan
                          </LuxuryButton>
                        </div>
                      </div>
                    </div>

                    {/* Official Orion Walkthrough Video */}
                    <div className="mt-12 border border-slate-200 bg-[#081A24] p-2 shadow-xl sm:mt-14">
                      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-white">
                        <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E6C88B]">
                          Project Walkthrough Film
                        </span>
                        <span className="text-xs text-white/75">
                          Orion One32 · Sector 132, Noida Expressway
                        </span>
                      </div>
                      <video
                        controls
                        playsInline
                        preload="metadata"
                        poster={section.background_image_url || "/photo%20orion/photo/images%20(3).jpg"}
                        className="aspect-video w-full bg-black object-cover"
                      >
                        <source
                          src="https://www.orion132.com/images/orion-walkthrough.mp4"
                          type="video/mp4"
                        />
                        Your browser does not support embedded walkthrough video playback.
                      </video>
                    </div>
                  </div>
                </section>
              );

            case "property_showcase":
              return (
                <section id="spaces" key={section.id} className="bg-[#F8F6F2] py-16 text-[#16202C] sm:py-20">
                  <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
                    <div className="mb-9 flex flex-col items-start justify-between gap-4 lg:flex-row lg:items-end">
                      <AnimatedHeading
                        eyebrow={section.eyebrow || "COMMERCIAL FORMATS"}
                        subtitle={section.subtitle || undefined}
                        className="text-[#0F243E]"
                      >
                        {section.title || "Explore Premium Spaces"}
                      </AnimatedHeading>
                      <LuxuryButton href="/project-overview" variant="ivory" size="sm">
                        <span>All Spaces</span>
                        <ArrowUpRight className="h-4 w-4" />
                      </LuxuryButton>
                    </div>
                    <PropertyShowcase properties={data.properties} categories={data.categories} />
                  </div>
                </section>
              );

            case "amenities_grid":
              return (
                <section key={section.id} className="bg-white py-16 text-[#16202C] sm:py-20">
                  <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
                    <div className="mb-9 flex flex-col items-start justify-between gap-4 lg:flex-row lg:items-end">
                      <AnimatedHeading
                        eyebrow={section.eyebrow || "PROJECT AMENITIES"}
                        subtitle={section.subtitle || undefined}
                        className="text-[#0F243E]"
                      >
                        {section.title || "World-Class Infrastructure"}
                      </AnimatedHeading>
                      <LuxuryButton href="/amenities" variant="ivory" size="sm">
                        <span>All Amenities</span>
                        <ArrowUpRight className="h-4 w-4" />
                      </LuxuryButton>
                    </div>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                      {data.amenities.slice(0, 6).map((amenity) => (
                        <div
                          key={amenity.id}
                          className="flex items-start gap-4 border border-slate-200 bg-[#F8F6F2] p-5 transition hover:border-[#B88E4A]"
                        >
                          <span className="flex h-11 w-11 shrink-0 items-center justify-center bg-[#0F243E] text-[#E6C88B]">
                            <DynamicIcon name={amenity.icon_name} className="h-5 w-5" />
                          </span>
                          <div>
                            <h3 className="font-editorial text-xl font-medium text-[#0F243E]">
                              {amenity.title}
                            </h3>
                            {amenity.description && (
                              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                                {amenity.description}
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>
              );

            case "floor_plans_viewer":
              return (
                <section key={section.id} className="bg-[#F8F6F2] py-16 text-[#16202C] sm:py-20">
                  <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
                    <div className="mb-8 flex flex-col items-start justify-between gap-4 lg:flex-row lg:items-end">
                      <AnimatedHeading
                        eyebrow={section.eyebrow || "SPATIAL PRECISION"}
                        subtitle={section.subtitle || undefined}
                        className="text-[#0F243E]"
                      >
                        {section.title || "Master Plan & Floor Plans"}
                      </AnimatedHeading>
                      <LuxuryButton href="/floor-plans" variant="dark" size="sm">
                        <span>All Floor Plans</span>
                        <ArrowUpRight className="h-4 w-4 text-[#E6C88B]" />
                      </LuxuryButton>
                    </div>
                    <FloorPlanViewer plans={data.floorPlans} />
                  </div>
                </section>
              );

            case "strategic_location":
              return (
                <section key={section.id} className="bg-white py-16 text-[#16202C] sm:py-20">
                  <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
                    <div className="mb-8 flex flex-col items-start justify-between gap-4 lg:flex-row lg:items-end">
                      <AnimatedHeading
                        eyebrow={section.eyebrow || "SECTOR 132 · NOIDA EXPRESSWAY"}
                        subtitle={section.subtitle || undefined}
                        className="text-[#0F243E]"
                      >
                        {section.title || "Strategic Location & Connectivity"}
                      </AnimatedHeading>
                      <LuxuryButton href="/location" variant="ivory" size="sm">
                        <span>Full Connectivity</span>
                        <ArrowUpRight className="h-4 w-4" />
                      </LuxuryButton>
                    </div>

                    <div className="grid grid-cols-1 gap-7 lg:grid-cols-12">
                      <div className="space-y-4 lg:col-span-6">
                        <div className="overflow-hidden border border-slate-200 bg-white p-2">
                          <img
                            src="/images/location/location-map.jpg"
                            alt="Orion One32 Sector 132 Noida Proximity Location Map"
                            loading="lazy"
                            className="h-auto w-full bg-[#F8F6F2] object-contain"
                          />
                        </div>
                        <div className="h-[260px] overflow-hidden border border-slate-200 bg-slate-100">
                          <iframe
                            title="Orion One32 Sector 132 Noida Location Map"
                            src={
                              settings.map_embed_url ||
                              "https://www.google.com/maps?q=Orion+One32+Sector+132+Noida&output=embed"
                            }
                            loading="lazy"
                            referrerPolicy="no-referrer-when-downgrade"
                            className="h-full w-full border-0"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:col-span-6">
                        {data.landmarks.slice(0, 6).map((lm) => (
                          <div
                            key={lm.id}
                            className="border border-slate-200 bg-[#F8F6F2] p-4 transition hover:border-[#B88E4A]"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8E6A34]">
                                {lm.category.replace("_", " ")}
                              </span>
                              <span className="bg-[#0F243E] px-2 py-0.5 text-[10px] font-semibold text-[#E6C88B]">
                                {lm.travel_time_label}
                              </span>
                            </div>
                            <h3 className="mt-2 font-editorial text-lg font-medium text-[#0F243E]">
                              {lm.name}
                            </h3>
                            <p className="mt-1 flex items-center gap-1 text-xs text-slate-600">
                              <MapPin className="h-3.5 w-3.5 text-[#B88E4A]" aria-hidden="true" />
                              <span>{lm.distance_label}</span>
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </section>
              );

            case "site_visit_cta":
              return (
                <section key={section.id} className="border-t border-slate-200 bg-[#F8F6F2] py-16 text-[#16202C] sm:py-20">
                  <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
                    <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
                      {/* Concise FAQ + Concierge Highlights on Left */}
                      <div className="space-y-6 lg:col-span-5">
                        <AnimatedHeading
                          eyebrow={section.eyebrow || "PRIVATE ADVISORY"}
                          subtitle={section.subtitle || undefined}
                          className="text-[#0F243E]"
                        >
                          {section.title || "Book Your Site Visit"}
                        </AnimatedHeading>

                        <ul className="space-y-3 text-sm text-slate-700">
                          <li className="flex items-start gap-2.5">
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#B88E4A]" />
                            <span>Guided site walkthrough in Sector 132, Noida Expressway.</span>
                          </li>
                          <li className="flex items-start gap-2.5">
                            <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-[#B88E4A]" />
                            <span>Verified unit availability, floor layouts & payment plans.</span>
                          </li>
                          <li className="flex items-start gap-2.5">
                            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#B88E4A]" />
                            <span>UP RERA Registered: {settings.rera_number || "UPRERAPRJ960554"}</span>
                          </li>
                        </ul>

                        {data.faqs.length > 0 && (
                          <div className="pt-2">
                            <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8E6A34]">
                              Quick Answers
                            </p>
                            <FaqAccordion faqs={data.faqs.slice(0, 4)} />
                          </div>
                        )}
                      </div>

                      {/* Clean Executive Form Card on Right */}
                      <div className="lg:col-span-7">
                        <div className="border border-slate-200 bg-white p-6 shadow-md sm:p-9">
                          <h3 className="font-editorial text-2xl font-medium text-[#0F243E] sm:text-3xl">
                            Schedule a Guided Tour or Request Pricing
                          </h3>
                          <p className="mt-1 text-sm text-slate-600">
                            Fill in your preferred slot below and our advisor will confirm shortly.
                          </p>
                          <div className="mt-5">
                            <SiteVisitForm mode="site_visit" theme="light" />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </section>
              );

            /* Optional Admin-Toggleable Sections (can be enabled on any page in /admin/pages) */
            case "photo_gallery":
              return (
                <section key={section.id} className="bg-white py-16 text-[#16202C] sm:py-20">
                  <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
                    <div className="mb-8 flex items-end justify-between gap-4">
                      <AnimatedHeading eyebrow={section.eyebrow || "GALLERY"} className="text-[#0F243E]">
                        {section.title || "Architectural Gallery"}
                      </AnimatedHeading>
                      <LuxuryButton href="/gallery" variant="ivory" size="sm">
                        Full Gallery
                      </LuxuryButton>
                    </div>
                    <GalleryLightbox categories={data.gallery.categories} images={data.gallery.images} theme="light" />
                  </div>
                </section>
              );

            case "construction_updates":
              return (
                <section key={section.id} className="bg-[#F8F6F2] py-16 text-[#16202C] sm:py-20">
                  <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
                    <AnimatedHeading eyebrow="PROGRESS" className="text-[#0F243E]">
                      {section.title || "Construction Updates"}
                    </AnimatedHeading>
                    <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
                      {data.constructionUpdates.slice(0, 3).map((update) => (
                        <article key={update.id} className="overflow-hidden border border-slate-200 bg-white">
                          <img
                            src={update.cover_image_url || "/photo%20orion/photo/about-freeport-office.jpg"}
                            alt={update.title}
                            loading="lazy"
                            className="aspect-[16/10] w-full bg-[#F8F6F2] object-contain"
                          />
                          <div className="p-5">
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8E6A34]">
                              {formatDate(update.update_date)} · {update.progress_percentage}%
                            </p>
                            <h3 className="mt-1.5 font-editorial text-xl font-medium text-[#0F243E]">{update.title}</h3>
                          </div>
                        </article>
                      ))}
                    </div>
                  </div>
                </section>
              );

            case "brochure_download":
              return (
                <section key={section.id} className="bg-white py-16 text-[#16202C] sm:py-20">
                  <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
                    <AnimatedHeading eyebrow="OFFICIAL DOSSIERS" className="text-[#0F243E]">
                      {section.title || "Brochures & Payment Plans"}
                    </AnimatedHeading>
                    <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                      {data.brochures.map((doc) => (
                        <div key={doc.id} className="flex flex-col justify-between border border-slate-200 bg-[#F8F6F2] p-5">
                          <div>
                            <FileText className="h-5 w-5 text-[#0F243E]" />
                            <h3 className="mt-3 font-editorial text-xl font-medium text-[#0F243E]">{doc.title}</h3>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              openEnquiry({
                                title: `Unlock & Download: ${doc.title}`,
                                subtitle: "Please register your contact details to unlock and download this official document.",
                                category: "brochure_request",
                                brochureId: doc.id,
                                brochureTitle: doc.title,
                              })
                            }
                            className="mt-5 flex w-full items-center justify-center gap-2 bg-[#0F243E] py-2.5 text-[11px] font-semibold uppercase tracking-wider text-white cursor-pointer"
                          >
                            <Lock className="h-3.5 w-3.5 text-[#B88E4A]" /> Unlock & Download
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>
              );

            case "faq_accordion":
              return (
                <section key={section.id} className="bg-white py-16 text-[#16202C] sm:py-20">
                  <div className="mx-auto max-w-4xl px-5 sm:px-8">
                    <AnimatedHeading align="center" eyebrow="FAQ" className="text-[#0F243E]">
                      {section.title || "Frequently Asked Questions"}
                    </AnimatedHeading>
                    <div className="mt-8">
                      <FaqAccordion faqs={data.faqs} />
                    </div>
                  </div>
                </section>
              );

            case "investment_overview":
              return (
                <section key={section.id} className="bg-[#F8F6F2] py-16 text-[#16202C] sm:py-20">
                  <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
                    <AnimatedHeading eyebrow="COMMERCIAL OVERVIEW" className="text-[#0F243E]">
                      {section.title || "Investment Opportunities"}
                    </AnimatedHeading>
                    {data.paymentPlans[0] && (
                      <div className="mt-6 max-w-2xl">
                        <RegistrationPriceGate
                          title="Unlock Verified Price & Payment Schedule"
                          subtitle="Register your contact details to view construction-linked payment milestones and verified pricing."
                          ctaLabel="Register to View Price & Payment Plan"
                          brochureId={3}
                          brochureTitle="Detailed Payment Plans Schedule"
                        >
                          <div className="border border-slate-200 bg-white p-6">
                            <h3 className="font-editorial text-2xl text-[#0F243E]">{data.paymentPlans[0].title}</h3>
                            <ul className="mt-4 divide-y divide-slate-100 text-sm">
                              {safeJsonParse<{ stage: string; percentage: string }[]>(data.paymentPlans[0].milestones_json, []).map((m) => (
                                <li key={m.stage} className="flex justify-between py-2">
                                  <span className="text-slate-700">{m.stage}</span>
                                  <span className="font-semibold text-[#0F243E]">{m.percentage}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </RegistrationPriceGate>
                      </div>
                    )}
                    <div className="mt-6">
                      <Link href="/investment" className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#0F243E] hover:text-[#B88E4A]">
                        Read Investment Guide <ArrowUpRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>
                </section>
              );

            case "architectural_experience":
            case "rich_text_block":
            default:
              return (
                <section key={section.id} className="bg-white py-14 text-[#16202C]">
                  <div className="mx-auto max-w-4xl px-5 sm:px-8">
                    {section.title && (
                      <AnimatedHeading eyebrow={section.eyebrow || undefined} className="text-[#0F243E]">
                        {section.title}
                      </AnimatedHeading>
                    )}
                    {section.description && <p className="mt-4 text-sm leading-relaxed text-slate-600">{section.description}</p>}
                  </div>
                </section>
              );
          }
        })}
    </>
  );
}
