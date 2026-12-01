"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, Check, Maximize2 } from "lucide-react";
import { useEnquiryModal } from "@/lib/context/enquiry-context";
import type { Property } from "@/lib/types";
import { cn } from "@/lib/utils";

const STATUS_BADGE: Record<string, { label: string; cls: string }> = {
  available: { label: "Available", cls: "bg-emerald-50 text-emerald-800 border-emerald-200" },
  limited: { label: "Limited Units", cls: "bg-amber-50 text-amber-800 border-amber-200" },
  enquire_only: { label: "On Enquiry", cls: "bg-slate-100 text-[#0F243E] border-slate-200" },
  sold_out: { label: "Allocated", cls: "bg-slate-100 text-slate-600 border-slate-200" },
  upcoming: { label: "Upcoming", cls: "bg-sky-50 text-sky-800 border-sky-200" },
};

export function PropertyCard({ property }: { property: Property; theme?: "dark" | "light" }) {
  const { openEnquiry } = useEnquiryModal();
  const badge = STATUS_BADGE[property.availability_status] || STATUS_BADGE.available;

  return (
    <article className="group flex h-full flex-col overflow-hidden border border-slate-200 bg-white text-[#16202C] shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[#B88E4A]/70 hover:shadow-lg">
      <div className="relative aspect-[16/10] overflow-hidden bg-[#F8F6F2]">
        <img
          src={property.featured_image_url || "/photo%20orion/photo/about-freeport-office.jpg"}
          alt={property.title}
          loading="lazy"
          className="h-full w-full object-contain transition-transform duration-500 ease-out group-hover:scale-[1.02]"
        />
        <div className="absolute left-3.5 top-3.5">
          {property.category_name && (
            <span className="bg-[#0F243E]/90 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-white backdrop-blur-sm">
              {property.category_name}
            </span>
          )}
        </div>
        <span
          className={cn(
            "absolute right-3.5 top-3.5 border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em]",
            badge.cls
          )}
        >
          {badge.label}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4 xl:p-5">
        <h3 className="font-editorial text-xl font-medium leading-snug text-[#0F243E] xl:text-2xl">
          <Link href={`/properties/${property.slug}`} prefetch={true} className="transition hover:text-[#B88E4A]">
            {property.title}
          </Link>
        </h3>

        {property.short_description && (
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-600">
            {property.short_description}
          </p>
        )}

        <div className="mt-4 grid grid-cols-2 gap-3 border-y border-slate-100 py-3 text-xs">
          <div>
            <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8E6A34]">
              Unit Sizes
            </span>
            <span className="mt-1 inline-flex items-center gap-1.5 font-semibold text-[#0F243E]">
              <Maximize2 className="h-3.5 w-3.5 text-[#B88E4A]" aria-hidden="true" />
              {property.unit_size_label || "Flexible Plates"}
            </span>
          </div>
          <div>
            <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8E6A34]">
              Pricing
            </span>
            <button
              type="button"
              onClick={() =>
                openEnquiry({
                  title: `Unlock Price List: ${property.title}`,
                  subtitle: "Register to receive the official developer price sheet and payment schedule.",
                  category: "property_enquiry",
                  propertyId: property.id,
                  propertyTitle: property.title,
                })
              }
              className="mt-1 block text-left font-semibold text-[#0F243E] underline decoration-[#B88E4A]/60 underline-offset-4 hover:text-[#B88E4A] cursor-pointer"
            >
              {property.starting_price_label || "Price on Request"}
            </button>
          </div>
        </div>

        {property.features && property.features.length > 0 && (
          <ul className="mt-3.5 space-y-1.5 text-xs text-slate-600">
            {property.features.slice(0, 2).map((f) => (
              <li key={f.id} className="flex items-start gap-2">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B88E4A]" aria-hidden="true" />
                <span>{f.feature_text}</span>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-auto flex items-center gap-2 pt-4">
          <button
            type="button"
            onClick={() =>
              openEnquiry({
                title: `Enquire: ${property.title}`,
                subtitle: "Request verified unit availability, floor plans, and developer pricing.",
                category: "property_enquiry",
                propertyId: property.id,
                propertyTitle: property.title,
              })
            }
            className="min-h-[40px] flex-1 bg-[#0F243E] px-3 py-2 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-white transition active:scale-[0.98] hover:bg-[#19375C] cursor-pointer"
          >
            Enquire Now
          </button>
          <Link
            href={`/properties/${property.slug}`}
            prefetch={true}
            className="inline-flex min-h-[40px] items-center gap-1 border border-slate-300 px-3 py-2 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#0F243E] transition hover:border-[#0F243E] hover:bg-[#F8F6F2]"
          >
            <span>Details</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
