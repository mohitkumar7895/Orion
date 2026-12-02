"use client";

import React from "react";
import Link from "next/link";
import { Calendar, Download, MessageCircle, Phone, PhoneCall } from "lucide-react";
import { useEnquiryModal } from "@/lib/context/enquiry-context";

export function FloatingContactBar({ settings }: { settings: Record<string, string> }) {
  const { openEnquiry } = useEnquiryModal();
  const whatsapp = (settings.whatsapp_number || "918287569844").replace(/\D/g, "");
  const phoneTel = settings.phone_tel || "+918287569844";

  return (
    <>
      {/* Desktop Floating Action Dock — Clean Navy & White */}
      <aside
        aria-label="Quick Contact Actions"
        className="fixed bottom-24 right-5 z-50 hidden flex-col items-end gap-2.5 lg:flex"
      >
        {settings.show_whatsapp !== "false" && (
          <a
            href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(
              "Hello, I would like verified details about Orion One32, Sector 132, Noida."
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat on WhatsApp"
            title="WhatsApp"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-emerald-600/20 bg-emerald-600 text-white shadow-lg transition hover:scale-105 hover:bg-emerald-700"
          >
            <MessageCircle className="h-5 w-5" aria-hidden="true" />
          </a>
        )}

        {settings.show_call !== "false" && (
          <a
            href={`tel:${phoneTel}`}
            aria-label="Call Advisory Desk"
            title="Call Now"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white text-[#0F243E] shadow-lg transition hover:scale-105 hover:bg-[#0F243E] hover:text-white"
          >
            <Phone className="h-5 w-5" aria-hidden="true" />
          </a>
        )}

        {settings.show_brochure !== "false" && (
          <button
            type="button"
            aria-label="Download Project Brochure"
            title="Download Brochure"
            onClick={() =>
              openEnquiry({
                title: "Download Official Brochure",
                subtitle: "Access floor plans, specifications, and payment schedule.",
                category: "brochure_request",
                brochureId: 1,
                brochureTitle: "Orion One32 — Official Floor Plans & Project Dossier (PDF)",
              })
            }
            className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white text-[#0F243E] shadow-lg transition hover:scale-105 hover:bg-[#0F243E] hover:text-white cursor-pointer"
          >
            <Download className="h-5 w-5" aria-hidden="true" />
          </button>
        )}

        {settings.show_enquire !== "false" && (
          <button
            type="button"
            aria-label="Request Callback"
            title="Enquire Now"
            onClick={() =>
              openEnquiry({
                title: "Request Private Callback",
                subtitle: "Speak directly with an Orion One32 commercial advisor.",
                category: "callback_request",
              })
            }
            className="inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-[#B88E4A] px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-white shadow-xl transition hover:scale-105 hover:bg-[#9F7837] cursor-pointer"
          >
            <PhoneCall className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Enquire Now</span>
          </button>
        )}
      </aside>

      {/* Mobile Bottom Action Bar */}
      <nav
        aria-label="Mobile Quick Actions"
        className="fixed inset-x-0 bottom-0 z-50 grid grid-cols-4 border-t border-slate-200 bg-white/98 pb-[env(safe-area-inset-bottom)] text-[#0F243E] shadow-[0_-4px_20px_rgba(15,36,62,0.12)] backdrop-blur-lg lg:hidden"
      >
        <a
          href={`tel:${phoneTel}`}
          className="flex flex-col items-center justify-center gap-1 py-2.5 text-[10px] font-semibold uppercase tracking-wider"
        >
          <Phone className="h-4 w-4 text-[#0F243E]" aria-hidden="true" />
          <span>Call</span>
        </a>
        <a
          href={`https://wa.me/${whatsapp}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-col items-center justify-center gap-1 py-2.5 text-[10px] font-semibold uppercase tracking-wider"
        >
          <MessageCircle className="h-4 w-4 text-emerald-600" aria-hidden="true" />
          <span>WhatsApp</span>
        </a>
        <Link
          href="/book-site-visit"
          className="flex flex-col items-center justify-center gap-1 py-2.5 text-[10px] font-semibold uppercase tracking-wider"
        >
          <Calendar className="h-4 w-4 text-[#0F243E]" aria-hidden="true" />
          <span>Visit</span>
        </Link>
        <button
          type="button"
          onClick={() => openEnquiry({ category: "general_enquiry" })}
          className="flex flex-col items-center justify-center gap-1 bg-[#B88E4A] py-2.5 text-[10px] font-semibold uppercase tracking-wider text-white hover:bg-[#9F7837] cursor-pointer"
        >
          <PhoneCall className="h-4 w-4 text-white" aria-hidden="true" />
          <span>Enquire Now</span>
        </button>
      </nav>
    </>
  );
}
