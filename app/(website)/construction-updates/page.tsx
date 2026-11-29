import React from "react";
import { PageHeroBanner } from "@/components/website/PageHeroBanner";
import { getConstructionUpdates, getPageBySlug } from "@/lib/repositories/content-repository";
import { buildDynamicMetadata } from "@/lib/seo/metadata";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  return buildDynamicMetadata({
    entityType: "page",
    entityKey: "construction-updates",
    fallbackTitle: "Construction Updates & Progress | Orion One32, Sector 132 Noida",
    fallbackDescription:
      "Track verified structural, facade, MEP, and central courtyard construction milestones at Orion One32, Sector 132, Noida.",
    path: "/construction-updates",
  });
}

export default async function ConstructionUpdatesPage() {
  const [cmsPage, updates] = await Promise.all([
    getPageBySlug("construction-updates"),
    getConstructionUpdates(),
  ]);

  return (
    <>
      <PageHeroBanner
        eyebrow="ON-SITE TRANSPARENCY"
        title={cmsPage?.hero_title || "Construction Progress Updates"}
        subtitle={cmsPage?.hero_subtitle || "Periodic engineering and site progress reports published directly via our CMS."}
        imageUrl={cmsPage?.hero_image_url || "/photo%20orion/photo/about-freeport-office.jpg"}
        breadcrumbs={[{ label: cmsPage?.title || "Construction Updates" }]}
      />

      <section className="bg-[#F8F6F2] py-16 text-[#16202C] sm:py-20">
        <div className="mx-auto max-w-5xl space-y-8 px-5 sm:px-8">
          {updates.map((u) => (
            <article
              key={u.id}
              className="grid grid-cols-1 overflow-hidden border border-slate-200 bg-white shadow-sm md:grid-cols-12"
            >
              <div className="flex items-center bg-[#F8F6F2] md:col-span-5">
                <img
                  src={u.cover_image_url || "/photo%20orion/photo/about-freeport-office.jpg"}
                  alt={u.title}
                  loading="lazy"
                  className="h-auto w-full object-contain"
                />
              </div>
              <div className="flex flex-col justify-between p-6 md:col-span-7">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#8E6A34]">
                    <span>{u.phase_label || "Site Milestone"}</span>
                    <span>{formatDate(u.update_date)}</span>
                  </div>
                  <h2 className="mt-2 font-editorial text-2xl font-medium text-[#0F243E] sm:text-3xl">{u.title}</h2>
                  {u.description && (
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{u.description}</p>
                  )}
                </div>

                <div className="mt-5">
                  <div className="flex justify-between text-xs uppercase tracking-[0.14em]">
                    <span className="text-slate-500">Stage Completion</span>
                    <span className="font-semibold text-[#0F243E]">{u.progress_percentage}%</span>
                  </div>
                  <div className="mt-2 h-2 w-full bg-slate-200">
                    <div
                      className="h-full bg-[#0F243E]"
                      style={{ width: `${Math.min(100, Math.max(0, u.progress_percentage))}%` }}
                    />
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
