"use client";

import React, { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { NativeModalDialog } from "@/components/shared/NativeModalDialog";
import type { SiteConfigBundle } from "@/lib/types";

export function LuxuryLeadPopup({ popup }: { popup?: SiteConfigBundle["popup"] }) {
  const [open, setOpen] = useState(false);
  const hasShownRef = useRef(false);

  useEffect(() => {
    if (hasShownRef.current) return;
    hasShownRef.current = true;
    const timer = setTimeout(() => setOpen(true), 120);
    return () => clearTimeout(timer);
  }, [popup]);

  return (
    <NativeModalDialog
      open={open}
      onClose={() => setOpen(false)}
      ariaLabel="Orion One32 Sector 132 Noida — Project Showcase"
      wide
      flush
    >
      <div className="relative bg-[#0F243E]">
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Close opening banner"
          className="absolute right-3 top-3 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-white/40 bg-[#0F243E]/85 text-white shadow-lg transition hover:bg-[#B88E4A] cursor-pointer"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

        <img
          src="/images/hero/website-opening.jpeg"
          alt="Orion One32 Sector 132 Noida — Ready to Move In Soon, Investment Starts from ₹45 Lacs Onwards"
          fetchPriority="high"
          className="block h-auto max-h-[88dvh] w-full object-contain"
        />
      </div>
    </NativeModalDialog>
  );
}
