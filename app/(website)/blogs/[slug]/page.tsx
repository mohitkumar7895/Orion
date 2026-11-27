import React from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Clock } from "lucide-react";
import { PageHeroBanner } from "@/components/website/PageHeroBanner";
import { getBlogBySlug } from "@/lib/repositories/content-repository";
import { buildBlogJsonLd, buildDynamicMetadata } from "@/lib/seo/metadata";
import { formatDate, sanitizeRichHtml } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getBlogBySlug(slug);
  if (!post) return { title: "Article Not Found" };
  return buildDynamicMetadata({
    entityType: "blog",
    entityKey: post.slug,
    fallbackTitle: post.meta_title || `${post.title} | Orion One32 Journal`,
    fallbackDescription: post.meta_description || post.excerpt || post.title,
    fallbackImage: post.featured_image_url || undefined,
    path: `/blogs/${post.slug}`,
  });
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getBlogBySlug(slug);
  if (!post) notFound();

  const jsonLd = buildBlogJsonLd(post);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <PageHeroBanner
        eyebrow={post.category_name || "ORION JOURNAL"}
        title={post.title}
        subtitle={post.excerpt}
        imageUrl={post.featured_image_url}
        breadcrumbs={[
          { label: "Blogs & News", href: "/blogs" },
          { label: post.title },
        ]}
      />

      <article className="bg-[#F7F4EE] py-20 text-[#12161E]">
        <div className="mx-auto max-w-3xl px-5 sm:px-8">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#9B7954]/25 pb-5 text-xs uppercase tracking-[0.18em] text-[#9B7954]">
            <span>By {post.author_name}</span>
            <span>{formatDate(post.published_at)}</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" /> {post.read_time_minutes} min read
            </span>
          </div>

          <div
            className="prose prose-lg max-w-none prose-headings:font-editorial prose-headings:font-normal prose-headings:text-[#080B10] prose-p:leading-relaxed prose-p:text-[#12161E]/85"
            dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(post.content_html) }}
          />

          <div className="mt-12 border-t border-[#9B7954]/25 pt-8">
            <Link
              href="/blogs"
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#080B10] hover:text-[#9B7954]"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Return to Journal</span>
            </Link>
          </div>
        </div>
      </article>
    </>
  );
}
