import React from "react";
import Link from "next/link";
import { ArrowUpRight, Clock } from "lucide-react";
import { PageHeroBanner } from "@/components/website/PageHeroBanner";
import { getPageBySlug, getPublishedBlogs } from "@/lib/repositories/content-repository";
import { buildDynamicMetadata } from "@/lib/seo/metadata";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  return buildDynamicMetadata({
    entityType: "page",
    entityKey: "blogs",
    fallbackTitle: "Journal, Blogs & Market Insights | Orion One32, Sector 132 Noida",
    fallbackDescription:
      "Read architectural essays, Noida Expressway connectivity analyses, and Sector 132 commercial real estate insights.",
    path: "/blogs",
  });
}

export default async function BlogsPage() {
  const [cmsPage, blogs] = await Promise.all([getPageBySlug("blogs"), getPublishedBlogs()]);

  return (
    <>
      <PageHeroBanner
        eyebrow="EDITORIAL JOURNAL"
        title={cmsPage?.hero_title || "Blogs & News"}
        subtitle={
          cmsPage?.hero_subtitle ||
          "Perspectives on Noida Expressway commercial architecture, infrastructure, and Sector 132 CBD."
        }
        imageUrl={cmsPage?.hero_image_url || "/photo%20orion/photo/about-freeport-office.jpg"}
        breadcrumbs={[{ label: cmsPage?.title || "Blogs & News" }]}
      />

      <section className="bg-[#F8F6F2] py-16 text-[#16202C] sm:py-20">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
            {blogs.map((post) => (
              <article
                key={post.id}
                className="group flex flex-col overflow-hidden border border-slate-200 bg-white shadow-sm transition hover:border-[#B88E4A] hover:shadow-md"
              >
                <Link href={`/blogs/${post.slug}`} prefetch={true} className="block aspect-[16/10] overflow-hidden bg-slate-100">
                  <img
                    src={post.featured_image_url || "/photo%20orion/photo/about-freeport-office.jpg"}
                    alt={post.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </Link>
                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8E6A34]">
                    <span>{post.category_name || "Insights"}</span>
                    <span className="inline-flex items-center gap-1 text-slate-500">
                      <Clock className="h-3 w-3" /> {post.read_time_minutes} min
                    </span>
                  </div>
                  <h2 className="mt-2.5 font-editorial text-2xl font-medium leading-snug text-[#0F243E]">
                    <Link href={`/blogs/${post.slug}`} prefetch={true} className="hover:text-[#B88E4A]">
                      {post.title}
                    </Link>
                  </h2>
                  {post.excerpt && (
                    <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-slate-600">
                      {post.excerpt}
                    </p>
                  )}
                  <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500">
                    <span>{formatDate(post.published_at)}</span>
                    <Link
                      href={`/blogs/${post.slug}`}
                      prefetch={true}
                      className="inline-flex items-center gap-1 font-semibold uppercase tracking-[0.16em] text-[#0F243E] hover:text-[#B88E4A]"
                    >
                      Read <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
