import React from "react";
import { CheckCircle2 } from "lucide-react";
import { LuxuryButton } from "@/components/ui/LuxuryButton";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Enquiry Confirmed | Orion One32, Sector 132 Noida",
  robots: { index: false, follow: false },
};

export default async function ThankYouPage({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string }>;
}) {
  const { ref } = await searchParams;

  return (
    <section className="flex min-h-[78dvh] items-center justify-center bg-[#F8F6F2] px-5 py-28 text-center text-[#16202C]">
      <div className="max-w-xl border border-slate-200 bg-white p-10 shadow-lg sm:p-14">
        <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-600" />
        <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.26em] text-[#8E6A34]">
          ORION ONE32 CONCIERGE
        </p>
        <h1 className="mt-2 font-editorial text-4xl font-medium text-[#0F243E] sm:text-5xl">
          Thank You for Your Enquiry
        </h1>
        {ref && (
          <p className="mt-4 inline-block border border-slate-200 bg-[#F8F6F2] px-4 py-2 font-mono text-xs font-semibold tracking-widest text-[#0F243E]">
            Reference ID: {ref}
          </p>
        )}
        <p className="mt-5 text-sm leading-relaxed text-slate-600 sm:text-base">
          Your details have been securely recorded. An Orion One32 advisor will connect with you shortly with verified floor plans, unit availability, and official documentation.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <LuxuryButton href="/" variant="dark">
            Return Home
          </LuxuryButton>
          <LuxuryButton href="/floor-plans" variant="ivory">
            View Floor Plans
          </LuxuryButton>
        </div>
      </div>
    </section>
  );
}
