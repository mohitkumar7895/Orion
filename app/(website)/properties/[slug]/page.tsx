import React from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Building2, Check, Maximize2, ShieldCheck } from "lucide-react";
import { PageHeroBanner } from "@/components/website/PageHeroBanner";
import { SiteVisitForm } from "@/components/forms/SiteVisitForm";
import { GatedDownloadButton } from "@/components/website/GatedDownloadButton";
import { getPropertyBySlug } from "@/lib/repositories/content-repository";
import { buildDynamicMetadata, buildPropertyJsonLd } from "@/lib/seo/metadata";
import { sanitizeRichHtml } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const property = await getPropertyBySlug(slug);
  if (!property) return { title: "Property Not Found" };
  return buildDynamicMetadata({
    entityType: "property",
    entityKey: property.slug,
    fallbackTitle: property.meta_title || `${property.title} | Orion One32, Sector 132 Noida`,
    fallbackDescription:
      property.meta_description ||
      property.short_description ||
      `Explore ${property.title} at Orion One32, Sector 132, Noida.`,
    fallbackImage: property.featured_image_url || undefined,
    path: `/properties/${property.slug}`,
  });
}

export default async function PropertyDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const property = await getPropertyBySlug(slug);
  if (!property) notFound();

  const jsonLd = buildPropertyJsonLd(property);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <PageHeroBanner
        eyebrow={property.category_name || "COMMERCIAL SPACE"}
        title={property.title}
        subtitle={property.short_description}
        imageUrl={property.featured_image_url}
        breadcrumbs={[
          { label: "Properties", href: "/project-overview" },
          { label: property.title },
        ]}
      />

      <section className="bg-[#F8F6F2] py-14 text-[#16202C] sm:py-20">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
          <Link
            href="/project-overview"
            className="mb-6 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#0F243E] hover:text-[#B88E4A]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to All Commercial Spaces</span>
          </Link>

          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            {/* Main Details */}
            <div className="space-y-10 lg:col-span-8">
              <div className="overflow-hidden border border-slate-200 bg-[#F8F6F2]">
                <img
                  src={property.featured_image_url || "/photo%20orion/photo/about-freeport-office.jpg"}
                  alt={property.title}
                  className="h-auto w-full object-contain"
                />
              </div>

              {/* Key Facts Grid */}
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                {[
                  { label: "Unit Sizes", value: property.unit_size_label || "Flexible Plates" },
                  { label: "Pricing", value: "On Registration" },
                  { label: "Tower / Block", value: property.tower_block || "Orion One32 Campus" },
                  { label: "UP RERA", value: property.rera_number || "UPRERAPRJ960554" },
                ].map((fact) => (
                  <div key={fact.label} className="border border-slate-200 bg-white p-4">
                    <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8E6A34]">
                      {fact.label}
                    </span>
                    <span className="mt-1.5 block text-sm font-semibold text-[#0F243E]">{fact.value}</span>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <GatedDownloadButton
                  label="Unlock Verified Price List"
                  title={`Unlock Price List — ${property.title}`}
                  subtitle="Register your contact details to receive verified unit pricing and availability."
                  brochureId={2}
                />
                <GatedDownloadButton
                  label="Unlock & Download Floor Plan PDF"
                  title={`Download Floor Plan — ${property.title}`}
                  subtitle="Register your details to unlock the official floor plan dossier (PDF)."
                  brochureId={1}
                />
              </div>

              {/* Description */}
              {property.full_description && (
                <div className="space-y-3 border border-slate-200 bg-white p-6">
                  <h2 className="font-editorial text-3xl font-medium text-[#0F243E]">
                    Architectural Overview
                  </h2>
                  <div
                    className="prose max-w-none text-sm leading-relaxed text-slate-600 sm:text-base"
                    dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(property.full_description) }}
                  />
                </div>
              )}

              {/* Features */}
              {property.features && property.features.length > 0 && (
                <div>
                  <h2 className="font-editorial text-3xl font-medium text-[#0F243E]">
                    Key Highlights & Features
                  </h2>
                  <ul className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                    {property.features.map((f) => (
                      <li
                        key={f.id}
                        className="flex items-start gap-3 border border-slate-200 bg-white p-4 text-sm text-slate-700"
                      >
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#B88E4A]" />
                        <span>{f.feature_text}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Technical Specifications */}
              {property.specifications && property.specifications.length > 0 && (
                <div>
                  <h2 className="font-editorial text-3xl font-medium text-[#0F243E]">
                    Technical Specifications
                  </h2>
                  <div className="mt-5 overflow-x-auto border border-slate-200 bg-white">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-slate-200 bg-[#0F243E] text-[11px] uppercase tracking-[0.18em] text-[#E6C88B]">
                        <tr>
                          <th className="px-5 py-3">Category</th>
                          <th className="px-5 py-3">Specification</th>
                          <th className="px-5 py-3">Details</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {property.specifications.map((s) => (
                          <tr key={s.id}>
                            <td className="px-5 py-3 font-medium text-[#8E6A34]">{s.spec_group}</td>
                            <td className="px-5 py-3 font-semibold text-[#0F243E]">{s.spec_label}</td>
                            <td className="px-5 py-3 text-slate-600">{s.spec_value}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Floor Plan Preview */}
              {property.floor_plan_url && (
                <div>
                  <h2 className="font-editorial text-3xl font-medium text-[#0F243E]">
                    Typical Floor Plan
                  </h2>
                  <div className="mt-5 border border-slate-200 bg-[#F4F1EA] p-4">
                    <img
                      src={property.floor_plan_url}
                      alt={`${property.title} Floor Plan`}
                      loading="lazy"
                      className="w-full object-contain"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Sticky Lead Sidebar */}
            <aside className="lg:col-span-4">
              <div className="sticky top-24 border border-slate-200 bg-white p-6 shadow-md">
                <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#8E6A34]">
                  <Building2 className="h-4 w-4" />
                  <span>Direct Advisory Desk</span>
                </div>
                <h2 className="font-editorial text-2xl font-medium text-[#0F243E]">
                  Request Availability & Pricing
                </h2>
                <p className="mt-1.5 text-sm text-slate-600">
                  Receive verified floor sheets and payment plans for{" "}
                  <strong className="text-[#0F243E]">{property.title}</strong>.
                </p>

                <div className="mt-5">
                  <SiteVisitForm mode="site_visit" theme="light" defaultSpace={property.title} />
                </div>

                <div className="mt-5 flex items-center gap-2 border-t border-slate-100 pt-4 text-xs text-slate-600">
                  <ShieldCheck className="h-4 w-4 text-[#B88E4A]" />
                  <span>UP RERA: {property.rera_number || "UPRERAPRJ960554"}</span>
                </div>
                <div className="mt-1.5 flex items-center gap-2 text-xs text-slate-600">
                  <Maximize2 className="h-4 w-4 text-[#B88E4A]" />
                  <span>Area: {property.unit_size_label}</span>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
