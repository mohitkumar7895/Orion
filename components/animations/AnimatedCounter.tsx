"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface AnimatedCounterProps {
  value: string;
  prefix?: string | null;
  suffix?: string | null;
  className?: string;
}

export function AnimatedCounter({ value, prefix, suffix, className }: AnimatedCounterProps) {
  const numeric = Number(String(value).replace(/,/g, ""));
  const isNumeric = !Number.isNaN(numeric) && String(value).trim() !== "" && /^\d+(\.\d+)?$/.test(String(value).replace(/,/g, ""));
  const [display, setDisplay] = useState(isNumeric ? "0" : value);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!isNumeric || !ref.current) {
      setDisplay(value);
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDisplay(numeric.toLocaleString("en-IN"));
      return;
    }

    const obj = { val: 0 };
    const ctx = gsap.context(() => {
      gsap.to(obj, {
        val: numeric,
        duration: 1.5,
        ease: "power2.out",
        scrollTrigger: {
          trigger: ref.current,
          start: "top 90%",
          once: true,
        },
        onUpdate: () => {
          setDisplay(Math.round(obj.val).toLocaleString("en-IN"));
        },
      });
    }, ref);

    return () => ctx.revert();
  }, [isNumeric, numeric, value]);

  return (
    <span ref={ref} className={className}>
      {prefix || ""}
      {display}
      {suffix || ""}
    </span>
  );
}
