"use client";

import React, { useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { cn } from "@/lib/utils";

interface LuxuryButtonProps {
  children: React.ReactNode;
  href?: string;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  variant?: "gold" | "outline" | "dark" | "ivory";
  size?: "sm" | "md" | "lg";
  className?: string;
  disabled?: boolean;
  magnetic?: boolean;
  external?: boolean;
}

export function LuxuryButton({
  children,
  href,
  onClick,
  type = "button",
  variant = "gold",
  size = "md",
  className,
  disabled = false,
  magnetic = true,
  external = false,
}: LuxuryButtonProps) {
  const ref = useRef<HTMLElement>(null);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!magnetic || disabled || typeof window === "undefined") return;
    if (window.innerWidth < 1024 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left - rect.width / 2) * 0.16;
    const y = (e.clientY - rect.top - rect.height / 2) * 0.16;
    gsap.to(el, { x, y, duration: 0.35, ease: "power2.out" });
  };

  const handleMouseLeave = () => {
    const el = ref.current;
    if (!el) return;
    gsap.to(el, { x: 0, y: 0, duration: 0.45, ease: "elastic.out(1, 0.5)" });
  };

  const styles = cn(
    "group relative inline-flex min-h-[44px] touch-manipulation items-center justify-center gap-2.5 overflow-hidden uppercase tracking-[0.2em] font-medium transition-all duration-200 active:scale-[0.97] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed",
    size === "sm" && "px-5 py-2.5 text-[11px]",
    size === "md" && "px-7 py-3.5 text-xs",
    size === "lg" && "px-9 py-4 text-xs",
    variant === "gold" &&
      "bg-[#B88E4A] text-white hover:bg-[#9F7837] border border-[#B88E4A]",
    variant === "outline" &&
      "bg-white/10 text-white border border-white/70 hover:bg-white hover:text-[#0F243E] backdrop-blur-sm",
    variant === "dark" &&
      "bg-[#0F243E] text-white border border-[#0F243E] hover:bg-[#19375C]",
    variant === "ivory" &&
      "bg-white text-[#0F243E] border border-[#0F243E]/25 hover:border-[#0F243E] hover:bg-[#F8F6F2]",
    className
  );

  if (href) {
    if (external) {
      return (
        <a
          ref={ref as React.RefObject<HTMLAnchorElement>}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          className={styles}
        >
          {children}
        </a>
      );
    }
    return (
      <Link
        ref={ref as React.RefObject<HTMLAnchorElement>}
        href={href}
        onClick={onClick}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className={styles}
      >
        {children}
      </Link>
    );
  }

  return (
    <button
      ref={ref as React.RefObject<HTMLButtonElement>}
      type={type}
      disabled={disabled}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={styles}
    >
      {children}
    </button>
  );
}
