import React from "react";
import { PageHeroBanner } from "@/components/website/PageHeroBanner";
import { PropertyCard } from "@/components/website/PropertyCard";
import { SiteVisitForm } from "@/components/forms/SiteVisitForm";
import { AnimatedHeading } from "@/components/animations/AnimatedHeading";
import { getPageBySlug, getProperties, getPropertyCategories } from "@/lib/repositories/content-repository";
import { sanitizeRichHtml } from "@/lib/utils";

interface CategoryPageProps {
  categorySlug: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  heroImage: string;
  editorialHeading: string;
  editorialBody: string;
  highlights: { title: string; desc: string }[];
}

export async function PropertyCategoryPageView({
  categorySlug,
  eyebrow,
  title,
  subtitle,
  heroImage,
  editorialHeading,
  editorialBody,
  highlights,
}: CategoryPageProps) {
  const [cmsPage, properties, categories] = await Promise.all([
    getPageBySlug(categorySlug),
    getProperties({ categorySlug }),
    getPropertyCategories(),
  ]);
  const allFallback = properties.length ? properties : await getProperties();
  const cat = categories.find((c) => c.slug === categorySlug);

  return (
    <>
      <PageHeroBanner
        eyebrow={eyebrow}
        title={cmsPage?.hero_title || title}
        subtitle={cmsPage?.hero_subtitle || subtitle}
        imageUrl={cmsPage?.hero_image_url || cat?.featured_image_url || heroImage}
        breadcrumbs={[
          { label: "Properties", href: "/project-overview" },
          { label: cmsPage?.title || title },
        ]}
      />

      {cmsPage?.content_html && (
        <section className="border-b border-[#9B7954]/20 bg-white py-12 text-[#12161E]">
          <div
            className="prose prose-lg mx-auto max-w-5xl px-5 sm:px-8"
            dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(cmsPage.content_html) }}
          />
        </section>
      )}

      {/* Editorial Narrative */}
      <section className="bg-[#F8F6F2] py-16 text-[#16202C] sm:py-20">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <AnimatedHeading eyebrow="SPATIAL ARCHITECTURE" className="text-[#0F243E]">
                {editorialHeading}
              </AnimatedHeading>
              <p className="mt-5 text-base leading-relaxed text-slate-600">{editorialBody}</p>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-6">
              {highlights.map((h) => (
                <div key={h.title} className="border border-slate-200 bg-white p-6 shadow-sm">
                  <h3 className="font-editorial text-2xl font-medium text-[#0F243E]">{h.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{h.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Listings */}
      <section className="bg-white py-16 text-[#16202C] sm:py-20">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
          <AnimatedHeading eyebrow="AVAILABLE FORMATS" subtitle="All specifications and pricing are verified on enquiry." className="text-[#0F243E]">
            {`${title} Configurations`}
          </AnimatedHeading>
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {allFallback.map((p) => (
              <PropertyCard key={p.id} property={p} />
            ))}
          </div>
        </div>
      </section>

      {/* Advisory Form */}
      <section className="border-t border-slate-200 bg-[#F8F6F2] py-16 text-[#16202C]">
        <div className="mx-auto max-w-4xl px-5 sm:px-8">
          <AnimatedHeading align="center" eyebrow="PRIVATE CONSULTATION" subtitle="Request floor layouts, unit availability, and official developer documentation." className="text-[#0F243E]">
            {`Enquire for ${title}`}
          </AnimatedHeading>
          <div className="mt-8 border border-slate-200 bg-white p-6 shadow-md sm:p-9">
            <SiteVisitForm mode="site_visit" theme="light" defaultSpace={title} />
          </div>
        </div>
      </section>
    </>
  );
}
