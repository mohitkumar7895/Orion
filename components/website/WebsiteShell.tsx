"use client";

import React, { Suspense } from "react";
import { EnquiryProvider } from "@/lib/context/enquiry-context";
import { LenisGSAPProvider } from "@/components/animations/LenisGSAPProvider";
import { LuxuryPreloader } from "@/components/animations/LuxuryPreloader";
import { LuxuryNavbar } from "@/components/website/LuxuryNavbar";
import { LuxuryFooter } from "@/components/website/LuxuryFooter";
import { FloatingContactBar } from "@/components/website/FloatingContactBar";
import { EnquiryModal } from "@/components/forms/EnquiryModal";
import { RouteProgressBar } from "@/components/shared/RouteProgressBar";
import { LuxuryLeadPopup } from "@/components/website/LuxuryLeadPopup";
import type { SiteConfigBundle } from "@/lib/types";

export function WebsiteShell({
  config,
  children,
}: {
  config: SiteConfigBundle;
  children: React.ReactNode;
}) {
  const themeVars = {
    "--orion-midnight": config.theme.color_midnight_black || "#0F243E",
    "--orion-gold": config.theme.color_champagne_gold || "#B88E4A",
    "--orion-ivory": config.theme.color_luxury_ivory || "#F8F6F2",
    "--orion-navy": config.theme.color_deep_navy || "#163152",
    "--orion-bronze": config.theme.color_metallic_bronze || "#8E6A34",
  } as React.CSSProperties;

  return (
    <div style={themeVars}>
      <EnquiryProvider>
        <Suspense fallback={null}>
          <RouteProgressBar />
        </Suspense>
        <LenisGSAPProvider enableLenis={config.animations.enable_lenis_smooth_scroll !== "false"}>
          <LuxuryPreloader enabled={config.animations.enable_preloader !== "false"} />
          <LuxuryNavbar
            items={config.headerNav}
            logoUrl={config.settings.logo_light_url || "/images/logo/orion-logo.png"}
            siteName={config.settings.site_name || "Orion One32"}
            phoneDisplay={config.settings.phone_display || "+91 82875 69844"}
            phoneTel={config.settings.phone_tel || "+918287569844"}
            emailPublic={config.settings.email_public || "enquiry@orion132noida.in"}
            emailRedirect={config.settings.email_redirect || "growthrealtechnoida@gmail.com"}
          />
          <main id="main-content" className="min-h-screen">
            {children}
          </main>
          <LuxuryFooter config={config} />
          <FloatingContactBar settings={config.settings} />
          <LuxuryLeadPopup popup={config.popup} />
          <EnquiryModal />
        </LenisGSAPProvider>
      </EnquiryProvider>
    </div>
  );
}
