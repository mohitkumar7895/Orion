"use client";

import React, { useEffect, useId, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Mail, MapPin, Menu, Phone, Sparkles, X } from "lucide-react";
import { useEnquiryModal } from "@/lib/context/enquiry-context";
import type { NavigationItem } from "@/lib/types";
import { cn } from "@/lib/utils";

interface LuxuryNavbarProps {
  items: NavigationItem[];
  logoUrl: string;
  siteName: string;
  phoneDisplay: string;
  phoneTel: string;
  emailPublic?: string;
  emailRedirect?: string;
}

export function LuxuryNavbar({
  items,
  logoUrl,
  siteName,
  phoneDisplay,
  phoneTel,
  emailPublic = "enquiry@orion132noida.in",
  emailRedirect = "growthrealtechnoida@gmail.com",
}: LuxuryNavbarProps) {
  const pathname = usePathname();
  const { openEnquiry } = useEnquiryModal();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdownId, setOpenDropdownId] = useState<number | null>(null);
  const mobileMenuId = useId();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setOpenDropdownId(null);
  }, [pathname]);

  const solid = scrolled || mobileOpen;
  const cleanPhone = phoneDisplay.replace(/\s*\(.*?\)/, "");

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300",
        solid
          ? "border-b border-slate-200/90 bg-white/96 text-[#0F243E] shadow-[0_8px_28px_rgba(15,36,62,0.08)] backdrop-blur-xl"
          : "bg-gradient-to-b from-[#0F243E]/82 via-[#0F243E]/40 to-transparent text-white"
      )}
    >
      {/* Top Contact Utility Bar */}
      <div className="border-b border-white/10 bg-[#081A24] text-white/90">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-1.5 text-[10px] sm:px-8 sm:text-xs lg:px-12">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="hidden items-center gap-1.5 text-white/85 md:inline-flex">
              <MapPin className="h-3.5 w-3.5 text-[#D4B275]" aria-hidden="true" />
              <span>Sector 132, Noida, Uttar Pradesh</span>
            </span>
            <a
              href={`tel:${phoneTel}`}
              className="inline-flex items-center gap-1.5 font-medium transition hover:text-[#E6C88B]"
            >
              <Phone className="h-3 w-3 text-[#D4B275] sm:h-3.5 sm:w-3.5" aria-hidden="true" />
              <span>{cleanPhone}</span>
            </a>
            <a
              href={`mailto:${emailRedirect}`}
              className="inline-flex items-center gap-1.5 font-medium transition hover:text-[#E6C88B]"
            >
              <Mail className="h-3 w-3 text-[#D4B275] sm:h-3.5 sm:w-3.5" aria-hidden="true" />
              <span>{emailPublic}</span>
            </a>
          </div>
          <p className="hidden items-center gap-1.5 text-[11px] font-medium text-white/80 xl:inline-flex">
            <Sparkles className="h-3.5 w-3.5 text-[#D4B275]" aria-hidden="true" />
            <span>Personalised Advisory for Commercial, High-Street Retail &amp; Office Suites · UP RERA: UPRERAPRJ960554</span>
          </p>
        </div>
      </div>

      <div className={cn("mx-auto flex max-w-[1400px] items-center justify-between gap-3 px-4 sm:gap-4 sm:px-8 lg:px-12", solid ? "py-2.5" : "py-3")}>
        <Link
          href="/"
          prefetch={true}
          className={cn(
            "flex shrink-0 items-center transition-all duration-300",
            !solid && "rounded-sm bg-white/95 px-3 py-1.5 shadow-sm"
          )}
        >
          <img
            src={logoUrl && !logoUrl.endsWith(".svg") ? logoUrl : "/images/logo/orion-logo.png"}
            alt={siteName}
            width={195}
            height={52}
            className="h-10 w-auto object-contain sm:h-11 xl:h-12"
          />
        </Link>

        {/* Single Semantic Navigation Landmark */}
        <nav aria-label="Primary" className="flex items-center gap-2 sm:gap-3 xl:gap-5">
          <ul className="hidden items-center gap-4 lg:flex xl:gap-6">
            {items.map((item) => {
              const hasChildren = Boolean(item.children && item.children.length > 0);
              const isCurrent = pathname === item.href;
              const submenuId = `nav-sub-${item.id}`;

              if (hasChildren) {
                const isOpen = openDropdownId === item.id;
                return (
                  <li
                    key={item.id}
                    className="relative"
                    onMouseEnter={() => setOpenDropdownId(item.id)}
                    onMouseLeave={() => setOpenDropdownId(null)}
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={submenuId}
                      onClick={() => setOpenDropdownId(isOpen ? null : item.id)}
                      className={cn(
                        "nav-link inline-flex items-center gap-1 whitespace-nowrap text-xs font-semibold uppercase tracking-[0.11em] transition hover:text-[#B88E4A] cursor-pointer xl:text-[13px] xl:tracking-[0.14em]",
                        solid ? "text-[#0F243E]" : "text-white/95"
                      )}
                    >
                      <span>{item.label}</span>
                      <ChevronDown
                        className={cn("h-3.5 w-3.5 transition-transform duration-200", isOpen && "rotate-180")}
                        aria-hidden="true"
                      />
                    </button>

                    <ul
                      id={submenuId}
                      hidden={!isOpen}
                      className="absolute left-0 top-full z-50 mt-3 w-60 border border-slate-200 bg-white p-1.5 text-[#16202C] shadow-xl before:absolute before:-top-3 before:inset-x-0 before:h-3 before:content-['']"
                    >
                      {item.href === "/project-overview" && (
                        <li>
                          <Link
                            href={item.href}
                            prefetch={true}
                            aria-current={isCurrent ? "page" : undefined}
                            className="block border-b border-slate-100 px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0F243E] hover:bg-[#F8F6F2]"
                          >
                            All Spaces
                          </Link>
                        </li>
                      )}
                      {item.children!.map((child) => (
                        <li key={child.id}>
                          <Link
                            href={child.href}
                            prefetch={true}
                            aria-current={pathname === child.href ? "page" : undefined}
                            className={cn(
                              "block px-4 py-2.5 text-xs font-medium text-slate-700 transition hover:bg-[#F8F6F2] hover:text-[#0F243E]",
                              pathname === child.href && "bg-[#F8F6F2] font-semibold text-[#B88E4A]"
                            )}
                          >
                            {child.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </li>
                );
              }

              return (
                <li key={item.id}>
                  <Link
                    href={item.href}
                    prefetch={true}
                    aria-current={isCurrent ? "page" : undefined}
                    className={cn(
                      "nav-link whitespace-nowrap text-xs font-semibold uppercase tracking-[0.11em] transition hover:text-[#B88E4A] xl:text-[13px] xl:tracking-[0.14em]",
                      solid ? "text-[#0F243E]" : "text-white/95"
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-2 sm:gap-2.5">
            <a
              href={`tel:${phoneTel}`}
              className={cn(
                "hidden items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-2 text-xs font-semibold tracking-wide shadow-sm transition hover:scale-[1.02] md:inline-flex",
                solid
                  ? "bg-[#B88E4A] text-white hover:bg-[#9F7837]"
                  : "border border-[#E6C88B]/60 bg-[#0F243E]/85 text-[#E6C88B] hover:bg-[#B88E4A] hover:text-white"
              )}
            >
              <Phone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{cleanPhone}</span>
            </a>
            <button
              type="button"
              onClick={() =>
                openEnquiry({
                  title: "Private Commercial Advisory",
                  subtitle: "Request verified pricing, floor plans, or a guided tour of Orion One32.",
                  category: "general_enquiry",
                })
              }
              className={cn(
                "min-h-[38px] whitespace-nowrap px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.12em] transition active:scale-[0.97] cursor-pointer sm:min-h-[42px] sm:px-5 sm:py-2.5 sm:text-[11px] sm:tracking-[0.18em]",
                solid
                  ? "bg-[#0F243E] text-white hover:bg-[#19375C]"
                  : "bg-[#B88E4A] text-white hover:bg-[#9F7837]"
              )}
            >
              Enquire Now
            </button>
          </div>

          <button
            type="button"
            aria-expanded={mobileOpen}
            aria-controls={mobileMenuId}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            onClick={() => setMobileOpen((v) => !v)}
            className={cn(
              "inline-flex h-10 w-10 items-center justify-center border lg:hidden cursor-pointer",
              solid ? "border-slate-300 text-[#0F243E]" : "border-white/50 text-white"
            )}
          >
            {mobileOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </nav>
      </div>

      {/* Mobile Navigation Drawer */}
      <div
        id={mobileMenuId}
        hidden={!mobileOpen}
        className="max-h-[calc(100dvh-68px)] overflow-y-auto border-t border-slate-200 bg-white px-6 pb-8 pt-4 text-[#16202C] shadow-xl lg:hidden"
      >
        <ul className="divide-y divide-slate-100">
          {items.map((item) => (
            <li key={item.id} className="py-2.5">
              <Link
                href={item.href}
                prefetch={true}
                aria-current={pathname === item.href ? "page" : undefined}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "block text-xs font-semibold uppercase tracking-[0.18em] text-[#0F243E]",
                  pathname === item.href && "text-[#B88E4A]"
                )}
              >
                {item.label}
              </Link>
              {item.children && item.children.length > 0 && (
                <ul className="mt-2 space-y-1.5 pl-4">
                  {item.children.map((child) => (
                    <li key={child.id}>
                      <Link
                        href={child.href}
                        prefetch={true}
                        onClick={() => setMobileOpen(false)}
                        className="block py-1 text-xs text-slate-600 hover:text-[#0F243E]"
                      >
                        {child.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              openEnquiry({ category: "general_enquiry" });
            }}
            className="w-full bg-[#0F243E] py-3 text-xs font-semibold uppercase tracking-[0.16em] text-white"
          >
            Enquire Now
          </button>
          <Link
            href="/book-site-visit"
            onClick={() => setMobileOpen(false)}
            className="w-full border border-[#0F243E]/30 py-3 text-center text-xs font-semibold uppercase tracking-[0.16em] text-[#0F243E]"
          >
            Site Visit
          </Link>
        </div>
      </div>
    </header>
  );
}
