"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";

export function LuxuryPreloader({ enabled = true }: { enabled?: boolean }) {
  const [visible, setVisible] = useState(false);
  const overlayRef = useRef<HTMLDivElement>(null);
  const emblemRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!enabled) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (sessionStorage.getItem("orion_preloader_seen")) return;

    sessionStorage.setItem("orion_preloader_seen", "1");
    setVisible(true);
  }, [enabled]);

  useEffect(() => {
    if (!visible || !overlayRef.current) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => setVisible(false),
      });

      tl.fromTo(
        emblemRef.current,
        { opacity: 0, y: 12, letterSpacing: "0.38em" },
        { opacity: 1, y: 0, letterSpacing: "0.28em", duration: 0.38, ease: "power3.out" }
      )
        .fromTo(
          lineRef.current,
          { scaleX: 0 },
          { scaleX: 1, duration: 0.3, ease: "power2.inOut" },
          "-=0.2"
        )
        .to(overlayRef.current, {
          yPercent: -100,
          duration: 0.42,
          ease: "power4.inOut",
          delay: 0.08,
        });
    }, overlayRef);

    return () => ctx.revert();
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      ref={overlayRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[100] flex flex-col items-center justify-center bg-white"
    >
      <div ref={emblemRef} className="text-center">
        <img
          src="/images/logo/orion-logo.png"
          alt="Orion One32"
          width={220}
          height={60}
          className="mx-auto h-14 w-auto object-contain sm:h-16"
        />
        <p className="mt-3 text-[11px] uppercase tracking-[0.38em] text-[#0F243E]/70">
          Sector 132 · Noida Expressway
        </p>
      </div>
      <div
        ref={lineRef}
        className="mt-7 h-[2px] w-44 origin-center bg-gradient-to-r from-transparent via-[#B88E4A] to-transparent"
      />
    </div>
  );
}
