import React from "react";
import { PropertyCategoryPageView } from "@/components/website/PropertyCategoryPageView";
import { buildDynamicMetadata } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  return buildDynamicMetadata({
    entityType: "page",
    entityKey: "retail-shops",
    fallbackTitle: "High-Street Retail Shops | Orion One32, Sector 132 Noida",
    fallbackDescription:
      "Double-height European high-street retail shops and lake-facing storefronts at Orion One32, Sector 132, Noida Expressway.",
    path: "/retail-shops",
  });
}

export default async function RetailShopsPage() {
  return (
    <PropertyCategoryPageView
      categorySlug="retail-shops"
      eyebrow="EUROPEAN HIGH-STREET PROMENADE"
      title="Retail Shops"
      subtitle="Double-height lake-facing and courtyard storefronts designed around wide zero-blind-spot pedestrian boulevards."
      heroImage="/photo%20orion/photo/images%20(2).jpg"
      editorialHeading="Zero-Blind-Spot Open-Air Luxury Retail"
      editorialBody="Modeled on Europe's celebrated open-air shopping boulevards, the high-street retail district at Orion One32 surrounds a 12,000 sq. m. landscaped central courtyard and tranquil reflection pools, capturing daily corporate footfall from Sector 132's IT campuses and neighboring luxury residential townships."
      highlights={[
        { title: "Double-Height Frontages", desc: "Commanding retail glazing designed for flagship lifestyle, fashion, and luxury brands." },
        { title: "Lake-Facing Boulevards", desc: "Waterfront plazas and open-air terraces elevating dwell time and visual prominence." },
        { title: "8-Ft Wide Walkways", desc: "Generous unobstructed circulation corridors ensuring clear storefront sightlines." },
        { title: "Captive Corporate Catchment", desc: "Immediate proximity to Adobe, Infosys, TCS, Step By Step School, and Jaypee Wishtown." },
      ]}
    />
  );
}
