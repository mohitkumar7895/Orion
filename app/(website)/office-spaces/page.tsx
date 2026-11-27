import React from "react";
import { PropertyCategoryPageView } from "@/components/website/PropertyCategoryPageView";
import { buildDynamicMetadata } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  return buildDynamicMetadata({
    entityType: "page",
    entityKey: "office-spaces",
    fallbackTitle: "Grade-A Office Spaces | Orion One32, Sector 132 Noida",
    fallbackDescription:
      "LEED Gold-rated IT/ITeS Grade-A office spaces with column-free modular floor plates and 24x7 IBMS operations at Orion One32, Sector 132, Noida.",
    path: "/office-spaces",
  });
}

export default async function OfficeSpacesPage() {
  return (
    <PropertyCategoryPageView
      categorySlug="office-spaces"
      eyebrow="GRADE-A IT/ITES WORKSPACES"
      title="Office Spaces"
      subtitle="Column-free corporate floor plates, double-height air-conditioned lobbies, and LEED Gold-rated sustainability along the Noida Expressway."
      heroImage="/photo%20orion/photo/images.jpg"
      editorialHeading="Engineered for 24x7 Global Enterprise"
      editorialBody="Orion One32 corporate towers are crafted for multinational IT/ITeS organizations, consulting practices, and high-growth technology leaders. From dedicated drop-off porches and air-cooled common corridors to pre-planned wet points and 100% power redundancy, every architectural decision prioritizes operational continuity."
      highlights={[
        { title: "Flexible Floor Plates", desc: "Modular unit layouts scaling effortlessly from ~535 sq. ft. suites to full corporate floors." },
        { title: "LEED Gold Focus", desc: "High-performance glazing, daylight optimization, and intelligent HVAC building management." },
        { title: "Grand Arrival Experience", desc: "Double-height corporate lobbies with dedicated drop-off and access-controlled turnstiles." },
        { title: "24x7 Shift Ready", desc: "100% power backup, multi-tier CCTV security, and multi-level basement parking." },
      ]}
    />
  );
}
