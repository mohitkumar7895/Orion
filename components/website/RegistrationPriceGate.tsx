"use client";

import React from "react";
import { Lock } from "lucide-react";
import { useEnquiryModal } from "@/lib/context/enquiry-context";
import type { EnquiryCategory } from "@/lib/types";

interface RegistrationPriceGateProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  ctaLabel?: string;
  brochureId?: number;
  brochureTitle?: string;
  category?: EnquiryCategory;
}

/**
 * Restricts pricing tables, payment schedules, and official PDF access until the visitor registers.
 */
export function RegistrationPriceGate({
  children,
  title = "Unlock Verified Price List & Payment Plans",
  subtitle = "Please register your contact details to access developer-authorized pricing, payment schedules, and official downloads.",
  ctaLabel = "Register to Unlock Price & Payment Plans",
  brochureId = 2,
  brochureTitle = "Verified Price List & Availability Sheet",
  category = "brochure_request",
}: RegistrationPriceGateProps) {
  const { isRegistered, openEnquiry } = useEnquiryModal();

  if (isRegistered) {
    return <>{children}</>;
  }

  return (
    <div className="border border-[#B88E4A]/35 bg-white p-8 text-center shadow-sm sm:p-10">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#0F243E]/5 text-[#B88E4A]">
        <Lock className="h-5 w-5" aria-hidden="true" />
      </div>
      <span className="mt-4 inline-block border border-[#B88E4A]/30 bg-[#F8F6F2] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#B88E4A]">
        Registration Required
      </span>
      <h3 className="mt-4 font-editorial text-2xl font-medium text-[#0F243E] sm:text-3xl">{title}</h3>
      <p className="mx-auto mt-2.5 max-w-lg text-sm leading-relaxed text-slate-600">{subtitle}</p>
      <button
        type="button"
        onClick={() =>
          openEnquiry({
            title,
            subtitle,
            category,
            brochureId,
            brochureTitle,
          })
        }
        className="mt-6 inline-flex items-center justify-center gap-2 bg-[#0F243E] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-white transition hover:bg-[#193556] cursor-pointer"
      >
        <Lock className="h-3.5 w-3.5 text-[#B88E4A]" aria-hidden="true" />
        <span>{ctaLabel}</span>
      </button>
    </div>
  );
}
