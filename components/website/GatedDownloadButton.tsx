"use client";

import React from "react";
import { Lock } from "lucide-react";
import { useEnquiryModal } from "@/lib/context/enquiry-context";
import type { EnquiryCategory } from "@/lib/types";

interface GatedDownloadButtonProps {
  label: string;
  title: string;
  subtitle?: string;
  brochureId?: number;
  category?: EnquiryCategory;
  className?: string;
}

export function GatedDownloadButton({
  label,
  title,
  subtitle = "Please register your details to unlock the official PDF and verified pricing.",
  brochureId = 1,
  category = "brochure_request",
  className,
}: GatedDownloadButtonProps) {
  const { openEnquiry } = useEnquiryModal();

  return (
    <button
      type="button"
      onClick={() =>
        openEnquiry({
          title,
          subtitle,
          category,
          brochureId,
          brochureTitle: title,
        })
      }
      className={
        className ||
        "inline-flex w-full items-center justify-center gap-2 bg-[#B88E4A] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-white transition hover:bg-[#9F7837] cursor-pointer"
      }
    >
      <Lock className="h-3.5 w-3.5" aria-hidden="true" />
      <span>{label}</span>
    </button>
  );
}
