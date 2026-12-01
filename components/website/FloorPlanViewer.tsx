"use client";

import React, { useMemo, useState } from "react";
import { Download, Expand, Lock, MessageSquare, RotateCcw, ZoomIn, ZoomOut } from "lucide-react";
import { NativeModalDialog } from "@/components/shared/NativeModalDialog";
import { useEnquiryModal } from "@/lib/context/enquiry-context";
import type { FloorPlan } from "@/lib/types";
import { cn } from "@/lib/utils";

const CATEGORY_LABELS: Record<string, string> = {
  master: "Master Site Plan",
  office: "Office Layouts",
  retail: "Retail Layouts",
  studio: "Studio Suites",
  coworking: "Coworking",
  food_court: "Food Court",
};

export function FloorPlanViewer({ plans }: { plans: FloorPlan[] }) {
  const categories = useMemo(() => {
    const unique = Array.from(new Set(plans.map((p) => p.category)));
    return unique.length ? unique : ["master"];
  }, [plans]);

  const [activeCat, setActiveCat] = useState<string>(categories[0]);
  const [selectedPlanId, setSelectedPlanId] = useState<number | null>(null);
  const [viewMode, setViewMode] = useState<"pdf" | "blueprint">("blueprint");
  const [zoom, setZoom] = useState(1);
  const [fullscreen, setFullscreen] = useState(false);
  const { isRegistered, openEnquiry } = useEnquiryModal();

  const catPlans = useMemo(() => plans.filter((p) => p.category === activeCat), [plans, activeCat]);
  const current = catPlans.find((p) => p.id === selectedPlanId) || catPlans[0] || plans[0];

  if (!current) return null;

  const hasPdf = Boolean(current.pdf_url && current.pdf_url.toLowerCase().endsWith(".pdf"));

  return (
    <div className="space-y-8">
      {/* Category Tabs + View Mode Switcher */}
      <div className="flex flex-col gap-4 border-b border-[#9B7954]/25 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="no-scrollbar flex flex-nowrap items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0" role="tablist" aria-label="Floor plan categories">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={activeCat === cat}
              onClick={() => {
                setActiveCat(cat);
                setSelectedPlanId(null);
                setZoom(1);
              }}
              className={cn(
                "shrink-0 touch-manipulation px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] transition active:scale-[0.97] cursor-pointer sm:px-5",
                activeCat === cat
                  ? "bg-[#0F243E] text-white shadow-sm"
                  : "text-slate-600 hover:bg-[#0F243E]/8 hover:text-[#0F243E]"
              )}
            >
              {CATEGORY_LABELS[cat] || cat}
            </button>
          ))}
        </div>

        {hasPdf && (
          <div className="inline-flex border border-slate-200 bg-white p-1 text-[11px] font-semibold uppercase tracking-[0.16em]">
            <button
              type="button"
              onClick={() => setViewMode("pdf")}
              className={cn(
                "px-3.5 py-1.5 transition cursor-pointer",
                viewMode === "pdf" ? "bg-[#0F243E] text-white" : "text-slate-600 hover:text-[#0F243E]"
              )}
            >
              Official PDF
            </button>
            <button
              type="button"
              onClick={() => setViewMode("blueprint")}
              className={cn(
                "px-3.5 py-1.5 transition cursor-pointer",
                viewMode === "blueprint" ? "bg-[#0F243E] text-white" : "text-slate-600 hover:text-[#0F243E]"
              )}
            >
              Schematic
            </button>
          </div>
        )}
      </div>

      {catPlans.length > 1 && (
        <div className="no-scrollbar flex flex-nowrap items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
          {catPlans.map((fp) => (
            <button
              key={fp.id}
              type="button"
              onClick={() => {
                setSelectedPlanId(fp.id);
                setZoom(1);
              }}
              className={cn(
                "shrink-0 border px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] transition cursor-pointer",
                fp.id === current.id
                  ? "border-[#B88E4A] bg-[#B88E4A] text-white"
                  : "border-slate-300 bg-white text-[#0F243E] hover:border-[#0F243E]"
              )}
            >
              {fp.title}
            </button>
          ))}
        </div>
      )}

      {/* Viewer Surface */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <div className="relative overflow-hidden border border-slate-200 bg-[#F4F1EA] shadow-sm">
            {viewMode === "pdf" && hasPdf ? (
              isRegistered ? (
                <div className="aspect-[16/11] w-full bg-[#0F243E]">
                  <iframe
                    title={`${current.title} — Official Orion One32 Floor Plans PDF`}
                    src={`${current.pdf_url}#toolbar=0&navpanes=0&view=FitH`}
                    className="h-full w-full border-0"
                  />
                </div>
              ) : (
                <div className="relative flex aspect-[16/11] w-full items-center justify-center overflow-hidden bg-[#0F243E] p-6">
                  <img
                    src={current.image_url}
                    alt=""
                    aria-hidden="true"
                    className="absolute inset-0 h-full w-full scale-105 object-cover opacity-20 blur-sm"
                  />
                  <div className="relative z-10 max-w-md border border-[#B88E4A]/40 bg-[#0F243E]/92 p-7 text-center text-white shadow-2xl backdrop-blur-md">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center border border-[#B88E4A]/50 bg-[#163152] text-[#E6C88B]">
                      <Lock className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h4 className="mt-4 font-editorial text-2xl font-medium">
                      Register to Unlock Official PDF
                    </h4>
                    <p className="mt-2 text-xs leading-relaxed text-slate-300">
                      Complete a quick verification to access the full 34-page Orion One32 floor plans PDF and pricing dossier.
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        openEnquiry({
                          title: `Unlock Official PDF: ${current.title}`,
                          subtitle: "Register your contact details to unlock the official floor plans PDF and pricing.",
                          category: "brochure_request",
                          brochureId: 1,
                          brochureTitle: "Orion One32 — Official Floor Plans & Project Dossier (PDF)",
                        })
                      }
                      className="mt-5 inline-flex items-center justify-center gap-2 bg-[#B88E4A] px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-white transition hover:bg-[#9F7837] cursor-pointer"
                    >
                      <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Register & Unlock PDF</span>
                    </button>
                  </div>
                </div>
              )
            ) : (
              <>
                {/* Zoom Controls */}
                <div className="absolute right-4 top-4 z-10 flex items-center gap-1.5 border border-[#B88E4A]/40 bg-[#0F243E]/90 p-1 backdrop-blur-md">
                  <button
                    type="button"
                    aria-label="Zoom out floor plan"
                    onClick={() => setZoom((z) => Math.max(1, Number((z - 0.25).toFixed(2))))}
                    className="p-2 text-[#F7F4EE] hover:text-[#C9A66B] cursor-pointer"
                  >
                    <ZoomOut className="h-4 w-4" />
                  </button>
                  <span className="min-w-[44px] text-center text-[11px] font-medium text-[#C9A66B]">
                    {Math.round(zoom * 100)}%
                  </span>
                  <button
                    type="button"
                    aria-label="Zoom in floor plan"
                    onClick={() => setZoom((z) => Math.min(2.5, Number((z + 0.25).toFixed(2))))}
                    className="p-2 text-[#F7F4EE] hover:text-[#C9A66B] cursor-pointer"
                  >
                    <ZoomIn className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Reset zoom"
                    onClick={() => setZoom(1)}
                    className="p-2 text-[#F7F4EE] hover:text-[#C9A66B] cursor-pointer"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Open full-screen preview"
                    onClick={() => setFullscreen(true)}
                    className="border-l border-[#C9A66B]/25 p-2 text-[#C9A66B] hover:text-white cursor-pointer"
                  >
                    <Expand className="h-4 w-4" />
                  </button>
                </div>

                <div className="aspect-[16/11] w-full overflow-auto">
                  <img
                    key={current.image_url}
                    src={current.image_url}
                    alt={current.title}
                    style={{ transform: `scale(${zoom})`, transformOrigin: "center center" }}
                    className="h-full w-full object-contain transition-transform duration-300"
                  />
                </div>
              </>
            )}
          </div>
        </div>

        {/* Details & Floor Selector */}
        <div className="flex flex-col justify-between border border-slate-200 bg-white p-7 text-[#16202C] shadow-sm lg:col-span-4">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#8E6A34]">
              {current.floor_label || CATEGORY_LABELS[current.category]}
            </span>
            <h3 className="mt-2 font-editorial text-3xl font-medium text-[#0F243E]">
              {current.title}
            </h3>
            {current.area_label && (
              <p className="mt-3 inline-block border border-[#B88E4A]/35 bg-[#F8F6F2] px-3 py-1 text-xs font-medium text-[#0F243E]">
                Typical Area: {current.area_label}
              </p>
            )}
            {current.description && (
              <p className="mt-4 text-sm leading-relaxed text-slate-600">{current.description}</p>
            )}

            {catPlans.length > 1 && (
              <div className="mt-6 space-y-2 border-t border-slate-200 pt-5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8E6A34]">
                  Select Floor / Variant
                </p>
                {catPlans.map((fp) => (
                  <button
                    key={fp.id}
                    type="button"
                    onClick={() => {
                      setSelectedPlanId(fp.id);
                      setZoom(1);
                    }}
                    className={cn(
                      "w-full border px-3.5 py-2.5 text-left text-xs transition cursor-pointer",
                      fp.id === current.id
                        ? "border-[#0F243E] bg-[#0F243E] text-white"
                        : "border-slate-200 text-slate-700 hover:border-[#0F243E]"
                    )}
                  >
                    {fp.title}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="mt-8 space-y-3">
            {isRegistered && current.pdf_url && current.pdf_url.toLowerCase().endsWith(".pdf") ? (
              <a
                href={current.pdf_url}
                target="_blank"
                rel="noopener noreferrer"
                download
                className="flex w-full items-center justify-center gap-2 bg-[#0F243E] px-5 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-white transition hover:bg-[#1B395F]"
              >
                <Download className="h-4 w-4 text-[#D9B675]" aria-hidden="true" />
                <span>Download Official PDF</span>
              </a>
            ) : (
              <button
                type="button"
                onClick={() =>
                  openEnquiry({
                    title: `Unlock & Download: ${current.title}`,
                    subtitle: "Register your details to download the official PDF, CAD dimensions, and verified price list.",
                    category: "brochure_request",
                    brochureId: 1,
                    brochureTitle: "Orion One32 — Official Floor Plans & Project Dossier (PDF)",
                  })
                }
                className="flex w-full items-center justify-center gap-2 bg-[#0F243E] px-5 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-white transition hover:bg-[#1B395F] cursor-pointer"
              >
                <Lock className="h-4 w-4 text-[#D9B675]" aria-hidden="true" />
                <span>Unlock & Download Official PDF</span>
              </button>
            )}

            <button
              type="button"
              onClick={() =>
                openEnquiry({
                  title: `Unit Details — ${current.title}`,
                  subtitle: "Speak with an advisor regarding floor availability and specifications.",
                  category: "property_enquiry",
                })
              }
              className="flex w-full items-center justify-center gap-2 border border-slate-300 px-5 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#0F243E] transition hover:bg-[#F8F6F2] cursor-pointer"
            >
              <MessageSquare className="h-4 w-4 text-[#8E6A34]" aria-hidden="true" />
              <span>Request Details</span>
            </button>
          </div>
        </div>
      </div>

      {/* Native Fullscreen Lightbox Dialog */}
      <NativeModalDialog
        open={fullscreen}
        onClose={() => setFullscreen(false)}
        title={current.title}
        subtitle={current.floor_label || undefined}
        wide
      >
        <div className="bg-[#F4F1EA] p-4">
          <img src={current.image_url} alt={current.title} className="mx-auto max-h-[72dvh] w-auto object-contain" />
        </div>
      </NativeModalDialog>
    </div>
  );
}
