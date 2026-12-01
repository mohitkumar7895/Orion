"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ArrowUpRight, Calendar, Download, MapPin } from "lucide-react";
import { LuxuryButton } from "@/components/ui/LuxuryButton";
import { useEnquiryModal } from "@/lib/context/enquiry-context";
import type { HeroBanner } from "@/lib/types";
import { cn } from "@/lib/utils";

interface LuxuryHeroProps {
  banners: HeroBanner[];
  reraNumber?: string;
}

export function LuxuryHero({ banners, reraNumber = "UPRERAPRJ960554" }: LuxuryHeroProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const contentRef = useRef<HTMLDivElement>(null);
  const { openEnquiry } = useEnquiryModal();

  const slides = banners.length ? banners : [];
  const active = slides[activeIndex] || slides[0];

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 7000);
    return () => clearInterval(timer);
  }, [slides.length]);

  useEffect(() => {
    if (!contentRef.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".hero-stagger",
        { y: 18, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.65, stagger: 0.08, ease: "power3.out" }
      );
    }, contentRef);
    return () => ctx.revert();
  }, [activeIndex]);

  if (!active) return null;

  const isPosterSlide = active.media_url.includes("website-opening");

  if (isPosterSlide) {
    return (
      <section
        aria-label="Orion One32 Hero Showcase"
        className="w-full bg-[#0F243E] pt-20 sm:pt-24"
      >
        <div className="mx-auto max-w-[1440px]">
          <img
            src={active.media_url}
            alt={active.alt_text || active.title || "Orion One32 Sector 132 Noida"}
            fetchPriority="high"
            decoding="sync"
            className="mx-auto h-auto max-h-[82dvh] w-full object-contain"
          />
        </div>

        <div
          ref={contentRef}
          className="border-t border-white/15 bg-[#0F243E] px-5 py-5 text-white sm:px-8 lg:px-12"
        >
          <div className="mx-auto flex max-w-[1400px] flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-medium tracking-wider text-slate-100">
              <span className="inline-flex items-center gap-1.5 text-[#E6C88B]">
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                {active.location_label || "Plot No. A-9, Sector 132, Noida Expressway"}
              </span>
              <span className="text-white/35">|</span>
              <span>UP RERA: {reraNumber}</span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <LuxuryButton href={active.primary_cta_url || "#spaces"} variant="gold" size="sm">
                <span>{active.primary_cta_label || "Explore Spaces"}</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </LuxuryButton>

              <LuxuryButton
                onClick={() =>
                  openEnquiry({
                    title: "Download Official Brochure",
                    subtitle: "Access Orion One32 floor plans, specifications, and verified pricing.",
                    category: "brochure_request",
                    brochureId: 1,
                    brochureTitle: "Orion One32 — Official Floor Plans & Project Dossier (PDF)",
                  })
                }
                variant="outline"
                size="sm"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>{active.secondary_cta_label || "Brochure"}</span>
              </LuxuryButton>

              <LuxuryButton href={active.tertiary_cta_url || "/book-site-visit"} variant="ivory" size="sm">
                <Calendar className="h-4 w-4 text-[#B88E4A]" aria-hidden="true" />
                <span>{active.tertiary_cta_label || "Book Site Visit"}</span>
              </LuxuryButton>
            </div>
          </div>

          {slides.length > 1 && (
            <div className="mx-auto mt-4 flex max-w-[1400px] items-center gap-2.5" role="tablist" aria-label="Hero slides">
              {slides.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  aria-selected={idx === activeIndex}
                  aria-label={`View slide ${idx + 1}`}
                  onClick={() => setActiveIndex(idx)}
                  className={cn(
                    "h-2 rounded-full transition-all duration-300 cursor-pointer",
                    idx === activeIndex ? "w-8 bg-[#E6C88B]" : "w-2 bg-white/40 hover:bg-white/75"
                  )}
                />
              ))}
            </div>
          )}
        </div>
      </section>
    );
  }

  return (
    <section
      aria-label="Orion One32 Hero Showcase"
      className="relative flex min-h-[84dvh] w-full items-center overflow-hidden bg-[#0F243E] pb-14 pt-28 sm:min-h-[88dvh] sm:pb-16 sm:pt-32"
    >
      {/* Background Architectural Media */}
      <div className="absolute inset-0">
        {slides.map((slide, idx) => {
          const isCurrent = idx === activeIndex;
          return (
            <div
              key={slide.id}
              aria-hidden={!isCurrent}
              className={cn(
                "absolute inset-0 transition-opacity duration-700 ease-out",
                isCurrent ? "opacity-100" : "pointer-events-none opacity-0"
              )}
            >
              {slide.media_type === "video" ? (
                <video
                  src={slide.media_url}
                  poster={slide.poster_url || undefined}
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload={idx === 0 ? "metadata" : "none"}
                  className="h-full w-full object-cover"
                />
              ) : (
                <img
                  src={slide.media_url}
                  alt={slide.alt_text || slide.title}
                  fetchPriority={idx === 0 ? "high" : "low"}
                  loading={idx === 0 ? undefined : "lazy"}
                  decoding={idx === 0 ? "sync" : "async"}
                  className={cn(
                    "h-full w-full object-cover transition-transform duration-[7000ms] ease-out",
                    isCurrent ? "scale-105" : "scale-100"
                  )}
                />
              )}
              {/* Clean Royal Navy atmospheric overlay — vibrant & professional, zero pitch black */}
              <div className="absolute inset-0 bg-gradient-to-r from-[#0F243E]/88 via-[#0F243E]/55 to-[#0F243E]/25" />
            </div>
          );
        })}
      </div>

      {/* Foreground Content */}
      <div
        ref={contentRef}
        className="relative z-10 mx-auto w-full max-w-[1400px] px-5 sm:px-8 lg:px-12"
      >
        <div className="max-w-3xl">
          {active.eyebrow && (
            <div className="hero-stagger mb-4 inline-flex items-center gap-2.5 border border-white/25 bg-[#0F243E]/65 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.24em] text-[#E6C88B] backdrop-blur-md">
              <span className="h-1.5 w-1.5 rounded-full bg-[#E6C88B]" />
              <span>{active.eyebrow}</span>
            </div>
          )}

          <h1 className="hero-stagger font-editorial text-[clamp(2.35rem,6.5vw,4.75rem)] font-medium leading-[1.06] tracking-[-0.01em] text-white">
            {active.title}
          </h1>

          {active.subtitle && (
            <p className="hero-stagger mt-4 max-w-xl text-sm leading-relaxed text-slate-100/92 sm:text-base lg:text-lg">
              {active.subtitle}
            </p>
          )}

          <div className="hero-stagger mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium tracking-wider text-slate-100">
            <span className="inline-flex items-center gap-1.5 text-[#E6C88B]">
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              {active.location_label || "Sector 132, Noida Expressway"}
            </span>
            <span className="text-white/40">|</span>
            <span>UP RERA: {reraNumber}</span>
          </div>

          <div className="hero-stagger mt-8 flex flex-wrap items-center gap-3">
            <LuxuryButton href={active.primary_cta_url || "#spaces"} variant="gold" size="md">
              <span>{active.primary_cta_label || "Explore Spaces"}</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </LuxuryButton>

            <LuxuryButton
              onClick={() =>
                openEnquiry({
                  title: "Download Official Brochure",
                  subtitle: "Access Orion One32 floor plans, specifications, and verified pricing.",
                  category: "brochure_request",
                  brochureId: 1,
                  brochureTitle: "Orion One32 — Official Floor Plans & Project Dossier (PDF)",
                })
              }
              variant="outline"
              size="md"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>{active.secondary_cta_label || "Brochure"}</span>
            </LuxuryButton>

            <LuxuryButton href={active.tertiary_cta_url || "/book-site-visit"} variant="ivory" size="md">
              <Calendar className="h-4 w-4 text-[#B88E4A]" aria-hidden="true" />
              <span>{active.tertiary_cta_label || "Book Site Visit"}</span>
            </LuxuryButton>
          </div>
        </div>

        {slides.length > 1 && (
          <div className="mt-10 flex items-center gap-2.5" role="tablist" aria-label="Hero slides">
            {slides.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={idx === activeIndex}
                aria-label={`Slide ${idx + 1}: ${s.title}`}
                onClick={() => setActiveIndex(idx)}
                className={cn(
                  "h-1.5 rounded-full transition-all duration-300 cursor-pointer",
                  idx === activeIndex ? "w-10 bg-[#E6C88B]" : "w-5 bg-white/40 hover:bg-white/70"
                )}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
