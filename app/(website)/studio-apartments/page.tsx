import React from "react";
import { PropertyCategoryPageView } from "@/components/website/PropertyCategoryPageView";
import { buildDynamicMetadata } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  return buildDynamicMetadata({
    entityType: "page",
    entityKey: "studio-apartments",
    fallbackTitle: "Luxury Studio Apartments & Suites | Orion One32, Sector 132 Noida",
    fallbackDescription:
      "Explore furnished executive commercial studio suites with private balconies and hospitality conveniences at Orion One32, Sector 132, Noida.",
    path: "/studio-apartments",
  });
}

export default async function StudioApartmentsPage() {
  return (
    <PropertyCategoryPageView
      categorySlug="studio-apartments"
      eyebrow="EXECUTIVE SERVICED SUITES"
      title="Luxury Office Suites / Office Studio"
      subtitle="Walk-to-work luxury office suites / office studio (495 – 987 Sq. ft.) with private balconies, concierge services, and direct access to dining and corporate blocks."
      heroImage="/images/amenities/central-courtyard.jpg"
      editorialHeading="Refined Walk-to-Work Executive Living"
      editorialBody="Crafted for visiting executives, global consultants, and corporate leaders operating along the Noida-Greater Noida Expressway, Orion One32 Luxury Office Suites / Office Studio integrate modern interiors, natural daylight balconies, and seamless access to fine dining and high-street conveniences."
      highlights={[
        { title: "Private Balconies", desc: "Thoughtfully proportioned layouts opening to landscaped courtyard or expressway vistas." },
        { title: "Hospitality Conveniences", desc: "Dedicated concierge reception, multi-tier access control, and house-keeping readiness." },
        { title: "Walk-to-Work Synergy", desc: "Steps away from Grade-A IT/ITeS corporate offices, retail promenade, and waterfront cafes." },
        { title: "Expressway & Airport Links", desc: "Minutes from Noida Expressway, Sector 137 Metro, and direct routes to NCR airports." },
      ]}
    />
  );
}
