import React from "react";
import { PropertyCategoryPageView } from "@/components/website/PropertyCategoryPageView";
import { buildDynamicMetadata } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  return buildDynamicMetadata({
    entityType: "page",
    entityKey: "food-court-restaurants",
    fallbackTitle: "Food Court & Restaurants | Orion One32, Sector 132 Noida",
    fallbackDescription:
      "Multi-cuisine food courts, waterfront cafes, and flagship fine-dining restaurant spaces at Orion One32, Sector 132, Noida.",
    path: "/food-court-restaurants",
  });
}

export default async function FoodCourtRestaurantsPage() {
  return (
    <PropertyCategoryPageView
      categorySlug="food-court-restaurants"
      eyebrow="CULINARY & WATERFRONT DINING"
      title="Food Court & Restaurants"
      subtitle="Multi-cuisine culinary pavilions, lakeside cafes, and flagship dining terraces serving the Sector 132 corporate hub."
      heroImage="/images/retail/food-court-dining.jpg"
      editorialHeading="The Culinary Heart of Noida Expressway"
      editorialBody="Overlooking the 12,000 sq. m. central plaza and reflection pools, Orion One32's dining zones blend vibrant multi-cuisine food courts with al-fresco specialty restaurants—designed with dedicated service elevators, exhaust risers, and high-capacity seating."
      highlights={[
        { title: "Lakeside Al-Fresco Terraces", desc: "Outdoor café decks and fine-dining overlooks facing landscaped water bodies." },
        { title: "F&B Engineering Ready", desc: "Dedicated exhaust provisions, wet points, and separate service logistics cores." },
        { title: "All-Day Footfall", desc: "Captures corporate lunch traffic, business dinners, and weekend family dining." },
        { title: "High-Capacity Plazas", desc: "Comfortable climate-controlled food court halls paired with open courtyard seating." },
      ]}
    />
  );
}
