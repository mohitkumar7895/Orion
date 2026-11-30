"use client";

import { useEffect, useRef } from "react";
import { useEnquiryModal } from "@/lib/context/enquiry-context";
import type { SiteConfigBundle } from "@/lib/types";

export function LuxuryLeadPopup({ popup }: { popup: SiteConfigBundle["popup"] }) {
  const { openEnquiry, isRegistered } = useEnquiryModal();
  const hasTriggeredRef = useRef(false);

  useEffect(() => {
    if (isRegistered || hasTriggeredRef.current) return;

    const triggerPopup = () => {
      if (hasTriggeredRef.current) return;
      hasTriggeredRef.current = true;
      openEnquiry({
        title: popup?.title || "Enquire Now — Orion One32",
        subtitle:
          popup?.subtitle ||
          "Register to unlock verified floor plans, unit pricing, payment schedules, and official brochures.",
        category: "general_enquiry",
      });
    };

    if (popup?.is_enabled === 1 && popup.trigger_type === "scroll") {
      const onScroll = () => {
        const doc = document.documentElement;
        const pct = (window.scrollY / Math.max(1, doc.scrollHeight - window.innerHeight)) * 100;
        if (pct >= (popup.scroll_percent || 50)) {
          window.removeEventListener("scroll", onScroll);
          triggerPopup();
        }
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      return () => window.removeEventListener("scroll", onScroll);
    }

    const delayMs =
      popup?.is_enabled === 1 && popup.delay_seconds > 0 && popup.delay_seconds < 30
        ? popup.delay_seconds * 1000
        : 150;
    const timer = setTimeout(triggerPopup, delayMs);
    return () => clearTimeout(timer);
  }, [popup, openEnquiry, isRegistered]);

  return null;
}
