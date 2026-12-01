"use client";

import React, { useMemo, useState } from "react";
import { PropertyCard } from "@/components/website/PropertyCard";
import type { Property, PropertyCategory } from "@/lib/types";
import { cn } from "@/lib/utils";

interface PropertyShowcaseProps {
  properties: Property[];
  categories: PropertyCategory[];
  theme?: "dark" | "light";
}

export function PropertyShowcase({ properties, categories }: PropertyShowcaseProps) {
  const [selectedSlug, setSelectedSlug] = useState<string>("all");

  const filtered = useMemo(() => {
    if (selectedSlug === "all") return properties;
    return properties.filter((p) => p.category_slug === selectedSlug);
  }, [properties, selectedSlug]);

  return (
    <div>
      {/* Horizontal Scrollable Category Tabs on Mobile */}
      <div className="no-scrollbar mb-7 flex flex-nowrap items-center gap-2 overflow-x-auto pb-2 sm:mb-8 sm:flex-wrap sm:overflow-visible sm:pb-0">
        <button
          type="button"
          onClick={() => setSelectedSlug("all")}
          className={cn(
            "shrink-0 touch-manipulation border px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] transition active:scale-[0.97] cursor-pointer",
            selectedSlug === "all"
              ? "border-[#0F243E] bg-[#0F243E] text-white"
              : "border-slate-300 bg-white text-slate-700 hover:border-[#0F243E] hover:text-[#0F243E]"
          )}
        >
          All ({properties.length})
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setSelectedSlug(cat.slug)}
            className={cn(
              "shrink-0 touch-manipulation border px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] transition active:scale-[0.97] cursor-pointer",
              selectedSlug === cat.slug
                ? "border-[#0F243E] bg-[#0F243E] text-white"
                : "border-slate-300 bg-white text-slate-700 hover:border-[#0F243E] hover:text-[#0F243E]"
            )}
          >
            {cat.name}
          </button>
        ))}
      </div>

      <div
        className={cn(
          "grid grid-cols-1 gap-5 sm:grid-cols-2",
          filtered.length === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"
        )}
      >
        {filtered.map((property) => (
          <PropertyCard key={property.id} property={property} />
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="border border-slate-200 bg-white p-10 text-center text-sm text-slate-600">
          No commercial spaces currently published in this category.
        </div>
      )}
    </div>
  );
}
