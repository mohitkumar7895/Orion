"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Expand, ZoomIn, ZoomOut } from "lucide-react";
import { NativeModalDialog } from "@/components/shared/NativeModalDialog";
import type { GalleryCategory, GalleryImage } from "@/lib/types";
import { cn } from "@/lib/utils";

interface GalleryLightboxProps {
  categories: GalleryCategory[];
  images: GalleryImage[];
  theme?: "dark" | "light";
}

export function GalleryLightbox({
  categories,
  images,
  theme = "light",
}: GalleryLightboxProps) {
  const [selectedSlug, setSelectedSlug] = useState("all");
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const [zoom, setZoom] = useState(1);
  const touchStartX = useRef<number | null>(null);

  const filtered = useMemo(() => {
    if (selectedSlug === "all") return images;
    return images.filter((img) => img.category_slug === selectedSlug);
  }, [images, selectedSlug]);

  const activeItem = activeIdx !== null ? filtered[activeIdx] : null;

  const goPrev = useCallback(() => {
    setZoom(1);
    setActiveIdx((prev) => (prev === null ? null : (prev - 1 + filtered.length) % filtered.length));
  }, [filtered.length]);

  const goNext = useCallback(() => {
    setZoom(1);
    setActiveIdx((prev) => (prev === null ? null : (prev + 1) % filtered.length));
  }, [filtered.length]);

  useEffect(() => {
    if (activeIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") goPrev();
      if (e.key === "ArrowRight") goNext();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeIdx, goPrev, goNext]);

  return (
    <div>
      {/* Filter Pills — Smooth Horizontal Scroll on Mobile */}
      <div className="no-scrollbar mb-8 flex flex-nowrap items-center gap-2 overflow-x-auto pb-2 sm:mb-10 sm:flex-wrap sm:overflow-visible sm:pb-0">
        <button
          type="button"
          onClick={() => setSelectedSlug("all")}
          className={cn(
            "shrink-0 touch-manipulation border px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] transition active:scale-[0.97] cursor-pointer",
            selectedSlug === "all"
              ? "border-[#0F243E] bg-[#0F243E] text-white"
              : theme === "light"
                ? "border-slate-300 bg-white text-slate-700 hover:border-[#0F243E]"
                : "border-white/25 text-white/85 hover:border-[#D9B675]"
          )}
        >
          All ({images.length})
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setSelectedSlug(cat.slug)}
            className={cn(
              "shrink-0 touch-manipulation border px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] transition active:scale-[0.97] cursor-pointer",
              selectedSlug === cat.slug
                ? "border-[#0F243E] bg-[#0F243E] text-white"
                : theme === "light"
                  ? "border-slate-300 bg-white text-slate-700 hover:border-[#0F243E]"
                  : "border-white/25 text-white/85 hover:border-[#D9B675]"
            )}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Architectural Masonry Grid */}
      <div className="columns-1 gap-6 space-y-6 sm:columns-2 lg:columns-3">
        {filtered.map((item, idx) => (
          <figure
            key={item.id}
            className="group relative break-inside-avoid overflow-hidden border border-slate-200 bg-white shadow-sm"
          >
            <button
              type="button"
              onClick={() => {
                setZoom(1);
                setActiveIdx(idx);
              }}
              aria-label={`View ${item.title} in fullscreen lightbox`}
              className="block w-full text-left cursor-pointer"
            >
              <div className="relative overflow-hidden">
                <img
                  src={item.image_url}
                  alt={item.alt_text || item.title}
                  loading="lazy"
                  className={cn(
                    "w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105",
                    item.aspect_ratio === "portrait"
                      ? "aspect-[3/4]"
                      : item.aspect_ratio === "wide"
                        ? "aspect-[16/9]"
                        : "aspect-[4/3]"
                  )}
                />
                <div className="absolute inset-0 flex items-center justify-center bg-[#0F243E]/0 transition-colors duration-300 group-hover:bg-[#0F243E]/40">
                  <span className="flex h-12 w-12 items-center justify-center border border-white/70 bg-[#0F243E]/85 text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                    <Expand className="h-5 w-5" aria-hidden="true" />
                  </span>
                </div>
              </div>
              <figcaption className="flex items-center justify-between gap-3 bg-white px-4 py-3.5 text-[#16202C]">
                <div>
                  <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8E6A34]">
                    {item.category_name || "Architecture"}
                  </span>
                  <span className="mt-0.5 block font-editorial text-lg font-medium text-[#0F243E]">{item.title}</span>
                </div>
              </figcaption>
            </button>
          </figure>
        ))}
      </div>

      {/* Native <dialog> Fullscreen Lightbox */}
      <NativeModalDialog
        open={activeIdx !== null}
        onClose={() => setActiveIdx(null)}
        title={activeItem?.title}
        subtitle={activeItem?.caption || activeItem?.category_name || undefined}
        wide
      >
        {activeItem && (
          <div
            onTouchStart={(e) => {
              touchStartX.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
              if (touchStartX.current === null) return;
              const delta = (e.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
              if (delta > 50) goPrev();
              if (delta < -50) goNext();
              touchStartX.current = null;
            }}
          >
            <div className="mb-4 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8E6A34]">
                {(activeIdx ?? 0) + 1} / {filtered.length}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Zoom out"
                  onClick={() => setZoom((z) => Math.max(1, z - 0.25))}
                  className="border border-slate-300 p-2 text-[#0F243E] hover:bg-[#0F243E] hover:text-white cursor-pointer"
                >
                  <ZoomOut className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label="Zoom in"
                  onClick={() => setZoom((z) => Math.min(2.5, z + 0.25))}
                  className="border border-slate-300 p-2 text-[#0F243E] hover:bg-[#0F243E] hover:text-white cursor-pointer"
                >
                  <ZoomIn className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label="Previous image"
                  onClick={goPrev}
                  className="border border-slate-300 p-2 text-[#0F243E] hover:bg-[#0F243E] hover:text-white cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next image"
                  onClick={goNext}
                  className="border border-slate-300 p-2 text-[#0F243E] hover:bg-[#0F243E] hover:text-white cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="overflow-auto bg-[#F8F6F2] p-2">
              <img
                src={activeItem.image_url}
                alt={activeItem.alt_text || activeItem.title}
                style={{ transform: `scale(${zoom})`, transformOrigin: "center center" }}
                className="mx-auto max-h-[68dvh] w-auto object-contain transition-transform duration-300"
              />
            </div>
          </div>
        )}
      </NativeModalDialog>
    </div>
  );
}
