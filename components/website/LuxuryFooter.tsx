import React from "react";
import Link from "next/link";
import { Clock, ExternalLink, Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import type { SiteConfigBundle } from "@/lib/types";

export function LuxuryFooter({ config }: { config: SiteConfigBundle }) {
  const { settings, footerQuickNav, footerPropertyNav, footerLegalNav } = config;

  return (
    <footer className="border-t border-slate-200 bg-[#0F243E] pb-24 pt-16 text-white lg:pb-10">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4">
            <Link href="/" className="inline-block rounded-sm bg-white/95 px-3.5 py-2 shadow-sm">
              <img
                src={
                  settings.logo_light_url && !settings.logo_light_url.endsWith(".svg")
                    ? settings.logo_light_url
                    : "/images/logo/orion-logo.png"
                }
                alt={settings.site_name || "Orion One32"}
                width={220}
                height={60}
                loading="lazy"
                className="h-12 w-auto object-contain sm:h-14"
              />
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-300">
              {settings.site_tagline ||
                "10-acre commercial destination in Sector 132, Noida Expressway featuring Grade-A IT/ITeS offices, European high-street retail, and studio suites."}
            </p>

            <div className="mt-5 border border-white/15 bg-white/5 p-4">
              <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#D4B275]">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>UP RERA Registered</span>
              </div>
              <p className="mt-1 font-mono text-sm tracking-wider text-white">
                {settings.rera_number || "UPRERAPRJ960554"}
              </p>
              <a
                href={settings.rera_verification_url || "https://www.up-rera.in/projects"}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1.5 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] text-[#D4B275] hover:underline"
              >
                <span>Verify on UP RERA</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-3">
            <h2 className="text-xs font-semibold uppercase tracking-[0.22em] text-[#D4B275]">
              Quick Links
            </h2>
            <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-sm text-slate-200 lg:grid-cols-1">
              {footerQuickNav.map((item) => (
                <li key={item.id}>
                  <Link href={item.href} prefetch={true} className="transition hover:text-[#D4B275]">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Commercial Spaces */}
          <div className="lg:col-span-2">
            <h2 className="text-xs font-semibold uppercase tracking-[0.22em] text-[#D4B275]">
              Spaces
            </h2>
            <ul className="mt-4 space-y-2 text-sm text-slate-200">
              {footerPropertyNav.map((item) => (
                <li key={item.id}>
                  <Link href={item.href} prefetch={true} className="transition hover:text-[#D4B275]">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="lg:col-span-3">
            <h2 className="text-xs font-semibold uppercase tracking-[0.22em] text-[#D4B275]">
              Site Office
            </h2>
            <ul className="mt-4 space-y-3 text-sm text-slate-200">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#D4B275]" aria-hidden="true" />
                <span>{settings.project_address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#D4B275]" aria-hidden="true" />
                <a href={`tel:${settings.phone_tel || "+918287569844"}`} className="hover:text-[#D4B275]">
                  {settings.phone_display || "+91 82875 69844"}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#D4B275]" aria-hidden="true" />
                <a
                  href={`mailto:${settings.email_redirect || "growthrealtechnoida@gmail.com"}`}
                  className="hover:text-[#D4B275]"
                >
                  {settings.email_public || "enquiry@orion132noida.in"}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 shrink-0 text-[#D4B275]" aria-hidden="true" />
                <span>{settings.office_hours}</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Statutory Disclaimer */}
        <div className="mt-10 border-t border-white/15 pt-6">
          <p className="text-xs leading-relaxed text-slate-300/80">
            <strong className="font-semibold text-[#D4B275]">Disclaimer: </strong>
            {settings.footer_disclaimer}
          </p>
        </div>

        <div className="mt-5 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-5 text-xs text-slate-300/75 sm:flex-row sm:items-center">
          <p>{settings.copyright_text || "© 2026 Orion One32, Sector 132, Noida. All Rights Reserved."}</p>
          <div className="flex flex-wrap items-center gap-5">
            {footerLegalNav.map((item) => (
              <Link key={item.id} href={item.href} className="hover:text-[#D4B275]">
                {item.label}
              </Link>
            ))}
            <Link href="/admin" className="text-slate-400 hover:text-[#D4B275]">
              Admin CMS
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
