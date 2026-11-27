import React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

interface PageHeroBannerProps {
  eyebrow?: string;
  title: string;
  subtitle?: string | null;
  imageUrl?: string | null;
  breadcrumbs?: { label: string; href?: string }[];
}

export function PageHeroBanner({
  eyebrow = "ORION ONE32 · SECTOR 132, NOIDA",
  title,
  subtitle,
  imageUrl = "/photo%20orion/photo/about-freeport-office.jpg",
  breadcrumbs,
}: PageHeroBannerProps) {
  return (
    <section className="relative overflow-hidden bg-[#0F243E] pb-14 pt-32 sm:pb-18 sm:pt-36">
      <div className="absolute inset-0">
        <img
          src={imageUrl || "/photo%20orion/photo/about-freeport-office.jpg"}
          alt={title}
          fetchPriority="high"
          className="h-full w-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0F243E]/92 via-[#0F243E]/78 to-[#0F243E]/55" />
      </div>

      <div className="relative z-10 mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
        {breadcrumbs && breadcrumbs.length > 0 && (
          <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-2 text-xs uppercase tracking-[0.18em] text-slate-300">
            <Link href="/" className="hover:text-[#D4B275]">
              Home
            </Link>
            {breadcrumbs.map((bc, idx) => (
              <React.Fragment key={bc.label}>
                <ChevronRight className="h-3.5 w-3.5 text-[#D4B275]" aria-hidden="true" />
                {bc.href && idx < breadcrumbs.length - 1 ? (
                  <Link href={bc.href} className="hover:text-[#D4B275]">
                    {bc.label}
                  </Link>
                ) : (
                  <span className="text-[#D4B275]">{bc.label}</span>
                )}
              </React.Fragment>
            ))}
          </nav>
        )}

        <div className="max-w-3xl">
          <div className="mb-3 inline-flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.26em] text-[#D4B275]">
            <span className="h-[1.5px] w-7 bg-[#D4B275]" />
            <span>{eyebrow}</span>
          </div>
          <h1 className="font-editorial text-4xl font-medium leading-[1.08] text-white sm:text-5xl lg:text-6xl">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-200 sm:text-base">
              {subtitle}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
