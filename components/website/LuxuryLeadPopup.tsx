"use client";

import { useEffect } from "react";
import { useEnquiryModal } from "@/lib/context/enquiry-context";
import type { SiteConfigBundle } from "@/lib/types";

export function LuxuryLeadPopup({ popup }: { popup: SiteConfigBundle["popup"] }) {
  const { openEnquiry } = useEnquiryModal();

  useEffect(() => {
    if (!popup || popup.is_enabled !== 1) return;
    if (popup.show_once_per_session === 1 && sessionStorage.getItem("orion_popup_shown")) return;

    const triggerPopup = () => {
      if (popup.show_once_per_session === 1) {
        sessionStorage.setItem("orion_popup_shown", "1");
      }
      openEnquiry({
        title: popup.title,
        subtitle: popup.subtitle || undefined,
        category: "general_enquiry",
      });
    };

    if (popup.trigger_type === "delay") {
      const timer = setTimeout(triggerPopup, Math.max(5, popup.delay_seconds || 25) * 1000);
      return () => clearTimeout(timer);
    }

    if (popup.trigger_type === "scroll") {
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
  }, [popup, openEnquiry]);

  return null;
}
