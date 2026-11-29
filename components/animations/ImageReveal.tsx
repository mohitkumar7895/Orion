"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { cn } from "@/lib/utils";

gsap.registerPlugin(ScrollTrigger);

interface ImageRevealProps {
  src: string;
  alt: string;
  className?: string;
  aspectClass?: string;
  fit?: "cover" | "contain";
  priority?: boolean;
  parallax?: boolean;
}

export function ImageReveal({
  src,
  alt,
  className,
  aspectClass = "",
  fit = "contain",
  priority = false,
  parallax = false,
}: ImageRevealProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const img = imgRef.current;
    if (!wrap || !img || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        wrap,
        { clipPath: "inset(8% 0% 0% 0%)", opacity: 0.7 },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          opacity: 1,
          duration: 1.05,
          ease: "power3.out",
          scrollTrigger: { trigger: wrap, start: "top 86%", once: true },
        }
      );

      if (parallax && window.innerWidth >= 768) {
        gsap.fromTo(
          img,
          { scale: 1.12, yPercent: -4 },
          {
            scale: 1.02,
            yPercent: 4,
            ease: "none",
            scrollTrigger: {
              trigger: wrap,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          }
        );
      }
    }, wrapRef);

    return () => ctx.revert();
  }, [parallax]);

  return (
    <div
      ref={wrapRef}
      className={cn(
        "relative overflow-hidden border border-[#C9A66B]/20 bg-[#0E131C]",
        aspectClass,
        className
      )}
    >
      <img
        ref={imgRef}
        src={src || "/images/gallery/highlights8.jpg"}
        alt={alt}
        loading={priority ? undefined : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        decoding={priority ? "sync" : "async"}
        onError={(e) => {
          const target = e.currentTarget;
          if (!target.dataset.fallback) {
            target.dataset.fallback = "1";
            target.src = "/images/gallery/highlights8.jpg";
          }
        }}
        className={cn(
          "w-full transition-transform duration-700 ease-out",
          fit === "contain" ? "h-auto object-contain" : "h-full object-cover"
        )}
      />
    </div>
  );
}
