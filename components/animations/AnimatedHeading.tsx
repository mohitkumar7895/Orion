"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { cn } from "@/lib/utils";

gsap.registerPlugin(ScrollTrigger);

interface AnimatedHeadingProps {
  as?: "h1" | "h2" | "h3" | "h4";
  children: string;
  className?: string;
  eyebrow?: string;
  eyebrowClassName?: string;
  subtitle?: string;
  subtitleClassName?: string;
  align?: "left" | "center";
  immediate?: boolean;
}

export function AnimatedHeading({
  as: Tag = "h2",
  children,
  className,
  eyebrow,
  eyebrowClassName,
  subtitle,
  subtitleClassName,
  align = "left",
  immediate = false,
}: AnimatedHeadingProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const targets = el.querySelectorAll(".orion-reveal-item");
      const line = el.querySelector(".orion-gold-line");

      const animConfig = {
        y: 0,
        opacity: 1,
        duration: 0.9,
        stagger: 0.08,
        ease: "power3.out",
      };

      if (immediate) {
        gsap.fromTo(targets, { y: 28, opacity: 0 }, animConfig);
        if (line) gsap.fromTo(line, { scaleX: 0 }, { scaleX: 1, duration: 0.85, ease: "power3.out" });
      } else {
        gsap.fromTo(targets, { y: 32, opacity: 0 }, {
          ...animConfig,
          scrollTrigger: { trigger: el, start: "top 86%", once: true },
        });
        if (line) {
          gsap.fromTo(
            line,
            { scaleX: 0 },
            {
              scaleX: 1,
              duration: 0.9,
              ease: "power3.out",
              scrollTrigger: { trigger: el, start: "top 86%", once: true },
            }
          );
        }
      }
    }, containerRef);

    return () => ctx.revert();
  }, [immediate]);

  return (
    <div
      ref={containerRef}
      className={cn(align === "center" ? "mx-auto max-w-3xl text-center" : "max-w-3xl")}
    >
      {eyebrow && (
        <div
          className={cn(
            "orion-reveal-item mb-4 inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.28em] text-[#C9A66B]",
            align === "center" && "justify-center",
            eyebrowClassName
          )}
        >
          <span className="orion-gold-line inline-block h-[1px] w-8 origin-left bg-[#C9A66B]" />
          <span>{eyebrow}</span>
          {align === "center" && (
            <span className="orion-gold-line inline-block h-[1px] w-8 origin-right bg-[#C9A66B]" />
          )}
        </div>
      )}
      <Tag
        className={cn(
          "orion-reveal-item font-editorial text-4xl font-light leading-[1.08] tracking-[-0.01em] sm:text-5xl lg:text-6xl",
          className
        )}
      >
        {children}
      </Tag>
      {subtitle && (
        <p
          className={cn(
            "orion-reveal-item mt-5 text-base leading-relaxed opacity-80 sm:text-lg",
            subtitleClassName
          )}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}
