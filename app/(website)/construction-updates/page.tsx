import React from "react";
import { PageHeroBanner } from "@/components/website/PageHeroBanner";
import { GalleryLightbox } from "@/components/website/GalleryLightbox";
import { getConstructionUpdates, getPageBySlug } from "@/lib/repositories/content-repository";
import { CONSTRUCTION_GALLERY_IMAGES } from "@/lib/db/fallback-data";
import { buildDynamicMetadata } from "@/lib/seo/metadata";
import type { GalleryCategory } from "@/lib/types";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

const CONSTRUCTION_GALLERY_CATEGORIES: GalleryCategory[] = [
  { id: 8, name: "On-Site Progress", slug: "construction", sort_order: 1, is_active: 1 },
];

export async function generateMetadata() {
  return buildDynamicMetadata({
    entityType: "page",
    entityKey: "construction-updates",
    fallbackTitle: "Construction Updates & Progress | Orion One32, Sector 132 Noida",
    fallbackDescription:
      "Track verified structural, facade, MEP, and central courtyard construction milestones and latest site photos at Orion One32, Sector 132, Noida.",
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
        subtitle={
          cmsPage?.hero_subtitle ||
          "Latest on-site engineering, tower elevation, facade, and interior finishing progress at Orion One32."
        }
        imageUrl="/images/construction/construction-19.jpeg"
        breadcrumbs={[{ label: cmsPage?.title || "Construction Updates" }]}
      />

      <section className="bg-[#F8F6F2] py-16 text-[#16202C] sm:py-20">
        <div className="mx-auto max-w-6xl space-y-12 px-5 sm:px-8">
          <div className="space-y-8">
            {updates.map((u) => (
              <article
                key={u.id}
                className="grid grid-cols-1 overflow-hidden border border-slate-200 bg-white shadow-sm md:grid-cols-12"
              >
                <div className="flex items-center bg-[#F8F6F2] md:col-span-5">
                  <img
                    src={u.cover_image_url || "/images/construction/construction-01.jpeg"}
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

          <div className="border-t border-slate-200 pt-12">
            <div className="mb-8">
              <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#8E6A34]">
                SITE PHOTOGRAPHY GALLERY
              </span>
              <h2 className="mt-2 font-editorial text-3xl font-medium text-[#0F243E] sm:text-4xl">
                Latest On-Site Construction Photos
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Click any photograph to view full screen across external towers, retail promenade framing, lift lobbies, and finishing works.
              </p>
            </div>

            <GalleryLightbox
              images={CONSTRUCTION_GALLERY_IMAGES}
              categories={CONSTRUCTION_GALLERY_CATEGORIES}
            />
          </div>
        </div>
      </section>
    </>
  );
}
