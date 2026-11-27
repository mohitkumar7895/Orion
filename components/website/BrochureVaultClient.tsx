"use client";

import React from "react";
import { Download, FileText, Lock } from "lucide-react";
import { useEnquiryModal } from "@/lib/context/enquiry-context";
import type { Brochure } from "@/lib/types";

export function BrochureVaultClient({ brochures }: { brochures: Brochure[] }) {
  const { openEnquiry } = useEnquiryModal();

  return (
    <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
      {brochures.map((doc) => (
        <article
          key={doc.id}
          className="flex flex-col justify-between border border-slate-200 bg-white text-[#16202C] shadow-sm transition hover:border-[#B88E4A] hover:shadow-lg"
        >
          <div>
            <div className="relative aspect-[16/10] overflow-hidden bg-[#F8F6F2]">
              <img
                src={doc.cover_image_url || "/images/brochure/brochure-cover.svg"}
                alt={doc.title}
                loading="lazy"
                className="h-full w-full object-cover"
              />
              <span className="absolute right-3 top-3 bg-[#0F243E]/90 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-white">
                {doc.file_size_label || doc.document_type.replace("_", " ")}
              </span>
            </div>
            <div className="p-6">
              <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8E6A34]">
                <FileText className="h-3.5 w-3.5" />
                <span>{doc.document_type.replace("_", " ")}</span>
              </div>
              <h2 className="mt-2 font-editorial text-2xl font-medium text-[#0F243E]">{doc.title}</h2>
              {doc.description && (
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{doc.description}</p>
              )}
            </div>
          </div>

          <div className="border-t border-slate-100 p-6 pt-4">
            {doc.require_enquiry ? (
              <button
                type="button"
                onClick={() =>
                  openEnquiry({
                    title: `Access ${doc.title}`,
                    subtitle: "Enter your contact details to unlock the official document immediately.",
                    category: "brochure_request",
                    brochureId: doc.id,
                    brochureTitle: doc.title,
                  })
                }
                className="flex w-full items-center justify-center gap-2 bg-[#0F243E] px-5 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-white transition hover:bg-[#1B395F] cursor-pointer"
              >
                <Lock className="h-3.5 w-3.5 text-[#D9B675]" aria-hidden="true" />
                <span>Unlock & Download</span>
              </button>
            ) : (
              <a
                href={doc.file_url}
                download
                className="flex w-full items-center justify-center gap-2 bg-[#0F243E] px-5 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-white transition hover:bg-[#1B395F]"
              >
                <Download className="h-3.5 w-3.5 text-[#D9B675]" aria-hidden="true" />
                <span>Download Direct</span>
              </a>
            )}
          </div>
        </article>
      ))}
    </div>
  );
}
